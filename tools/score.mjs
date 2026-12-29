/** Bundles the TypeScript timeline so Node tools can read it. */
import { execFileSync } from 'node:child_process';
execFileSync('npx', ['esbuild', 'src/score.ts', '--bundle', '--format=esm', '--outfile=out/score.mjs', '--platform=node'], {
  stdio: 'inherit',
});
