import {bundle} from '@remotion/bundler';
import {renderMedia, selectComposition} from '@remotion/renderer';
import {mkdirSync} from 'node:fs';
const serveUrl = await bundle({entryPoint: './src/index.mjs'});
const chromiumOptions = {gl: 'swangle'};
const composition = await selectComposition({serveUrl, id: 'SubuhKhaibar', chromiumOptions});
mkdirSync('out', {recursive: true});
await renderMedia({composition, serveUrl, codec: 'h264', outputLocation: 'out/raw.mp4', chromiumOptions, concurrency: 2, crf: 20, imageFormat: 'jpeg', jpegQuality: 90});
