import aligned from './alignment.json' with {type: 'json'};
export const scenes = aligned;
export const sceneFrames = (scene) => Math.ceil(scene.duration * 30);
export const totalFrames = scenes.reduce((n, scene) => n + sceneFrames(scene), 0);
export const captionCues = (scene) => {
  const chunks = [];
  let current = [];
  for (const word of scene.words) {
    current.push(word);
    if (current.length >= 5 || (current.length >= 3 && /[.!?]$/.test(word.text))) {
      chunks.push(current);
      current = [];
    }
  }
  if (current.length) chunks.push(current);
  return chunks.map(words => ({start: words[0].start, end: words[words.length-1].end, text: words.map(w => w.text).join(' '), words}));
};
