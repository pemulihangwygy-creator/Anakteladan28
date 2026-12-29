/**
 * All scenes for "FAKTA LANGIT EP. 01 — Alamat Kita di Alam Semesta".
 * Timeline total 174.0 s (2:54). Every beat below has matching audio cues.
 * v2: layout QA pass — no overlaps, all text fits safe area.
 */
import {
  Ctx, T, F, rng, seg, ease, eo, co, so, io, cio, pop, lerp, clamp01,
  rr, card, chip, dotline, kline, underline, counter,
  makeStars, drawStars, spaceBase, Star,
} from './core';

export interface SceneCtx { x: Ctx; t: number; }   // t = global time
export interface Scene { id: string; dur: number; draw(c: SceneCtx, tl: number): void; }

/* =============== shared illustration builders =============== */

/** mottled CMB speckle map inside a rounded panel */
function cmbMap(x: Ctx, px: number, py: number, w: number, h: number, t: number, seed = 77) {
  x.save();
  rr(x, px, py, w, h, 26); x.clip();
  x.fillStyle = '#0A111F'; x.fillRect(px, py, w, h);
  const r = rng(seed);
  const cols = ['rgba(217,142,74,', 'rgba(94,134,184,', 'rgba(233,180,76,', 'rgba(63,96,142,'];
  for (let i = 0; i < 230; i++) {
    const cx = px + r() * w, cy = py + r() * h;
    const rad = 16 + r() * 62;
    const a = 0.10 + r() * 0.30;
    x.fillStyle = cols[Math.floor(r() * 4)] + a.toFixed(2) + ')';
    x.beginPath();
    x.ellipse(cx, cy, rad, rad * (0.55 + r() * 0.6), r() * Math.PI, 0, Math.PI * 2);
    x.fill();
  }
  x.strokeStyle = 'rgba(150,175,215,0.08)'; x.lineWidth = 1;
  for (let gx = px + w / 5; gx < px + w; gx += w / 5) { x.beginPath(); x.moveTo(gx, py); x.lineTo(gx, py + h); x.stroke(); }
  for (let gy = py + h / 5; gy < py + h; gy += h / 5) { x.beginPath(); x.moveTo(px, gy); x.lineTo(px + w, gy); x.stroke(); }
  const sy = py + ((t * 60) % h);
  const sg = x.createLinearGradient(0, sy - 40, 0, sy + 40);
  sg.addColorStop(0, 'rgba(233,180,76,0)'); sg.addColorStop(0.5, 'rgba(233,180,76,0.10)');
  sg.addColorStop(1, 'rgba(233,180,76,0)');
  x.fillStyle = sg; x.fillRect(px, sy - 40, w, 80);
  x.restore();
}

/** pulsing star sphere with corona */
function starSphere(x: Ctx, cx: number, cy: number, R: number, t: number, alpha: number, hot = false) {
  if (alpha <= 0 || R <= 1) return;
  x.save(); x.globalAlpha = alpha;
  const g = x.createRadialGradient(cx - R * 0.25, cy - R * 0.3, R * 0.1, cx, cy, R);
  g.addColorStop(0, hot ? '#FFF7E2' : '#F4EFE4');
  g.addColorStop(0.55, hot ? '#F5C86A' : '#E9D9B8');
  g.addColorStop(1, hot ? '#C97E2E' : '#B98A3E');
  x.fillStyle = g;
  x.beginPath(); x.arc(cx, cy, R, 0, Math.PI * 2); x.fill();
  const pulse = 1 + 0.05 * Math.sin(t * 2.4);
  x.strokeStyle = hot ? 'rgba(233,180,76,0.75)' : 'rgba(233,180,76,0.5)';
  x.lineWidth = 3.5;
  x.beginPath(); x.arc(cx, cy, R * 1.35 * pulse, 0, Math.PI * 2); x.stroke();
  x.strokeStyle = hot ? 'rgba(233,180,76,0.3)' : 'rgba(233,180,76,0.18)';
  x.beginPath(); x.arc(cx, cy, R * 1.75 * pulse, 0, Math.PI * 2); x.stroke();
  x.restore();
}

/** log-spiral galaxy of dots */
function galaxy(x: Ctx, cx: number, cy: number, s: number, t: number, alpha: number) {
  if (alpha <= 0) return;
  const r = rng(4242);
  x.save(); x.globalAlpha = alpha;
  x.translate(cx, cy); x.rotate(-0.42); x.scale(1, 0.62); x.rotate(0.42);
  const rot = t * 0.10;
  for (let i = 0; i < 340; i++) {
    const arm = i % 2;
    const th = (i / 340) * Math.PI * 3.4 + arm * Math.PI + rot;
    const u = (th % (Math.PI * 3.4)) / (Math.PI * 3.4);      // normalized 0..1
    const rad = s * (0.10 + 0.90 * Math.pow(u, 1.5));        // bounded spiral
    const jitter = (r() - 0.5) * s * 0.12;
    const px = Math.cos(th) * (rad + jitter);
    const py = Math.sin(th) * (rad + jitter);
    x.fillStyle = r() < 0.10 ? 'rgba(233,180,76,0.9)' : 'rgba(214,226,244,0.7)';
    x.beginPath(); x.arc(px, py, Math.max(1.2, s * 0.045 * (0.5 + r())), 0, Math.PI * 2); x.fill();
  }
  const g = x.createRadialGradient(0, 0, 2, 0, 0, s * 0.30);
  g.addColorStop(0, 'rgba(244,239,228,0.95)'); g.addColorStop(0.5, 'rgba(233,180,76,0.5)');
  g.addColorStop(1, 'rgba(233,180,76,0)');
  x.fillStyle = g; x.beginPath(); x.arc(0, 0, s * 0.30, 0, Math.PI * 2); x.fill();
  x.restore();
}

