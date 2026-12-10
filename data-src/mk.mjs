import { EN } from "./en/index.mjs";

// Stable pseudo-random position for the correct answer (FNV-1a of the id),
// so positions are spread over A–D but never change between builds.
function pos(id, n) {
  let h = 2166136261;
  for (const ch of id) {
    h ^= ch.codePointAt(0);
    h = Math.imul(h, 16777619) >>> 0;
  }
  return h % n;
}

function arrange(id, list) {
  const [right, ...wrong] = list;
  const p = pos(id, list.length);
  const out = [...wrong];
  out.splice(p, 0, right);
  return { out, p };
}

const dot = (s) => (/[.!?…]$/.test(s) ? s : `${s}.`);

// Original questions: Russian text in the source, English exam wording in en/*.mjs.
export const q = (id, category, question, options, explanation, sign = null) => {
  const en = EN[id];
  if (!en) throw new Error(`${id}: missing English`);
  if (options.length !== 4 || en.length !== 5) throw new Error(`${id}: need 4 options`);
  const a = arrange(id, en.slice(1));
  const r = arrange(id, options.map(dot));
  return {
    id, category, question: en[0], options: a.out, correct: a.p, explanation, sign,
    ru: { question, options: r.out },
  };
};

// Bilingual question written in one place: en = [question, correct, ...wrong], ru = same shape.
export const qb = (id, category, en, ru, explanation, extra = {}) => {
  if (en.length !== ru.length || en.length < 4 || en.length > 5) throw new Error(`${id}: bad options`);
  const fixed = extra.keepOrder;
  let a, r;
  if (fixed !== undefined) {
    // keepOrder = index of the correct answer in the original on-screen order
    a = { out: en.slice(1), p: fixed };
    r = { out: ru.slice(1).map(dot), p: fixed };
  } else {
    a = arrange(id, en.slice(1));
    r = arrange(id, ru.slice(1).map(dot));
  }
  return {
    id, category, question: en[0], options: a.out, correct: a.p, explanation,
    sign: extra.sign ?? null,
    image: extra.image ?? null,
    ...(extra.real ? { real: true } : {}),
    ru: { question: ru[0], options: r.out },
  };
};

// Real DTT question: options exactly in the on-screen order from Ruslan's screenshots.
// en/ru = [[question], [opt1, opt2, ...]], correct = index (0-based) of the right option as shown.
export const qr = (id, category, en, ru, correct, explanation, extra = {}) => {
  const n = en[1].length;
  if (ru[1].length !== n || n < 3 || n > 4) throw new Error(`${id}: bad options`);
  if (correct < 0 || correct >= n) throw new Error(`${id}: bad correct`);
  return {
    id, category, question: en[0][0], options: [...en[1]], correct, explanation,
    sign: extra.sign ?? null,
    image: extra.image ?? null,
    real: true,
    ru: { question: ru[0][0], options: [...ru[1]] },
  };
};

export const v = (id, kind, prompt, model, keywords, sign = null) => ({ id, kind, prompt, model, keywords, sign });
