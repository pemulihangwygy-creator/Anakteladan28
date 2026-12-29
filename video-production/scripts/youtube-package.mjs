// Regenerate the YouTube package copy without re-rendering video.
import { writeYouTubePackage, renderPackageMarkdown } from '../src/youtube.ts';
import path from 'path';
const out = process.argv[2] || path.join(process.cwd(), 'output');
writeYouTubePackage(out);
console.log(renderPackageMarkdown());