/** atom icon */
function atom(x: Ctx, cx: number, cy: number, s: number, t: number, alpha: number) {
  x.save(); x.globalAlpha = alpha; x.strokeStyle = 'rgba(127,179,217,0.7)'; x.lineWidth = 3;
  for (const rot of [0, Math.PI / 3, -Math.PI / 3]) {
    x.save(); x.translate(cx, cy); x.rotate(rot);
    x.beginPath(); x.ellipse(0, 0, s, s * 0.42, 0, 0, Math.PI * 2); x.stroke();
    const a = t * 2 + rot * 2;
    x.fillStyle = '#7FB3D9';
    x.beginPath(); x.arc(Math.cos(a) * s, Math.sin(a) * s * 0.42, s * 0.10, 0, Math.PI * 2); x.fill();
    x.restore();
  }
  x.fillStyle = '#E9B44C'; x.beginPath(); x.arc(cx, cy, s * 0.16, 0, Math.PI * 2); x.fill();
  x.restore();
}

/** animated check row */
function checkRow(x: Ctx, px: number, py: number, label: string, t: number, t0: number) {
  const ap = ease(seg(t, t0, 0.5), co);
  if (ap <= 0) return;
  x.save(); x.globalAlpha = ap;
  const y = py + (1 - ap) * 18;
  const R = 30;
  x.strokeStyle = T.GOLD; x.lineWidth = 3;
  x.beginPath(); x.arc(px + R, y, R, 0, Math.PI * 2); x.stroke();
  const cp = ease(seg(t, t0 + 0.25, 0.5), co);
  if (cp > 0) {
    x.beginPath();
    x.moveTo(px + R - 12, y + 1);
    if (cp > 0.5) {
      x.lineTo(px + R - 3, y + 10);
      const c2 = (cp - 0.5) / 0.5;
      x.lineTo(px + R - 3 + 16 * c2, y + 10 - 20 * c2);
    } else {
      x.lineTo(px + R - 12 + 9 * (cp / 0.5), y + 1 + 9 * (cp / 0.5));
    }
    x.lineWidth = 5; x.strokeStyle = T.GOLD; x.lineCap = 'round'; x.lineJoin = 'round';
    x.stroke();
  }
  x.font = F(500, 42, 'Inter'); x.fillStyle = T.INK; x.textBaseline = 'middle';
  x.globalAlpha = ap * ease(seg(t, t0 + 0.2, 0.4));
  x.fillText(label, px + R + 34, y + 2);
  x.restore();
}

/** discovery card: year chip + title + up to 2 detail lines (fits 840x240) */
function discoveryCard(x: Ctx, tl: number, t0: number, year: string, title: string,
  d1?: string, d2?: string) {
  const p = ease(seg(tl, t0, 0.7), so);
  if (p <= 0) return;
  x.save();
  x.translate(0, (1 - p) * 40); x.globalAlpha = p;
  card(x, T.MX, 1590, 840, 240, 24);
  chip(x, T.MX + 36, 1626, year, { boxed: true, pad: 24 });
  x.font = F(700, 40, 'PJS'); x.fillStyle = T.INK; x.textBaseline = 'alphabetic';
  x.fillText(title, T.MX + 36, 1742);
  x.font = F(400, 30, 'Inter'); x.fillStyle = T.SUB2;
  if (d1) x.fillText(d1, T.MX + 36, 1784);
  if (d2) x.fillText(d2, T.MX + 36, 1820);
  x.restore();
}

