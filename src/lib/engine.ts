export const EXAM_SIZE = 40;
export const EXAM_MINUTES = 45;
export const EXAM_PASS = 35;

export const CATEGORIES = [
  { id: "rules", label: "Правила дороги", short: "Правила" },
  { id: "signs", label: "Дорожные знаки", short: "Знаки" },
  { id: "speed", label: "Скорость", short: "Скорость" },
  { id: "priority", label: "Приоритет и этикет", short: "Приоритет" },
  { id: "alertness", label: "Внимание", short: "Внимание" },
  { id: "hazard", label: "Опасности", short: "Опасности" },
  { id: "vehicle", label: "Безопасность техники", short: "Техника" },
  { id: "moto", label: "Мотоцикл", short: "Мото" },
  { id: "legal", label: "Закон и баллы", short: "Закон" },
  { id: "firstaid", label: "Первая помощь", short: "Помощь" },
] as const;

export type Category = (typeof CATEGORIES)[number]["id"];

export const EXAM_QUOTA: Record<Category, number> = {
  rules: 5,
  signs: 6,
  speed: 4,
  priority: 4,
  alertness: 3,
  hazard: 4,
  vehicle: 3,
  moto: 5,
  legal: 3,
  firstaid: 3,
};

export interface Question {
  id: string;
  category: Category;
  question: string;
  options: string[];
  correct: number;
  explanation: string;
  sign?: string | null;
  image?: string | null;
  real?: boolean;
  ru?: { question: string; options: string[] };
}

export interface VerbalQuestion {
  id: string;
  kind: "rules" | "sign" | "hand" | "check";
  prompt: string;
  model: string;
  keywords: string[][];
  sign?: string | null;
}

export interface QStat {
  correct: number;
  wrong: number;
  lastCorrect: boolean;
  lastAt: number;
  ease: number;
  interval: number;
  due: number;
  lapses: number;
}

export interface HistoryItem {
  id: string;
  at: number;
  mode: string;
  category?: string;
  correct: number;
  total: number;
  passed?: boolean;
  seconds: number;
}

export interface VerbalStat {
  self: "good" | "partial" | "again";
  keyword: number;
  at: number;
}

export interface SessionItem {
  qid: string;
  order: number[];
}

export type QuizMode = "exam" | "smart" | "quick" | "category" | "mistakes" | "bookmarks";

export interface Session {
  id: string;
  mode: QuizMode;
  category?: string;
  startedAt: number;
  deadline: number | null;
  items: SessionItem[];
  answers: (number | null)[];
  locked: boolean[];
  flagged: boolean[];
  index: number;
  submitted: boolean;
  /** Show right/wrong feedback as soon as an option is tapped. Practice modes: always true. */
  instant?: boolean;
}

export interface Settings {
  theme: "light" | "dark" | "system";
  listenLang: "ru-RU" | "en-IE";
}

export interface Progress {
  version: 1;
  stats: Record<string, QStat>;
  history: HistoryItem[];
  bookmarks: string[];
  streak: { count: number; lastDay: string };
  verbal: Record<string, VerbalStat>;
  settings: Settings;
  session: Session | null;
}

export function categoryLabel(id: string): string {
  if (id === "real") return "Реальные вопросы (DTT Bike)";
  return CATEGORIES.find((c) => c.id === id)?.label ?? id;
}

export function freshProgress(): Progress {
  return {
    version: 1,
    stats: {},
    history: [],
    bookmarks: [],
    streak: { count: 0, lastDay: "" },
    verbal: {},
    settings: { theme: "system", listenLang: "ru-RU" },
    session: null,
  };
}

export function blankStat(now: number): QStat {
  return {
    correct: 0,
    wrong: 0,
    lastCorrect: false,
    lastAt: now,
    ease: 2.1,
    interval: 0,
    due: now,
    lapses: 0,
  };
}

export function dayKey(d = new Date()): string {
  const y = d.getFullYear();
  const m = String(d.getMonth() + 1).padStart(2, "0");
  const day = String(d.getDate()).padStart(2, "0");
  return `${y}-${m}-${day}`;
}

function shiftDay(key: string, delta: number): string {
  const [y, m, d] = key.split("-").map(Number);
  const dt = new Date(y, (m || 1) - 1, d || 1);
  dt.setDate(dt.getDate() + delta);
  return dayKey(dt);
}

export function touchStreak(streak: Progress["streak"], today = dayKey()): Progress["streak"] {
  if (streak.lastDay === today) return streak;
  if (streak.lastDay === shiftDay(today, -1)) return { count: streak.count + 1, lastDay: today };
  return { count: 1, lastDay: today };
}

export function applyAnswer(prev: QStat | undefined, wasCorrect: boolean, now: number): QStat {
  const stat = prev ? { ...prev } : blankStat(now);
  if (wasCorrect) {
    stat.correct += 1;
    stat.lastCorrect = true;
    stat.ease = Math.min(2.6, Math.round((stat.ease + 0.08) * 100) / 100);
    stat.interval = stat.interval <= 0 ? 1 : Math.max(1, Math.round(stat.interval * stat.ease));
    stat.due = now + stat.interval * 86_400_000;
  } else {
    stat.wrong += 1;
    stat.lastCorrect = false;
    stat.lapses += 1;
    stat.ease = Math.max(1.3, Math.round((stat.ease - 0.2) * 100) / 100);
    stat.interval = 0;
    stat.due = now;
  }
  stat.lastAt = now;
  return stat;
}

