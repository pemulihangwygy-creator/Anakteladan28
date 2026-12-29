// ---------------------------------------------------------------------------
// fonts.ts — register the editorial type system (woff2 shipped via @fontsource)
// ---------------------------------------------------------------------------
import { GlobalFonts } from '@napi-rs/canvas';
import path from 'path';
import fs from 'fs';

const DIR = path.resolve(process.cwd(), 'node_modules/@fontsource');

function reg(file: string, name: string) {
  const p = path.join(DIR, file);
  if (!fs.existsSync(p)) throw new Error('font missing: ' + p);
  GlobalFonts.registerFromPath(p, name);
}

let done = false;
export function registerFonts() {
  if (done) return;
  const F = (w: number) => `archivo/files/archivo-latin-${w}-normal.woff2`;
  reg(F(400), 'Archivo400');
  reg(F(500), 'Archivo500');
  reg(F(600), 'Archivo600');
  reg(F(700), 'Archivo700');
  reg(F(800), 'Archivo800');
  reg(F(900), 'Archivo900');
  const I = (w: number) => `inter/files/inter-latin-${w}-normal.woff2`;
  reg(I(400), 'Inter400');
  reg(I(500), 'Inter500');
  reg(I(600), 'Inter600');
  reg(I(700), 'Inter700');
  reg('inter/files/inter-latin-400-italic.woff2', 'Inter400i');
  reg('inter/files/inter-latin-500-italic.woff2', 'Inter500i');
  const S = (w: number) => `space-grotesk/files/space-grotesk-latin-${w}-normal.woff2`;
  reg(S(400), 'Space400');
  reg(S(500), 'Space500');
  reg(S(700), 'Space700');
  reg('amiri/files/amiri-arabic-400-normal.woff2', 'Amiri400');
  reg('amiri/files/amiri-arabic-700-normal.woff2', 'Amiri700');
  done = true;
}

export const FONT = {
  display: (w: number) => `Archivo${w}`,
  body: (w: number) => `Inter${w}`,
  bodyi: (w: number) => `Inter${w}i`,
  mono: (w: number) => `Space${w}`,
  arabic: (w: number) => `Amiri${w}`,
};
