import { existsSync, readFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

const root = join(dirname(fileURLToPath(import.meta.url)), "..");
const questions = JSON.parse(readFileSync(join(root, "public/data/questions.json"), "utf8"));
const verbal = JSON.parse(readFileSync(join(root, "public/data/verbal.json"), "utf8"));
const cats = ["rules", "signs", "speed", "priority", "alertness", "hazard", "vehicle", "moto", "legal", "firstaid"];
const signs = new Set([
  "stop", "yield", "no-entry", "no-left", "no-right", "no-overtaking", "no-parking", "clearway", "rural-speed",
  "keep-left", "keep-right", "ahead-only", "turn-left", "turn-right", "roundabout", "no-pedestrians", "no-cycles", "one-way",
  "motorway", "end-motorway", "national", "parking", "hospital", "bus-lane", "w-roundabout", "w-bend-l", "w-bend-r", "w-double",
  "w-crossroads", "w-side-l", "w-side-r", "w-slippery", "w-children", "w-pedestrians", "w-lights", "w-works", "w-two-way",
  "w-animals", "w-steep", "w-uneven", "w-wind", "w-cycles", "w-narrow", "w-hump", "w-quay", "w-merge",
]);
const ids = new Set();
const errors = [];
if (questions.length < 250) errors.push(`only ${questions.length} questions`);
for (const q of questions) {
  if (ids.has(q.id)) errors.push(`dup ${q.id}`);
  ids.add(q.id);
  if (!cats.includes(q.category)) errors.push(`cat ${q.id}`);
  const n = Array.isArray(q.options) ? q.options.length : 0;
  if (n < 3 || n > 4) errors.push(`opts ${q.id}`);
  if (q.correct < 0 || q.correct >= n) errors.push(`correct ${q.id}`);
  if (new Set(q.options).size !== n) errors.push(`dup option ${q.id}`);
  if (!/[a-z]/i.test(q.question) || /[а-яё]/i.test(q.question)) errors.push(`question not English ${q.id}`);
  if (q.options.some((o) => /[а-яё]/i.test(o))) errors.push(`option not English ${q.id}`);
  if (!q.real && q.options.some((o) => !/[.!?]$/.test(o))) errors.push(`option without full stop ${q.id}`);
  if (!q.ru || !q.ru.question || q.ru.options?.length !== n) errors.push(`ru ${q.id}`);
  if (q.ru && !/[а-яё]/i.test(q.ru.question)) errors.push(`ru not Russian ${q.id}`);
  if (!/[а-яё]/i.test(q.explanation)) errors.push(`explanation not Russian ${q.id}`);
  if (q.image && !existsSync(join(root, "public/img", q.image))) errors.push(`image ${q.id} ${q.image}`);
  if (!q.explanation || q.explanation.length < 80) errors.push(`expl ${q.id}`);
  if (q.sign && !q.sign.startsWith("speed-") && !signs.has(q.sign)) errors.push(`sign ${q.id} ${q.sign}`);
}
const vids = new Set();
for (const item of verbal) {
  if (vids.has(item.id)) errors.push(`vdup ${item.id}`);
  vids.add(item.id);
  if (!item.keywords?.length) errors.push(`kw ${item.id}`);
  if (item.sign && !item.sign.startsWith("speed-") && !signs.has(item.sign)) errors.push(`vsign ${item.id}`);
}
if (verbal.length < 30) errors.push("verbal short");
const counts = Object.fromEntries(cats.map((c) => [c, questions.filter((q) => q.category === c).length]));
console.log(counts);
console.log(`pictures ${questions.filter((q) => q.image).length}, real ${questions.filter((q) => q.real).length}`);
if (counts.moto < 60) errors.push(`moto only ${counts.moto}`);
if (errors.length) {
  console.error(errors.slice(0, 40).join("\n"));
  process.exit(1);
}
console.log(`ok ${questions.length} questions, ${verbal.length} verbal`);