/* mini glyphs for the address ladder (right zone of each row card) */
function ladderGlyph(x: Ctx, i: number, gx: number, gy: number, t: number, alpha: number) {
  if (alpha <= 0) return;
  x.save(); x.globalAlpha = alpha; x.translate(gx, gy);
  switch (i) {
    case 0: { // Earth
      x.fillStyle = '#7FB3D9'; x.beginPath(); x.arc(0, 0, 22, 0, Math.PI * 2); x.fill();
      x.fillStyle = 'rgba(233,180,76,0.85)';
      x.beginPath(); x.ellipse(-7, -6, 9, 6, 0.5, 0, Math.PI * 2); x.fill();
      x.beginPath(); x.ellipse(8, 7, 6, 4.5, -0.4, 0, Math.PI * 2); x.fill();
      x.strokeStyle = 'rgba(127,179,217,0.4)'; x.lineWidth = 2;
      x.beginPath(); x.arc(0, 0, 30, 0, Math.PI * 2); x.stroke();
      break;
    }
    case 1: { // solar system
      const g = x.createRadialGradient(0, 0, 2, 0, 0, 12);
      g.addColorStop(0, '#F4EFE4'); g.addColorStop(1, 'rgba(233,180,76,0)');
      x.fillStyle = g; x.beginPath(); x.arc(0, 0, 12, 0, Math.PI * 2); x.fill();
      x.strokeStyle = 'rgba(127,179,217,0.6)'; x.lineWidth = 2;
      x.beginPath(); x.ellipse(0, 0, 30, 20, 0, 0, Math.PI * 2); x.stroke();
      const a = t * 1.2;
      x.fillStyle = '#7FB3D9';
      x.beginPath(); x.arc(Math.cos(a) * 30, Math.sin(a) * 20, 5, 0, Math.PI * 2); x.fill();
      break;
    }
    case 2: galaxy(x, 0, 0, 34, t, 1); break;
    case 3: { // local group
      x.strokeStyle = 'rgba(127,179,217,0.35)'; x.lineWidth = 1.5;
      x.beginPath(); x.arc(0, 0, 30, 0, Math.PI * 2); x.stroke();
      for (const [dx, dy, s] of [[-10, -6, 8], [12, 4, 6], [-2, 12, 5]]) {
        x.fillStyle = 'rgba(214,226,244,0.85)';
        x.beginPath(); x.ellipse(dx, dy, s, s * 0.55, -0.3, 0, Math.PI * 2); x.fill();
      }
      break;
    }
    case 4: { // supercluster with motion arrows
      for (const [dx, dy] of [[-14, -10], [14, -8], [-10, 12], [12, 12], [0, 0]]) {
        x.fillStyle = 'rgba(214,226,244,0.85)';
        x.beginPath(); x.arc(dx, dy, 5, 0, Math.PI * 2); x.fill();
      }
      x.strokeStyle = 'rgba(233,180,76,0.8)'; x.lineWidth = 2; x.lineCap = 'round';
      for (const a of [0.6, 2.4, 4.2, 5.5]) {
        const c = Math.cos(a), s2 = Math.sin(a);
        x.beginPath(); x.moveTo(c * 14, s2 * 14); x.lineTo(c * 28, s2 * 28); x.stroke();
        x.beginPath();
        x.moveTo(c * 28, s2 * 28); x.lineTo(c * 22 - s2 * 4, s2 * 22 + c * 4);
        x.moveTo(c * 28, s2 * 28); x.lineTo(c * 22 + s2 * 4, s2 * 22 - c * 4);
        x.stroke();
      }
      break;
    }
    case 5: { // observable universe boundary
      x.strokeStyle = 'rgba(233,180,76,0.75)'; x.lineWidth = 2.5;
      x.setLineDash([4, 7]);
      x.beginPath(); x.arc(0, 0, 28, 0, Math.PI * 2); x.stroke();
      x.setLineDash([]);
      x.fillStyle = '#F4EFE4'; x.beginPath(); x.arc(0, 0, 5, 0, Math.PI * 2); x.fill();
      break;
    }
  }
  x.restore();
}

/* =============== scenes =============== */

const S1: Scene = {
  id: 'hook', dur: 8.5,
  draw({ x, t }, tl) {
    kline(x, 'Pernahkah kamu menatap', 540, 800, F(500, 48, 'Inter'), T.SUB,
      tl, { t0: 0.4, align: 'center', per: 0.07, dur: 0.6 });
    kline(x, 'langit malam…', 540, 878, F(500, 48, 'Inter'), T.SUB,
      tl, { t0: 1.4, align: 'center', per: 0.07, dur: 0.6 });
    kline(x, '…dan bertanya —', 540, 958, F(500, 48, 'Inter'), T.SUB,
      tl, { t0: 2.4, align: 'center', per: 0.07, dur: 0.6 });
    const big = 'DI MANA LETAK KITA?';
    x.save();
    x.font = F(800, 92, 'PJS');
    const wTotal = x.measureText(big).width;
    x.restore();
    kline(x, big, 540, 1090, F(800, 92, 'PJS'), T.INK,
      tl, { t0: 3.8, align: 'center', per: 0.08, dur: 0.6, rise: 34 });
    underline(x, 540 - wTotal / 2, 1128, wTotal, tl, 5.2, 0.7);
    kline(x, 'jawabannya akan mengubah cara pandangmu malam ini', 540, 1240, F(400, 38, 'Inter'), T.SUB2,
      tl, { t0: 6.0, align: 'center', per: 0.05, dur: 0.6 });
  },
};

