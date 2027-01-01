import { loadFont as loadFraunces } from '@remotion/google-fonts/Fraunces';
import { loadFont as loadJakarta } from '@remotion/google-fonts/PlusJakartaSans';

const fraunces = loadFraunces('normal', {
  weights: ['600', '700', '900'],
  subsets: ['latin'],
});

const jakarta = loadJakarta('normal', {
  weights: ['400', '500', '600', '700', '800'],
  subsets: ['latin'],
});

export const SERIF = `${fraunces.fontFamily}, Georgia, serif`;
export const SANS = `${jakarta.fontFamily}, system-ui, sans-serif`;

export const fontsReady = Promise.all([fraunces.waitUntilDone(), jakarta.waitUntilDone()]);
