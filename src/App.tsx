import { useCallback, useEffect, useMemo, useState } from "react";
import { Categories, Glossary, More, SignAtlas } from "./components/Extra";
import { ExamSetup } from "./components/ExamSetup";
import { Home } from "./components/Home";
import { Instructor } from "./components/Instructor";
import { Quiz } from "./components/Quiz";
import { Results, Review } from "./components/Results";
import { Stats } from "./components/Stats";
import {
  applyAnswer,
  freshProgress,
  isCategory,
  instantFeedback,
  isProgress,
  makeSession,
  mistakeIds,
  mulberry32,
  parseQuestions,
  parseVerbal,
  pickBalanced,
  pickExam,
  pickSmart,
  shuffle,
  touchStreak,
  type Category,
  type Progress,
  type Question,
  type QuizMode,
  type Session,
  type VerbalQuestion,
} from "./lib/engine";
import { downloadProgress, loadProgress, saveProgress } from "./lib/storage";

type Screen = "home" | "examsetup" | "quiz" | "results" | "review" | "stats" | "instructor" | "signs" | "more" | "glossary" | "categories";

export function App() {
  const [progress, setProgress] = useState<Progress>(() => loadProgress());
  const [questions, setQuestions] = useState<Question[]>([]);
  const [verbal, setVerbal] = useState<VerbalQuestion[]>([]);
  const [screen, setScreen] = useState<Screen>("home");
  const [error, setError] = useState("");
  const [storageOk, setStorageOk] = useState(true);
  const [now, setNow] = useState(() => Date.now());
  const [confirmReset, setConfirmReset] = useState(false);
  const [toast, setToast] = useState("");

  useEffect(() => {
    const saved = saveProgress(progress);
    setStorageOk(saved.ok);
  }, [progress]);

  useEffect(() => {
    let cancelled = false;
    const dataBase = import.meta.env.BASE_URL;
    Promise.all([fetch(`${dataBase}data/questions.json`), fetch(`${dataBase}data/verbal.json`)])
      .then(async ([qRes, vRes]) => {
        if (!qRes.ok || !vRes.ok) throw new Error("Не удалось загрузить банк");
        const qJson = parseQuestions(await qRes.json());
        const vJson = parseVerbal(await vRes.json());
        if (!cancelled) {
          setQuestions(qJson);
          setVerbal(vJson);
        }
      })
      .catch((err: unknown) => {
        if (!cancelled) setError(err instanceof Error ? err.message : "Ошибка загрузки");
      });
    return () => {
      cancelled = true;
    };
  }, []);

  const theme = useTheme(progress.settings.theme);
  useEffect(() => {
    document.documentElement.dataset.theme = theme;
    const meta = document.querySelector('meta[name="theme-color"]');
    meta?.setAttribute("content", theme === "dark" ? "#101614" : "#f4f0e6");
  }, [theme]);

  const examLive = progress.session?.mode === "exam" && !progress.session.submitted;
  useEffect(() => {
    if (!examLive) return;
    setNow(Date.now());
    const id = window.setInterval(() => setNow(Date.now()), 250);
    return () => window.clearInterval(id);
  }, [examLive, progress.session?.id]);

  const byId = useMemo(() => new Map(questions.map((q) => [q.id, q])), [questions]);

  const patch = useCallback((recipe: (prev: Progress) => Progress) => {
    setProgress((prev) => recipe(prev));
  }, []);

  const start = useCallback(
    (mode: QuizMode, category?: string, count?: number | "all", instant = true) => {
      if (!questions.length) return;
      const rng = mulberry32((Date.now() ^ questions.length) >>> 0);
      let ids: string[] = [];
      if (mode === "exam") ids = pickExam(questions, rng);
      else if (mode === "smart") ids = pickSmart(questions, progress, 15, Date.now(), rng);
      else if (mode === "quick") ids = pickBalanced(questions, 10, rng);
      else if (mode === "mistakes") ids = shuffle(mistakeIds(questions, progress), rng);
      else if (mode === "bookmarks") ids = shuffle(progress.bookmarks.filter((id) => byId.has(id)), rng);
      else if (mode === "category" && category && (isCategory(category) || category === "real")) {
        const pool = questions.filter((q) => (category === "real" ? q.real : q.category === category)).map((q) => q.id);
        const shuffled = shuffle(pool, rng);
        ids = count === "all" ? shuffled : shuffled.slice(0, count ?? 20);
      }
      if (!ids.length) {
        setToast(mode === "mistakes" ? "Ошибок пока нет — это хороший знак." : mode === "bookmarks" ? "Закладок пока нет." : "В этом разделе нет вопросов.");
        return;
      }
      const session = makeSession(mode, ids, questions, category, instant);
      patch((prev) => ({ ...prev, session }));
      setScreen("quiz");
    },
    [questions, progress, byId, patch],
  );

  const submit = useCallback(() => {
    const session = progress.session;
    if (!session || session.submitted) return;
    const at = Date.now();
    patch((prev) => {
      if (!prev.session || prev.session.submitted) return prev;
      let stats = prev.stats;
      let streak = prev.streak;
      if (prev.session.mode === "exam" && !instantFeedback(prev.session)) {
        // Instant-check exams already record each answer when it is tapped.
        stats = { ...stats };
        prev.session.items.forEach((item, i) => {
          const q = byId.get(item.qid);
          if (!q) return;
          stats[q.id] = applyAnswer(stats[q.id], prev.session!.answers[i] === q.correct, at);
        });
        streak = touchStreak(streak);
      }
      const correct = prev.session.items.filter((item, i) => byId.get(item.qid)?.correct === prev.session!.answers[i]).length;
      const next: Session = { ...prev.session, submitted: true };
      return {
        ...prev,
        stats,
        streak,
        session: next,
        history: [
          ...prev.history,
          {
            id: next.id,
            at,
            mode: next.mode,
            category: next.category,
            correct,
            total: next.items.length,
            passed: next.mode === "exam" ? correct >= 35 && next.items.length === 40 : correct / next.items.length >= 0.85,
            seconds: Math.round((at - next.startedAt) / 1000),
          },
        ],
      };
    });
    setScreen("results");
  }, [progress.session, byId, patch]);

  useEffect(() => {
    if (!examLive || !progress.session?.deadline) return;
    if (now >= progress.session.deadline) submit();
  }, [examLive, now, progress.session, submit]);

  function choose(displayIndex: number) {
    const session = progress.session;
    if (!session || session.submitted) return;
    const item = session.items[session.index];
    const q = byId.get(item.qid);
    if (!q) return;
    const original = item.order[displayIndex];
    if (instantFeedback(session) && session.locked[session.index]) return;
    patch((prev) => {
      if (!prev.session) return prev;
      const answers = [...prev.session.answers];
      const locked = [...prev.session.locked];
      answers[prev.session.index] = original;
      let stats = prev.stats;
      let streak = prev.streak;
      if (instantFeedback(prev.session)) {
        locked[prev.session.index] = true;
        const question = byId.get(prev.session.items[prev.session.index].qid);
        if (question) {
          stats = {
            ...stats,
            [question.id]: applyAnswer(stats[question.id], original === question.correct, Date.now()),
          };
          streak = touchStreak(streak);
        }
      }
      return { ...prev, stats, streak, session: { ...prev.session, answers, locked } };
    });
  }

  const tabs: { id: Screen; label: string }[] = [
    { id: "home", label: "Главная" },
    { id: "instructor", label: "Лиам" },
    { id: "stats", label: "Прогресс" },
    { id: "glossary", label: "Слова" },
    { id: "more", label: "Ещё" },
  ];
  const hideTabs = screen === "quiz";

  return (
    <div className={hideTabs ? "app quiz-mode" : "app"}>
      <nav className="tabbar" aria-label="Разделы" hidden={hideTabs}>
        {tabs.map((tab) => (
          <button key={tab.id} className="tab" type="button" aria-current={screen === tab.id ? "page" : undefined} onClick={() => setScreen(tab.id)}>
            {tab.label}
          </button>
        ))}
      </nav>
      <main className="main">
        <header className="topbar">
          <button className="brand" type="button" onClick={() => setScreen("home")}>
            <span className="mark">A</span>
            <span>
              <b>Дорога A</b>
              <small>теория · Ирландия</small>
            </span>
          </button>
          <button
            className="icon-btn"
            type="button"
            aria-label="Переключить тему"
            onClick={() =>
              patch((prev) => ({
                ...prev,
                settings: {
                  ...prev.settings,
                  theme: theme === "dark" ? "light" : "dark",
                },
              }))
            }
          >
            {theme === "dark" ? "Свет" : "Тьма"}
          </button>
        </header>
        {error ? <p className="card">{error}</p> : null}
        {!questions.length && !error ? <p className="card">Загружаю банк вопросов…</p> : null}
        {toast ? (
          <div className="card">
            <p>{toast}</p>
            <button className="ghost" type="button" onClick={() => setToast("")}>
              Понятно
            </button>
          </div>
        ) : null}
        {screen === "home" && questions.length ? (
          <Home
            progress={progress}
            questions={questions}
            onStart={(mode, category) => (mode === "exam" ? setScreen("examsetup") : start(mode, category, 20))}
            onResume={() => setScreen("quiz")}
            onReviewLast={() => setScreen("review")}
            onOpen={setScreen}
          />
        ) : null}
        {screen === "examsetup" ? (
          <ExamSetup
            onStart={(instant) => start("exam", undefined, undefined, instant)}
            onBack={() => setScreen("home")}
          />
        ) : null}
        {screen === "quiz" && progress.session && !progress.session.submitted ? (
          <Quiz
            session={progress.session}
            questions={questions}
            bookmarked={progress.bookmarks.includes(progress.session.items[progress.session.index]?.qid ?? "")}
            now={now}
            onChoose={choose}
            onFlag={() =>
              patch((prev) => {
                if (!prev.session) return prev;
                const flagged = [...prev.session.flagged];
                flagged[prev.session.index] = !flagged[prev.session.index];
                return { ...prev, session: { ...prev.session, flagged } };
              })
            }
            onGoto={(index) =>
              patch((prev) => (prev.session ? { ...prev, session: { ...prev.session, index } } : prev))
            }
            onBookmark={() => {
              const id = progress.session?.items[progress.session.index]?.qid;
              if (!id) return;
              patch((prev) => ({
                ...prev,
                bookmarks: prev.bookmarks.includes(id) ? prev.bookmarks.filter((x) => x !== id) : [...prev.bookmarks, id],
              }));
            }}
            onSubmit={submit}
            onExit={() => setScreen("home")}
          />
        ) : null}
        {screen === "results" && progress.session?.submitted ? (
          <Results
            session={progress.session}
            questions={questions}
            onReview={() => setScreen("review")}
            onHome={() => setScreen("home")}
            onAgain={() =>
              progress.session!.mode === "exam"
                ? setScreen("examsetup")
                : start(progress.session!.mode, progress.session!.category, progress.session!.mode === "category" ? progress.session!.items.length : undefined)
            }
          />
        ) : null}
        {screen === "review" && progress.session ? (
          <Review session={progress.session} questions={questions} onClose={() => setScreen(progress.session?.submitted ? "results" : "home")} />
        ) : null}
        {screen === "stats" ? <Stats progress={progress} questions={questions} /> : null}
        {screen === "instructor" ? (
          <Instructor
            bank={verbal}
            listenLang={progress.settings.listenLang}
            onLang={(listenLang) => patch((prev) => ({ ...prev, settings: { ...prev.settings, listenLang } }))}
            onGrade={(id, self, keyword) =>
              patch((prev) => ({
                ...prev,
                streak: touchStreak(prev.streak),
                verbal: { ...prev.verbal, [id]: { self, keyword, at: Date.now() } },
              }))
            }
          />
        ) : null}
        {screen === "categories" ? (
          <Categories progress={progress} questions={questions} onStart={(category: Category | "real", count) => start("category", category, count)} />
        ) : null}
        {screen === "signs" ? <SignAtlas /> : null}
        {screen === "glossary" ? <Glossary /> : null}
        {screen === "more" ? (
          <More
            theme={progress.settings.theme}
            onTheme={(value) => patch((prev) => ({ ...prev, settings: { ...prev.settings, theme: value } }))}
            onExport={() => downloadProgress(progress)}
            storageOk={storageOk}
            questionCount={questions.length}
            verbalCount={verbal.length}
            onImport={(file) => {
              file
                .text()
                .then((raw) => {
                  const data = JSON.parse(raw) as unknown;
                  if (!isProgress(data)) throw new Error("bad");
                  const next = { ...freshProgress(), ...data, settings: { ...freshProgress().settings, ...data.settings } };
                  setProgress(next);
                  setToast("Прогресс загружен.");
                })
                .catch(() => setToast("Этот файл не похож на копию Дорога A."));
            }}
            onReset={() => setConfirmReset(true)}
          />
        ) : null}
      </main>
      {confirmReset ? (
        <div className="modal-back" onClick={() => setConfirmReset(false)}>
          <div className="modal" role="dialog" aria-modal="true" onClick={(e) => e.stopPropagation()}>
            <h2>Стереть прогресс?</h2>
            <p>Закладки, серия и незаконченный экзамен исчезнут с этого устройства. Сначала скачайте JSON, если они нужны.</p>
            <div className="row">
              <button className="ghost" type="button" onClick={() => setConfirmReset(false)}>
                Отмена
              </button>
              <button
                className="primary"
                type="button"
                onClick={() => {
                  setProgress(freshProgress());
                  setConfirmReset(false);
                  setScreen("home");
                }}
              >
                Стереть
              </button>
            </div>
          </div>
        </div>
      ) : null}
    </div>
  );
}

function useTheme(setting: Progress["settings"]["theme"]): "light" | "dark" {
  const [system, setSystem] = useState(() => window.matchMedia("(prefers-color-scheme: dark)").matches);
  useEffect(() => {
    const mq = window.matchMedia("(prefers-color-scheme: dark)");
    const fn = () => setSystem(mq.matches);
    mq.addEventListener("change", fn);
    return () => mq.removeEventListener("change", fn);
  }, []);
  if (setting === "system") return system ? "dark" : "light";
  return setting;
}