const S2: Scene = {
  id: 'title', dur: 11.5,
  draw({ x, t }, tl) {
    const cp = ease(seg(tl, 0.6, 0.5), so);
    if (cp > 0) chip(x, T.MX + (1 - cp) * -40, 470, 'SERI FAKTA LANGIT · EP. 01', { alpha: cp });
    const wipe = ease(seg(tl, 1.1, 0.9), eo);
    x.save();
    x.beginPath(); x.rect(0, 0, T.W * wipe, T.H); x.clip();
    x.font = F(800, 88, 'PJS'); x.fillStyle = T.INK; x.textBaseline = 'alphabetic';
    x.fillText('ALAMAT KITA', T.MX, 672);
    x.fillText('DI ALAM SEMESTA', T.MX, 782);
    x.restore();
    underline(x, T.MX, 826, 230, tl, 2.4, 0.7);
    kline(x, '4 fakta langit yang akan mengubah', T.MX, 940, F(400, 46, 'Inter'), T.SUB,
      tl, { t0: 3.2, per: 0.06, dur: 0.6 });
    kline(x, 'cara pandangmu malam ini.', T.MX, 1006, F(400, 46, 'Inter'), T.SUB,
      tl, { t0: 3.6, per: 0.06, dur: 0.6 });
    const items = ['01', '02', '03', '04'];
    const lineY = 1320, x0 = T.MX + 30, x1 = T.W - T.MX - 30;
    const lp = ease(seg(tl, 4.6, 1.4), co);
    x.save();
    x.strokeStyle = 'rgba(233,180,76,0.4)'; x.lineWidth = 2; x.setLineDash([3, 9]); x.lineCap = 'round';
    x.beginPath(); x.moveTo(x0, lineY); x.lineTo(x0 + (x1 - x0) * lp, lineY); x.stroke();
    x.setLineDash([]);
    items.forEach((it, i) => {
      const p = ease(seg(tl, 4.8 + i * 0.45, 0.5), so);
      if (p <= 0) return;
      const cx = x0 + ((x1 - x0) * i) / 3;
      x.globalAlpha = p;
      x.fillStyle = '#0B1220';
      x.beginPath(); x.arc(cx, lineY, 34 * p, 0, Math.PI * 2); x.fill();
      x.strokeStyle = T.GOLD; x.lineWidth = 2.5;
      x.beginPath(); x.arc(cx, lineY, 34 * p, 0, Math.PI * 2); x.stroke();
      x.fillStyle = T.GOLD; x.font = F(700, 26, 'Inter'); x.textBaseline = 'middle';
      x.fillText(it, cx - x.measureText(it).width / 2, lineY + 1);
    });
    x.restore();
    kline(x, 'dari cahaya pertama sampai tubuhmu sendiri', 540, 1480, F(400, 36, 'Inter'), T.SUB2,
      tl, { t0: 6.6, align: 'center', per: 0.05 });
  },
};

const S3: Scene = {
  id: 'cmb', dur: 27,
  draw({ x, t }, tl) {
    const cp = ease(seg(tl, 0.6, 0.5), so);
    if (cp > 0) chip(x, T.MX + (1 - cp) * -40, 288, 'FAKTA 01 · CAHAYA PERTAMA', { alpha: cp });
    kline(x, 'Alam semesta punya', T.MX, 418, F(800, 68, 'PJS'), T.INK,
      tl, { t0: 1.3, per: 0.07, dur: 0.6 });
    kline(x, "'foto bayi'.", T.MX, 502, F(800, 68, 'PJS'), T.INK,
      tl, { t0: 1.8, per: 0.07, dur: 0.6 });
    kline(x, 'Cahaya tertua yang pernah kita rekam.', T.MX, 568, F(400, 40, 'Inter'), T.SUB,
      tl, { t0: 3.2, per: 0.05, dur: 0.6 });

    /* hero CMB panel with vertical reveal */
    const hp = ease(seg(tl, 5.2, 1.6), co);
    if (hp > 0) {
      x.save();
      x.globalAlpha = Math.min(1, hp * 1.6);
      rr(x, T.MX, 620, 840, 620, 26);
      x.strokeStyle = T.PANEL_EDGE; x.lineWidth = 2.5; x.stroke();
      x.beginPath(); x.rect(T.MX - 2, 618, 844, 624 * hp); x.clip();
      cmbMap(x, T.MX, 620, 840, 620, t);
      x.restore();
      const lp = ease(seg(tl, 6.8, 0.6), co);
      if (lp > 0) {
        x.save(); x.globalAlpha = lp;
        x.fillStyle = 'rgba(10,17,31,0.85)';
        rr(x, T.MX + 40, 1150, 760, 62, 18); x.fill();
        x.strokeStyle = 'rgba(233,180,76,0.4)'; x.lineWidth = 2; x.stroke();
        x.font = F(600, 28, 'Inter'); x.fillStyle = T.GOLD; x.textBaseline = 'middle';
        const label = 'CMB · JEJAK CAHAYA USIA 380.000 TAHUN';
        x.fillText(label, 540 - x.measureText(label).width / 2, 1182);
        x.restore();
      }
    }

    /* annotation + gated counter */
    kline(x, 'Waktu itu, alam semesta baru berumur', T.MX, 1330, F(500, 40, 'Inter'), T.SUB,
      tl, { t0: 7.6, per: 0.05 });
    const cg = seg(tl, 9.8, 0.25);
    if (cg > 0) {
      x.save(); x.globalAlpha = cg;
      counter(x, 540, 1420, 380000, F(800, 84, 'PJS'), T.INK, tl, 9.8, 2.0, '', ' TAHUN');
      x.restore();
    }
    kline(x, 'sejak Big Bang — dan cahaya itu masih tiba di teleskop kita hari ini.',
      T.MX, 1520, F(400, 38, 'Inter'), T.SUB2, tl, { t0: 12.4, per: 0.05, maxW: 840 });

    discoveryCard(x, tl, 16.8, '1964', 'Ditemukan secara tidak sengaja',
      'Dua insinyur Bell Labs mengira sinyal ini',
      'kotoran burung di antena mereka.');
  },
};

