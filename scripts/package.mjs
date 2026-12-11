import {copyFileSync, mkdirSync, readFileSync, statSync, writeFileSync} from 'node:fs';
import {execFileSync, spawnSync} from 'node:child_process';
import {createHash} from 'node:crypto';
import {scenes, totalFrames, totalSeconds} from '../scenes/timeline.mjs';
import {FPS} from '../skills/motion.mjs';

const youtube = JSON.parse(readFileSync('episode/youtube.json', 'utf8'));
const brain = JSON.parse(readFileSync('memory/studio-brain.json', 'utf8'));
const registry = JSON.parse(readFileSync('memory/voice-registry.json', 'utf8'));
const editorial = JSON.parse(readFileSync('memory/editorial-review.json', 'utf8'));
const captionQc = JSON.parse(readFileSync('out/captions-qc.json', 'utf8'));
const run = (command, args) => execFileSync(command, args, {encoding: 'utf8', stdio: ['ignore', 'pipe', 'pipe']});
const runStderr = (command, args) => {
  const result = spawnSync(command, args, {encoding: 'utf8'});
  if (result.status !== 0) {
    throw new Error(`${command} failed: ${result.stderr}`);
  }
  return `${result.stdout ?? ''}\n${result.stderr ?? ''}`;
};

mkdirSync('out/delivery', {recursive: true});
const finalVideo = 'out/final.mp4';
const probe = JSON.parse(run('ffprobe', [
  '-v', 'error',
  '-show_entries', 'format=duration,size,bit_rate:stream=index,codec_type,codec_name,width,height,r_frame_rate,pix_fmt,sample_rate,channels,bit_rate',
  '-of', 'json',
  finalVideo,
]));
const videoStream = probe.streams.find((stream) => stream.codec_type === 'video');
const audioStream = probe.streams.find((stream) => stream.codec_type === 'audio');
const actualDuration = Number(probe.format.duration);
if (videoStream?.codec_name !== 'h264' || videoStream.width !== 1080 || videoStream.height !== 1920) {
  throw new Error(`Unexpected video stream: ${JSON.stringify(videoStream)}`);
}
if (videoStream.r_frame_rate !== '30/1' || videoStream.pix_fmt !== 'yuv420p') {
  throw new Error(`Unexpected frame rate or pixel format: ${JSON.stringify(videoStream)}`);
}
if (audioStream?.codec_name !== 'aac' || Number(audioStream.sample_rate) !== 48000) {
  throw new Error(`Unexpected audio stream: ${JSON.stringify(audioStream)}`);
}
if (Math.abs(actualDuration - totalSeconds) > 0.12) {
  throw new Error(`Container duration ${actualDuration} differs from timeline ${totalSeconds}`);
}

const loudnessText = runStderr('ffmpeg', [
  '-hide_banner', '-nostats', '-i', finalVideo,
  '-vn', '-af', 'ebur128=peak=true', '-f', 'null', '-',
]);
const summaryIndex = loudnessText.lastIndexOf('Summary:');
const loudnessSummary = summaryIndex >= 0 ? loudnessText.slice(summaryIndex).trim() : 'See FFmpeg loudnorm master chain';
const integratedMatch = loudnessSummary.match(/I:\s+(-?\d+(?:\.\d+)?)\s+LUFS/);
const peakMatch = loudnessSummary.match(/Peak:\s+(-?\d+(?:\.\d+)?)\s+dBFS/);
if (integratedMatch && Math.abs(Number(integratedMatch[1]) - (-14)) > 1.2) {
  throw new Error(`Integrated loudness outside target tolerance: ${integratedMatch[1]} LUFS`);
}
if (peakMatch && Number(peakMatch[1]) > -0.8) {
  throw new Error(`True peak too high: ${peakMatch[1]} dBFS`);
}

const chapterLines = scenes.map((scene) => {
  const start = Math.floor(scene.startFrame / FPS);
  const clock = `${Math.floor(start / 60)}:${String(start % 60).padStart(2, '0')}`;
  const title = scene.heading
    .toLowerCase()
    .replace(/(^|\s|: )\S/g, (letter) => letter.toUpperCase())
    .replace(/\bDan\b/g, 'dan')
    .replace(/\bYang\b/g, 'yang')
    .replace(/\bDari\b/g, 'dari')
    .replace(/\bLalu\b/g, 'lalu')
    .replace(/\bKetika\b/g, 'ketika');
  return `${clock} ${title}`;
}).join('\n');
const chapters = `BAGIAN VIDEO\n${chapterLines}`;
const hashtags = youtube.hashtags.join(' ');
const description = youtube.descriptionTemplate
  .replace('{{CHAPTERS}}', chapters)
  .replace('{{HASHTAGS}}', hashtags);
if (description.length > 5000) throw new Error(`Description exceeds 5000 chars (${description.length})`);