export function mulberry32(seed: number): () => number {
  let a = seed >>> 0;
  return () => {
    a |= 0;
    a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

export function hashSeed(text: string): number {
  let h = 2166136261;
  for (let i = 0; i < text.length; i++) {
    h ^= text.charCodeAt(i);
    h = Math.imul(h, 16777619);
  }
  return h >>> 0;
}

export function shuffle<T>(list: T[], rng: () => number): T[] {
  const arr = [...list];
  for (let i = arr.length - 1; i > 0; i--) {
    const j = Math.floor(rng() * (i + 1));
    [arr[i], arr[j]] = [arr[j], arr[i]];
  }
  return arr;
}

export function optionOrder(seed: string, n: number): number[] {
  return shuffle(
    Array.from({ length: n }, (_, i) => i),
    mulberry32(hashSeed(seed)),
  );
}

function groupBy(questions: Question[]): Record<string, Question[]> {
  const map: Record<string, Question[]> = {};
  for (const q of questions) {
    (map[q.category] ??= []).push(q);
  }
  return map;
}

export function pickExam(questions: Question[], rng: () => number): string[] {
  const by = groupBy(questions);
  const picked: string[] = [];
  const used = new Set<string>();
  (Object.keys(EXAM_QUOTA) as Category[]).forEach((cat) => {
    const pool = shuffle((by[cat] ?? []).map((q) => q.id), rng);
    pool.slice(0, EXAM_QUOTA[cat]).forEach((id) => {
      picked.push(id);
      used.add(id);
    });
  });
  if (picked.length < EXAM_SIZE) {
    const rest = shuffle(
      questions.filter((q) => !used.has(q.id)).map((q) => q.id),
      rng,
    );
    picked.push(...rest.slice(0, EXAM_SIZE - picked.length));
  }
  return shuffle(picked, rng).slice(0, EXAM_SIZE);
}

export function pickBalanced(questions: Question[], count: number, rng: () => number): string[] {
  const by = groupBy(questions);
  const cats = shuffle(Object.keys(by), rng);
  const picked: string[] = [];
  const used = new Set<string>();
  let guard = 0;
  while (picked.length < count && guard < count * 5) {
    const cat = cats[guard % cats.length];
    const pool = (by[cat] ?? []).map((q) => q.id).filter((id) => !used.has(id));
    if (pool.length) {
      const id = pool[Math.floor(rng() * pool.length)];
      picked.push(id);
      used.add(id);
    }
    guard += 1;
    if (cats.every((c) => (by[c] ?? []).every((q) => used.has(q.id)))) break;
  }
  return picked.slice(0, count);
}

export function pickSmart(
  questions: Question[],
  progress: Progress,
  count: number,
  now: number,
  rng: () => number,
): string[] {
  const ranked = questions.map((q) => {
    const s = progress.stats[q.id];
    let priority: number;
    if (!s) priority = 55 + rng() * 10;
    else if (s.due <= now) priority = 120 + s.lapses * 8 + (s.lastCorrect ? 0 : 25);
    else {
      const acc = s.correct / Math.max(1, s.correct + s.wrong);
      priority = (1 - acc) * 40 + rng() * 6;
    }
    return { id: q.id, priority };
  });
  ranked.sort((a, b) => b.priority - a.priority);
  return ranked.slice(0, count).map((row) => row.id);
}

export function mistakeIds(questions: Question[], progress: Progress): string[] {
  return questions
    .filter((q) => {
      const s = progress.stats[q.id];
      if (!s) return false;
      return s.lastCorrect === false || s.wrong > s.correct;
    })
    .map((q) => q.id);
}

export function makeSession(
  mode: QuizMode,
  ids: string[],
  questions: Question[],
  category?: string,
  instant = true,
): Session {
  const byId = new Map(questions.map((q) => [q.id, q]));
  const id = `${mode}-${Date.now().toString(36)}-${Math.floor(Math.random() * 1e6).toString(36)}`;
  const items: SessionItem[] = ids
    .filter((qid) => byId.has(qid))
    .map((qid) => ({
      qid,
      // Real DTT questions keep the option order exactly as on the exam screen.
      order: byId.get(qid)!.real
        ? Array.from({ length: byId.get(qid)!.options.length }, (_, i) => i)
        : optionOrder(`${id}:${qid}`, byId.get(qid)!.options.length),
    }));
  const now = Date.now();
  return {
    id,
    mode,
    category,
    startedAt: now,
    deadline: mode === "exam" ? now + EXAM_MINUTES * 60_000 : null,
    items,
    answers: items.map(() => null),
    locked: items.map(() => false),
    flagged: items.map(() => false),
    index: 0,
    submitted: false,
    instant: mode === "exam" ? instant : true,
  };
}

export function instantFeedback(session: Session): boolean {
  return session.mode !== "exam" || session.instant === true;
}

export interface CatStat {
  correct: number;
  attempts: number;
  seen: number;
  total: number;
}

export function categoryStats(questions: Question[], progress: Progress): Record<string, CatStat> {
  const out: Record<string, CatStat> = {};
  for (const cat of CATEGORIES) {
    out[cat.id] = { correct: 0, attempts: 0, seen: 0, total: 0 };
  }
  for (const q of questions) {
    const row = (out[q.category] ??= { correct: 0, attempts: 0, seen: 0, total: 0 });
    row.total += 1;
    const s = progress.stats[q.id];
    if (!s) continue;
    row.seen += 1;
    row.correct += s.correct;
    row.attempts += s.correct + s.wrong;
  }
  return out;
}

export function readiness(progress: Progress, questions: Question[]): number {
  const stats = Object.values(progress.stats);
  const answered = stats.length;
  if (!answered || !questions.length) return 0;
  const coverage = Math.min(1, answered / questions.length);
  const corrects = stats.reduce((a, s) => a + s.correct, 0);
  const attempts = stats.reduce((a, s) => a + s.correct + s.wrong, 0);
  const acc = attempts ? corrects / attempts : 0;
  const exams = progress.history.filter((h) => h.mode === "exam").slice(-3);
  const examFactor = exams.length
    ? exams.reduce((a, h) => a + h.correct / Math.max(1, h.total), 0) / exams.length
    : acc;
  let weak = 1;
  const cats = categoryStats(questions, progress);
  for (const row of Object.values(cats)) {
    if (row.attempts >= 6 && row.correct / row.attempts < 0.7) weak = Math.min(weak, 0.92);
  }
  let score = 100 * (0.32 * coverage + 0.42 * acc + 0.26 * examFactor) * weak;
  if (answered < 40) score = Math.min(score, 28 + answered * 0.8);
  return Math.round(Math.max(0, Math.min(100, score)));
}

export function readinessLabel(score: number): string {
  if (score >= 85) return "Можно пробовать экзамен";
  if (score >= 65) return "Почти готовы";
  if (score >= 40) return "Ещё тренировка";
  if (score > 0) return "Начало пути";
  return "Пока нет ответов";
}

export function totals(progress: Progress): { correct: number; wrong: number; seen: number } {
  const stats = Object.values(progress.stats);
  return {
    seen: stats.length,
    correct: stats.reduce((a, s) => a + s.correct, 0),
    wrong: stats.reduce((a, s) => a + s.wrong, 0),
  };
}

export function normalizeAnswer(s: string): string {
  return s
    .toLowerCase()
    .replace(/ё/g, "е")
    .replace(/[^\p{L}\p{N}]+/gu, " ")
    .replace(/\s+/g, " ")
    .trim();
}

export function keywordScore(answer: string, groups: string[][]): number {
  if (!groups.length) return 0;
  const text = normalizeAnswer(answer);
  if (!text) return 0;
  let hit = 0;
  for (const group of groups) {
    if (group.some((k) => text.includes(normalizeAnswer(k)))) hit += 1;
  }
  return hit / groups.length;
}

export function scoreSession(session: Session, questions: Question[]): { correct: number; total: number; passed: boolean } {
  const byId = new Map(questions.map((q) => [q.id, q]));
  let correct = 0;
  for (let i = 0; i < session.items.length; i++) {
    const q = byId.get(session.items[i].qid);
    if (q && session.answers[i] === q.correct) correct += 1;
  }
  const total = session.items.length;
  const passed = session.mode === "exam" ? correct >= EXAM_PASS && total === EXAM_SIZE : correct / Math.max(1, total) >= 0.85;
  return { correct, total, passed };
}

export function formatClock(totalSeconds: number): string {
  const s = Math.max(0, Math.floor(totalSeconds));
  const m = Math.floor(s / 60);
  const r = s % 60;
  return `${m}:${String(r).padStart(2, "0")}`;
}

export function isCategory(value: string): value is Category {
  return CATEGORIES.some((c) => c.id === value);
}

export function parseQuestions(data: unknown): Question[] {
  if (!Array.isArray(data)) throw new Error("Банк вопросов повреждён");
  return data.map((row, i) => {
    if (!row || typeof row !== "object") throw new Error(`Вопрос ${i} пустой`);
    const q = row as Question;
    if (!q.id || !isCategory(q.category) || !q.question || !Array.isArray(q.options) || q.options.length < 2) {
      throw new Error(`Вопрос ${i} неполный`);
    }
    if (typeof q.correct !== "number" || q.correct < 0 || q.correct >= q.options.length) {
      throw new Error(`Вопрос ${q.id}: неверный ответ`);
    }
    return q;
  });
}

export function parseVerbal(data: unknown): VerbalQuestion[] {
  if (!Array.isArray(data)) throw new Error("Устные вопросы повреждены");
  return data as VerbalQuestion[];
}

export function isProgress(data: unknown): data is Progress {
  if (!data || typeof data !== "object") return false;
  const p = data as Progress;
  return p.version === 1 && !!p.stats && !!p.settings && Array.isArray(p.history) && Array.isArray(p.bookmarks);
}