const S4: Scene = {
  id: 'expand', dur: 29,
  draw({ x, t }, tl) {
    const cp = ease(seg(tl, 0.6, 0.5), so);
    if (cp > 0) chip(x, T.MX + (1 - cp) * -40, 288, 'FAKTA 02 · LANGIT YANG MELEBAR', { alpha: cp });
    kline(x, 'Langit bukan diam —', T.MX, 425, F(800, 66, 'PJS'), T.INK, tl, { t0: 1.3, per: 0.07 });
    kline(x, 'ia sedang mengembang.', T.MX, 505, F(800, 66, 'PJS'), T.INK, tl, { t0: 1.7, per: 0.07 });

    /* ayat quote card */
    const qp = ease(seg(tl, 3.6, 0.7), so);
    if (qp > 0) {
      x.save(); x.translate(0, (1 - qp) * 24); x.globalAlpha = qp;
      card(x, T.MX, 552, 840, 176, 20, 'rgba(19,29,50,0.85)', 'rgba(233,180,76,0.45)');
      x.font = F(400, 33, 'Inter'); x.fillStyle = T.INK; x.textBaseline = 'alphabetic';
      x.fillText('"Dan langit Kami bangun dengan kekuasaan,', T.MX + 36, 614);
      x.fillText('dan Kami meluaskannya."', T.MX + 36, 654);
      x.font = F(600, 26, 'Inter'); x.fillStyle = T.GOLD;
      x.fillText('QS. ADZ-DZARIYAT · AYAT 47', T.MX + 36, 700);
      x.restore();
    }

    /* expanding rings hero */
    const hp = ease(seg(tl, 6.5, 1.0), co);
    if (hp > 0) {
      const cx = 440, cy = 1120;
      const r = rng(9001);
      for (let ring = 0; ring < 5; ring++) {
        const p = ((t * 0.36) + ring / 5) % 1;
        const rad = 40 + p * 330;
        const a = hp * (1 - p) * 0.55;
        x.save(); x.globalAlpha = a;
        x.strokeStyle = 'rgba(127,179,217,0.8)'; x.lineWidth = 2.5;
        x.setLineDash([8, 12]);
        x.beginPath(); x.arc(cx, cy, rad, 0, Math.PI * 2); x.stroke();
        x.restore();
      }
      for (let i = 0; i < 26; i++) {
        const th = r() * Math.PI * 2, base = 60 + r() * 90;
        const p = ((t * 0.30) + r()) % 1;
        const rad = (base + p * 300) * hp;
        const px = cx + Math.cos(th + p * 0.7) * rad;
        const py = cy + Math.sin(th + p * 0.7) * rad * 0.9;
        const red = clamp01(p);
        x.save(); x.globalAlpha = hp * (0.9 - p * 0.7);
        x.fillStyle = `rgb(${Math.round(214 + red * 39)},${Math.round(226 - red * 60)},${Math.round(244 - red * 120)})`;
        x.beginPath(); x.arc(px, py, 4 + (i % 5 === 0 ? 4 : 0), 0, Math.PI * 2); x.fill();
        x.restore();
      }
      starSphere(x, cx, cy, 16, t, hp);
      /* redshift legend */
      const lp = ease(seg(tl, 9.0, 0.6), co);
      if (lp > 0) {
        x.save(); x.globalAlpha = lp;
        const gx = 900, gy0 = 900;
        const lg = x.createLinearGradient(0, gy0, 0, gy0 + 260);
        lg.addColorStop(0, '#C74A38'); lg.addColorStop(1, '#7FB3D9');
        rr(x, gx, gy0, 26, 260, 13); x.fillStyle = lg; x.fill();
        x.font = F(600, 26, 'Inter'); x.fillStyle = T.SUB; x.textBaseline = 'middle';
        x.textAlign = 'right';
        x.fillText('jauh =', gx - 18, gy0 + 8);
        x.fillText('merah', gx - 18, gy0 + 38);
        x.fillText('dekat =', gx - 18, gy0 + 222);
        x.fillText('biru', gx - 18, gy0 + 252);
        x.textAlign = 'left';
        x.font = F(400, 25, 'Inter'); x.fillStyle = T.SUB2;
        x.fillText('cahaya galaksi yang', gx - 130, gy0 + 300);
        x.fillText('meranjak ke merah', gx - 130, gy0 + 332);
        x.restore();
      }
    }

    /* age counter (gated) */
    kline(x, 'Usia alam semesta hari ini:', 540, 1420, F(500, 38, 'Inter'), T.SUB,
      tl, { t0: 13.8, align: 'center', per: 0.05 });
    const cg = seg(tl, 14.6, 0.25);
    if (cg > 0) {
      x.save(); x.globalAlpha = cg;
      counter(x, 540, 1510, 13800000000, F(800, 78, 'PJS'), T.INK, tl, 14.6, 2.2, '', ' TAHUN');
      x.restore();
    }

    discoveryCard(x, tl, 20.5, '1929', 'Edwin Hubble menemukan:',
      'Makin jauh sebuah galaksi dari kita,',
      'makin cepat ia menjauh.');
  },
};

