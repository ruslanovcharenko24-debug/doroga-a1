import { mkdirSync, writeFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import { questions } from "../data-src/all.mjs";
import { verbal } from "../data-src/verbal.mjs";

const root = join(dirname(fileURLToPath(import.meta.url)), "..");
const dir = join(root, "public", "data");
mkdirSync(dir, { recursive: true });
writeFileSync(join(dir, "questions.json"), JSON.stringify(questions));
writeFileSync(join(dir, "verbal.json"), JSON.stringify(verbal));
console.log(`questions ${questions.length}, verbal ${verbal.length}`);