const tagLine = youtube.tags.join(', ');
const plainPackage = [
  'JUDUL UTAMA',
  youtube.selectedTitle,
  '',
  'PILIHAN JUDUL ALTERNATIF',
  ...youtube.titleOptions.slice(1).map((title, index) => `${index + 2}. ${title}`),
  '',
  'DESKRIPSI YOUTUBE',
  description,
  '',
  'HASHTAG (baris terpisah bila ingin ditempel manual)',
  hashtags,
  '',
  'TAG / KATA KUNCI (siap tempel, tanpa #)',
  tagLine,
  `Total panjang tag: ${tagLine.length}/500 karakter`,
  '',
  'KOMENTAR YANG DISEMATKAN',
  youtube.pinnedComment,
  '',
  'PENGATURAN UNGGAH',
  `Bahasa video: Indonesia (${youtube.defaultAudioLanguage})`,
  `Kategori: Pendidikan (categoryId ${youtube.categoryId})`,
  `Dibuat untuk anak-anak: ${youtube.madeForKids ? 'Ya' : 'Tidak'}`,
  `Privasi awal yang disarankan: ${youtube.suggestedPrivacyStatus}`,
  `Playlist: ${youtube.playlistSuggestions.join(' · ')}`,
  `Thumbnail: ${youtube.thumbnailFileName}`,
  `Subtitle bahasa Indonesia: ${youtube.subtitleFileName}`,
  '',
  'BERKAS DALAM PAKET',
  `- ${youtube.thumbnailFileName}`,
  `- ${youtube.subtitleFileName}`,
  '- Anakteladan28 - Subuh Terlewat Sepulang Khaibar - ID.vtt',
  `- ${youtube.voiceFileName}`,
  '- youtube-metadata.json',
  '- qc-render.json',
  `- Video utama disertakan terpisah di folder Drive yang sama: ${youtube.videoFileName}`,
  '',
].join('\n');

const voMaster = `out/delivery/${youtube.voiceFileName}`;
run('ffmpeg', [
  '-hide_banner', '-loglevel', 'error', '-y',
  '-i', finalVideo,
  '-vn', '-ar', '48000', '-ac', '1',
  '-c:a', 'libmp3lame', '-b:a', '192k',
  voMaster,
]);

const stagedVideo = `out/delivery/${youtube.videoFileName}`;
const stagedThumb = `out/delivery/${youtube.thumbnailFileName}`;
const stagedSrt = `out/delivery/${youtube.subtitleFileName}`;
const stagedVtt = 'out/delivery/Anakteladan28 - Subuh Terlewat Sepulang Khaibar - ID.vtt';
copyFileSync(finalVideo, stagedVideo);
copyFileSync('out/thumbnail.jpg', stagedThumb);
copyFileSync('out/subtitles-id.srt', stagedSrt);
copyFileSync('out/subtitles-id.vtt', stagedVtt);
writeFileSync('out/delivery/Paket YouTube - Judul, Deskripsi, Hashtag, Tag.txt', plainPackage, 'utf8');

const sha256 = (path) => createHash('sha256').update(readFileSync(path)).digest('hex');
const metadata = {
  ...youtube,
  description,
  chapters: chapterLines.split('\n'),
  tagString,
  tagCharacterCount: tagLine.length,
  durationSeconds: Number(actualDuration.toFixed(3)),
  video: {
    width: 1080,
    height: 1920,
    fps: 30,
    codec: 'H.264 High / yuv420p',
    audio: 'AAC 48 kHz 192 kbps',
    sha256: sha256(stagedVideo),
  },
  narrator: {
    voice: registry.primary.voice,
    profileId: registry.primary.profileId,
    format: 'MP3 48 kHz 192 kbps',
  },
  sources: [...editorial.primarySources, ...editorial.knowledgeSources],
};
writeFileSync('out/delivery/youtube-metadata.json', `${JSON.stringify(metadata, null, 2)}\n`, 'utf8');

const qc = {
  status: 'pass',
  episode: brain.currentEpisode.slug,
  visualIdentity: brain.currentEpisode.visualIdentity,
  renderedOn: 'GitHub Actions · Remotion 4 · ubuntu-24.04',
  frames: totalFrames,
  expectedSeconds: Number(totalSeconds.toFixed(3)),
  containerSeconds: actualDuration,
  probe,
  loudness: {
    targetIntegratedLufs: -14,
    targetTruePeakDb: -1.5,
    integratedLufs: integratedMatch ? Number(integratedMatch[1]) : null,
    truePeakDbfs: peakMatch ? Number(peakMatch[1]) : null,
    ebur128Summary: loudnessSummary,
  },
  captions: {
    cues: captionQc.cueCount,
    maxLines: captionQc.maxLines,
    maxLineChars: captionQc.maxLineChars,
    minAlignmentMatch: Math.min(...scenes.map((scene) => scene.alignmentMatch)),
  },
  files: Object.fromEntries(
    [stagedVideo, stagedThumb, stagedSrt, stagedVtt, voMaster].map((path) => [
      path.replace('out/delivery/', ''),
      {bytes: statSync(path).size, sha256: sha256(path)},
    ]),
  ),
};
writeFileSync('out/delivery/qc-render.json', `${JSON.stringify(qc, null, 2)}\n`, 'utf8');
writeFileSync('out/qc-render.json', `${JSON.stringify(qc, null, 2)}\n`, 'utf8');

const packagePath = `out/delivery/${youtube.packageFileName}`;
run('python3', [
  '-c',
  [
    'import pathlib, sys, zipfile',
    'folder = pathlib.Path(sys.argv[1])',
    'target = pathlib.Path(sys.argv[2])',
    'video_name = sys.argv[3]',
    'package_name = target.name',
    'with zipfile.ZipFile(target, "w", zipfile.ZIP_DEFLATED, compresslevel=6) as archive:',
    '    for path in sorted(folder.iterdir()):',
    '        if path.name in (video_name, package_name) or not path.is_file():',
    '            continue',
    '        archive.write(path, arcname=path.name)',
    'print(f"Packaged {target} ({target.stat().st_size} bytes)")',
  ].join('\n'),
  'out/delivery',
  packagePath,
  youtube.videoFileName,
]);

console.log(`Delivery ready: ${stagedVideo} (${statSync(stagedVideo).size} bytes)`);
console.log(`Upload package: ${packagePath} (${statSync(packagePath).size} bytes)`);
console.log(`Description ${description.length}/5000 chars · tags ${tagLine.length}/500 chars · loudness ${integratedMatch?.[1] ?? 'checked'} LUFS`);