const S5: Scene = {
  id: 'address', dur: 29,
  draw({ x, t }, tl) {
    const cp = ease(seg(tl, 0.6, 0.5), so);
    if (cp > 0) chip(x, T.MX + (1 - cp) * -40, 288, 'FAKTA 03 · ALAMAT KITA', { alpha: cp });
    kline(x, 'Kalau alam semesta', T.MX, 420, F(800, 62, 'PJS'), T.INK,
      tl, { t0: 1.3, per: 0.06 });
    kline(x, 'punya buku alamat…', T.MX, 500, F(800, 62, 'PJS'), T.INK,
      tl, { t0: 1.8, per: 0.06 });
    kline(x, 'ini alamat rumah kita — dari yang terdekat:', T.MX, 566, F(400, 34, 'Inter'), T.SUB,
      tl, { t0: 2.8, per: 0.05 });

    const rows: Array<[string, string]> = [
      ['Bumi', 'rumah kita'],
      ['Tata Surya', 'Matahari · 150 juta km'],
      ['Bima Sakti', 'galaksi kita · 100.000 tahun cahaya'],
      ['Grup Lokal', '50+ galaksi tetangga'],
      ['Laniakea', 'superklaster · 520 juta tahun cahaya'],
      ['Semesta teramati', '93 miliar tahun cahaya'],
    ];
    const rh = 110, gap = 10, y0 = 612;
    rows.forEach(([name, det], i) => {
      const t0 = 4.6 + i * 2.2;
      const p = ease(seg(tl, t0, 0.6), so);
      if (p <= 0) return;
      const y = y0 + i * (rh + gap);
      x.save();
      x.globalAlpha = p;
      x.translate((1 - p) * -60, 0);
      card(x, T.MX, y, 840, rh, 20);
      x.fillStyle = 'rgba(233,180,76,0.12)';
      x.beginPath(); x.arc(T.MX + 56, y + rh / 2, 34, 0, Math.PI * 2); x.fill();
      x.strokeStyle = T.GOLD; x.lineWidth = 2.5;
      x.beginPath(); x.arc(T.MX + 56, y + rh / 2, 34, 0, Math.PI * 2); x.stroke();
      x.fillStyle = T.GOLD; x.font = F(700, 28, 'Inter'); x.textBaseline = 'middle';
      const idx = String(i + 1).padStart(2, '0');
      x.fillText(idx, T.MX + 56 - x.measureText(idx).width / 2, y + rh / 2 + 1);
      x.textBaseline = 'alphabetic';
      x.fillStyle = T.INK; x.font = F(700, 40, 'PJS');
      x.fillText(name, T.MX + 116, y + 48);
      x.fillStyle = T.SUB2; x.font = F(400, 29, 'Inter');
      x.fillText(det, T.MX + 116, y + 88);
      ladderGlyph(x, i, T.MX + 748, y + rh / 2, t, p);
      x.restore();
    });

    /* closing line + bottom card */
    kline(x, '…dan semua itu masih "alamat" yang teramati.', 540, 1385, F(600, 38, 'PJS'), T.INK,
      tl, { t0: 19.2, align: 'center', per: 0.05, maxW: 940 });
    const cp2 = ease(seg(tl, 21.4, 0.7), so);
    if (cp2 > 0) {
      x.save(); x.translate(0, (1 - cp2) * 24); x.globalAlpha = cp2;
      card(x, T.MX, 1450, 840, 170, 24);
      galaxy(x, T.MX + 762, 1535, 40, t, cp2);
      x.font = F(400, 33, 'Inter'); x.fillStyle = T.SUB; x.textBaseline = 'alphabetic';
      x.fillText('Matahari hanya 1 dari ± 200 miliar bintang', T.MX + 44, 1522);
      x.fillStyle = T.GOLD;
      x.fillText('di Bima Sakti saja.', T.MX + 44, 1566);
      x.restore();
    }
  },
};

