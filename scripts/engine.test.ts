import assert from "node:assert/strict";
import {
  EXAM_PASS,
  EXAM_SIZE,
  applyAnswer,
  freshProgress,
  keywordScore,
  pickExam,
  readiness,
  scoreSession,
  makeSession,
  type Question,
} from "../src/lib/engine.ts";

const questions: Question[] = [];
const cats = ["rules", "signs", "speed", "priority", "alertness", "hazard", "vehicle", "moto", "legal", "firstaid"] as const;
for (const cat of cats) {
  for (let i = 0; i < 12; i++) {
    questions.push({
      id: `${cat}-${i}`,
      category: cat,
      question: "q",
      options: ["a", "b", "c", "d"],
      correct: 0,
      explanation: "e".repeat(90),
    });
  }
}

const rng = () => 0.42;
const exam = pickExam(questions, rng);
assert.equal(exam.length, EXAM_SIZE);
assert.equal(new Set(exam).size, EXAM_SIZE);

const stat = applyAnswer(undefined, false, 1_000);
assert.equal(stat.wrong, 1);
assert.equal(stat.due, 1_000);
const next = applyAnswer(stat, true, 2_000);
assert.equal(next.correct, 1);
assert.ok(next.due > 2_000);

assert.equal(keywordScore("полная остановка у линии", [["останов"], ["лини"]]), 1);
assert.equal(keywordScore("", [["останов"]]), 0);

const progress = freshProgress();
assert.equal(readiness(progress, questions), 0);

const session = makeSession("exam", exam, questions);
session.answers = session.items.map(() => 0);
session.submitted = true;
const result = scoreSession(session, questions);
assert.equal(result.total, 40);
assert.equal(result.passed, result.correct >= EXAM_PASS);

console.log("engine ok");
