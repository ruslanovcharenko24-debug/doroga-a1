import { readFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

const root = join(dirname(fileURLToPath(import.meta.url)), "..");
const questions = JSON.parse(readFileSync(join(root, "public/data/questions.json"), "utf8"));
const verbal = JSON.parse(readFileSync(join(root, "public/data/verbal.json"), "utf8"));
const cats = ["rules", "signs", "speed", "priority", "alertness", "hazard", "vehicle", "moto", "legal", "firstaid"];
const signs = new Set([
  "stop", "yield", "no-entry", "no-left", "no-right", "no-overtaking", "no-parking", "clearway", "end-limit", "rural-speed",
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
  if (!Array.isArray(q.options) || q.options.length !== 4) errors.push(`opts ${q.id}`);
  if (q.correct < 0 || q.correct > 3) errors.push(`correct ${q.id}`);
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
if (errors.length) {
  console.error(errors.slice(0, 40).join("\n"));
  process.exit(1);
}
console.log(`ok ${questions.length} questions, ${verbal.length} verbal`);