const S6: Scene = {
  id: 'supernova', dur: 28,
  draw({ x, t }, tl) {
    const cp = ease(seg(tl, 0.6, 0.5), so);
    if (cp > 0) chip(x, T.MX + (1 - cp) * -40, 288, 'FAKTA 04 · PUTRA BINTANG', { alpha: cp });
    kline(x, 'Setiap atom di tubuhmu…', T.MX, 430, F(800, 66, 'PJS'), T.INK, tl, { t0: 1.3, per: 0.06 });
    const sp = ease(seg(tl, 2.9, 0.7), so);
    if (sp > 0) {
      x.save(); x.globalAlpha = sp;
      x.font = F(700, 56, 'PJS'); x.fillStyle = T.GOLD; x.textBaseline = 'alphabetic';
      x.fillText('pernah tinggal di dalam bintang.', T.MX, 530);
      x.restore();
    }

    /* supernova hero */
    const cx = 540, cy = 980;
    const appear = ease(seg(tl, 5.5, 0.8), co);
    const collapseP = seg(tl, 12.2, 0.7);
    const bang = seg(tl, 13.0, 0.001);
    const R = appear * lerp(120, 62, ease(collapseP, io));
    starSphere(x, cx, cy, R, t, appear * (1 - bang), tl > 11.5);
    if (appear > 0 && bang === 0) {
      x.save(); x.globalAlpha = appear * 0.4;
      x.strokeStyle = 'rgba(233,180,76,0.5)'; x.lineWidth = 3;
      for (const a of [0.4, 1.9, 3.4, 5.1]) {
        const l = 40 + 14 * Math.sin(t * 1.7 + a * 3);
        x.beginPath();
        x.moveTo(cx + Math.cos(a) * 150, cy + Math.sin(a) * 150);
        x.lineTo(cx + Math.cos(a) * (150 + l), cy + Math.sin(a) * (150 + l));
        x.stroke();
      }
      x.restore();
    }
    if (bang > 0) {
      const bp = tl - 13.0;
      const fl = Math.exp(-bp * 5) * 0.5;
      if (fl > 0.01) { x.fillStyle = `rgba(255,248,230,${fl.toFixed(3)})`; x.fillRect(0, 0, T.W, T.H); }
      for (const w of [0, 0.28]) {
        const p = clamp01((bp - w) / 2.6);
        if (p > 0 && p < 1) {
          x.save();
          x.globalAlpha = (1 - p) * 0.6;
          x.strokeStyle = 'rgba(233,180,76,0.9)'; x.lineWidth = 5 * (1 - p) + 1.5;
          x.beginPath(); x.arc(cx, cy, 30 + 620 * ease(p, eo), 0, Math.PI * 2); x.stroke();
          x.restore();
        }
      }
      const r = rng(31337);
      for (let i = 0; i < 80; i++) {
        const a = r() * Math.PI * 2;
        const v = 260 + r() * 520;
        const wob = Math.sin(t * 2 + i) * 8;
        const dist = v * Math.min(bp, 2.4) * (1 - 0.25 * Math.min(bp, 2.4)) + wob;
        const px = cx + Math.cos(a) * dist, py = cy + Math.sin(a) * dist * 0.92;
        const al = Math.exp(-bp * 0.42) * (0.5 + r() * 0.5);
        if (al < 0.03) continue;
        x.save(); x.globalAlpha = al;
        x.fillStyle = r() < 0.3 ? '#E9B44C' : (r() < 0.5 ? '#F4EFE4' : '#7FB3D9');
        x.beginPath(); x.arc(px, py, 1.6 + r() * 3.6, 0, Math.PI * 2); x.fill();
        x.restore();
      }
      const rp = ease(seg(tl, 14.5, 1.2), co);
      if (rp > 0) {
        const g = x.createRadialGradient(cx, cy, 2, cx, cy, 26);
        g.addColorStop(0, '#F4EFE4'); g.addColorStop(1, 'rgba(127,179,217,0)');
        x.fillStyle = g; x.globalAlpha = rp;
        x.beginPath(); x.arc(cx, cy, 26, 0, Math.PI * 2); x.fill();
        x.globalAlpha = 1;
      }
    }

    /* spread + element checklist */
    kline(x, 'ditempa di inti bintang lama — lalu disebar oleh ledakan supernova.',
      T.MX, 1360, F(400, 37, 'Inter'), T.SUB2, tl, { t0: 15.0, per: 0.05, maxW: 900 });
    checkRow(x, T.MX, 1475, 'Kalsium di tulangmu', tl, 16.2);
    checkRow(x, T.MX, 1553, 'Zat besi di darahmu', tl, 18.6);
    checkRow(x, T.MX, 1631, 'Oksigen di setiap napasmu', tl, 21.0);
    kline(x, '…sebelum akhirnya menjadi "kamu".', 540, 1725, F(600, 40, 'PJS'), T.GOLD,
      tl, { t0: 22.8, align: 'center', per: 0.05 });
    atom(x, 540, 1798, 26, t, ease(seg(tl, 23.8, 0.6)));
  },
};

const S7: Scene = {
  id: 'ayat', dur: 20,
  draw({ x, t }, tl) {
    kline(x, 'Jadi kalau langit begitu luas…', 540, 760, F(500, 48, 'Inter'), T.SUB,
      tl, { t0: 0.6, align: 'center', per: 0.07 });
    kline(x, '…ingatlah siapa yang membangunnya.', 540, 850, F(500, 48, 'Inter'), T.SUB,
      tl, { t0: 2.4, align: 'center', per: 0.07 });

    const cp = ease(seg(tl, 7.4, 0.9), so);
    if (cp > 0) {
      x.save();
      x.globalAlpha = cp;
      x.translate(540, 1310); x.scale(lerp(0.92, 1, cp), lerp(0.92, 1, cp)); x.translate(-540, -1310);
      card(x, 80, 1000, 920, 620, 30, 'rgba(15,23,42,0.94)', 'rgba(233,180,76,0.55)', 2.5);
      x.strokeStyle = 'rgba(233,180,76,0.8)'; x.lineWidth = 3; x.lineCap = 'round';
      for (const [ox, oy, dx, dy] of [[110, 1030, 1, 1], [970, 1030, -1, 1], [110, 1590, 1, -1], [970, 1590, -1, -1]]) {
        x.beginPath();
        x.moveTo(ox + dx * 34, oy); x.lineTo(ox, oy); x.lineTo(ox, oy + dy * 34);
        x.stroke();
      }
      const ap = ease(seg(tl, 8.4, 0.9), eo);
      x.globalAlpha = cp * ap;
      x.font = F(400, 62, 'Amiri'); x.fillStyle = T.INK; x.textBaseline = 'middle';
      const AR = 'وَالسَّمَاءَ بَنَيْنَاهَا بِأَيْدٍ وَإِنَّا لَمُوْسِعُوْنَ';
      const aw = x.measureText(AR).width;
      x.fillText(AR, 540 - aw / 2, 1160);
      const tp = ease(seg(tl, 10.2, 0.8), eo);
      x.globalAlpha = cp * tp;
      x.font = F(400, 30, 'Inter'); x.fillStyle = T.SUB2;
      const TR = "Wal-samaa'a banainaahaa bi-aidin wa innaa lamuusi'uun";
      x.fillText(TR, 540 - x.measureText(TR).width / 2, 1258);
      const vp = ease(seg(tl, 11.8, 0.8), eo);
      x.globalAlpha = cp * vp;
      x.font = F(400, 40, 'Inter'); x.fillStyle = T.INK;
      const v1 = '"Dan langit telah Kami bangun dengan kekuasaan,';
      const v2 = 'dan Kami benar-benar meluaskannya."';
      x.fillText(v1, 540 - x.measureText(v1).width / 2, 1352);
      x.fillText(v2, 540 - x.measureText(v2).width / 2, 1408);
      const rp = ease(seg(tl, 14.2, 0.6), so);
      x.globalAlpha = cp * rp;
      const ref = 'QS. ADZ-DZARIYAT · AYAT 47';
      x.font = F(600, 28, 'Inter');
      const rw = x.measureText(ref).width + 56;
      x.strokeStyle = T.GOLD; x.lineWidth = 2.5;
      rr(x, 540 - rw / 2, 1470, rw, 58, 29); x.stroke();
      x.fillStyle = T.GOLD; x.textBaseline = 'middle';
      x.fillText(ref, 540 - x.measureText(ref).width / 2, 1500);
      x.restore();
    }
    kline(x, 'Semoga ilmu ini meluaskan rezeki dan hati kita. Aamiin.', 540, 1720,
      F(400, 36, 'Inter'), T.SUB2, tl, { t0: 16.8, align: 'center', per: 0.05 });
  },
};

