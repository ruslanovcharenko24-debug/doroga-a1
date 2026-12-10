// Helper: options are written with the correct answer first.
// The correct answer is then moved to a stable pseudo-random position derived from the id,
// so positions are spread over A–D but never change between builds.
function pos(id) {
  let h = 2166136261;
  for (const ch of id) {
    h ^= ch.codePointAt(0);
    h = Math.imul(h, 16777619) >>> 0;
  }
  return h % 4;
}

export const q = (id, category, question, options, explanation, sign = null) => {
  if (options.length !== 4) throw new Error(`${id}: need 4 options`);
  const [right, ...wrong] = options;
  const p = pos(id);
  const arranged = [...wrong];
  arranged.splice(p, 0, right);
  return { id, category, question, options: arranged, correct: p, explanation, sign };
};

export const v = (id, kind, prompt, model, keywords, sign = null) => ({ id, kind, prompt, model, keywords, sign });