const S8: Scene = {
  id: 'outro', dur: 21,
  draw({ x, t }, tl) {
    kline(x, 'Yang barusan kamu pelajari:', 540, 500, F(600, 44, 'PJS'), T.INK,
      tl, { t0: 0.4, align: 'center', per: 0.06 });
    const recaps = ['Cahaya pertama', 'Langit melebar', 'Alamat kosmik', 'Putra bintang'];
    recaps.forEach((lab, i) => {
      const p = ease(seg(tl, 0.8 + i * 0.4, 0.5), so);
      if (p <= 0) return;
      const gx = i % 2 === 0 ? 130 : 570, gy = i < 2 ? 570 : 720;
      x.save();
      x.globalAlpha = p; x.translate(0, (1 - p) * 22);
      card(x, gx, gy, 380, 120, 20);
      x.fillStyle = T.GOLD; x.font = F(700, 26, 'Inter'); x.textBaseline = 'alphabetic';
      x.fillText('0' + (i + 1), gx + 32, gy + 48);
      x.fillStyle = T.INK; x.font = F(700, 36, 'PJS');
      x.fillText(lab, gx + 32, gy + 92);
      x.restore();
    });

    const cp = ease(seg(tl, 5.0, 0.8), so);
    if (cp > 0) {
      x.save(); x.globalAlpha = cp;
      x.translate(540, 1140); x.scale(lerp(0.94, 1, cp), lerp(0.94, 1, cp)); x.translate(-540, -1140);
      x.font = F(800, 76, 'PJS'); x.fillStyle = T.INK; x.textBaseline = 'alphabetic';
      const s = 'Follow @Anakteladan28';
      x.fillText(s, 540 - x.measureText(s).width / 2, 1150);
      x.restore();
      const wCta = 620;
      underline(x, 540 - wCta / 2, 1180, wCta, tl, 6.0, 0.7);
    }
    kline(x, 'untuk fakta langit berikutnya.', 540, 1265, F(400, 44, 'Inter'), T.SUB,
      tl, { t0: 7.0, align: 'center', per: 0.05 });
    kline(x, 'Simpan video ini — supaya ingatannya tidak hilang.', 540, 1345,
      F(400, 36, 'Inter'), T.SUB2, tl, { t0: 9.0, align: 'center', per: 0.05 });

    const ep = ease(seg(tl, 13.0, 1.0), co);
    if (ep > 0) {
      x.save(); x.globalAlpha = ep;
      x.font = F(700, 48, 'PJS'); x.fillStyle = T.INK; x.textBaseline = 'alphabetic';
      const s = 'A N A K T E L A D A N 2 8';
      x.fillText(s, 540 - x.measureText(s).width / 2, 1540);
      x.font = F(600, 28, 'Inter'); x.fillStyle = T.GOLD;
      const s2 = 'FAKTA LANGIT · EPISODE 01';
      x.fillText(s2, 540 - x.measureText(s2).width / 2, 1600);
      x.restore();
    }
  },
};

export const SCENES: Scene[] = [S1, S2, S3, S4, S5, S6, S7, S8];

/* persistent background star layers (built once) */
export const STAR_LAYERS: Array<{ stars: Star[]; drift: number; alpha: number }> = [
  { stars: makeStars(101, 150, 1.4, 0.5, 0.05), drift: 3.5, alpha: 1 },
  { stars: makeStars(202, 90, 2.1, 0.7, 0.10), drift: 8, alpha: 1 },
  { stars: makeStars(303, 34, 2.6, 0.9, 0.12), drift: 16, alpha: 1 },
];

/** subtle per-scene camera push (ken burns) */
export const CAM: Array<[number, number]> = [
  [1.0, 1.045], [1.04, 1.0], [1.0, 1.03], [1.03, 1.0],
  [1.0, 1.02], [1.0, 1.05], [1.04, 1.0], [1.02, 1.0],
];
