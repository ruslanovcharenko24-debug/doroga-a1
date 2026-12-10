import { Sign } from "../signs/Sign";
import { CATEGORIES, categoryLabel, EXAM_PASS, scoreSession, type Question, type Session } from "../lib/engine";

export function Results({
  session,
  questions,
  onReview,
  onHome,
  onAgain,
}: {
  session: Session;
  questions: Question[];
  onReview: () => void;
  onHome: () => void;
  onAgain: () => void;
}) {
  const byId = new Map(questions.map((q) => [q.id, q]));
  const result = scoreSession(session, questions);
  const per = CATEGORIES.map((c) => {
    const items = session.items
      .map((it, i) => ({ q: byId.get(it.qid), ans: session.answers[i] }))
      .filter((row) => row.q?.category === c.id);
    if (!items.length) return null;
    const correct = items.filter((row) => row.ans === row.q!.correct).length;
    return { ...c, correct, total: items.length };
  }).filter((x): x is NonNullable<typeof x> => !!x);
  const exam = session.mode === "exam";
  const ok = exam ? result.correct >= EXAM_PASS : result.passed;

  return (
    <div className="stack">
      <section className="card score-hero">
        <div className="tag">{exam ? "Пробный экзамен" : "Тренировка"}</div>
        <strong className={ok ? "pass" : "fail"}>
          {result.correct}/{result.total}
        </strong>
        <h1 style={{ margin: "8px 0" }}>{ok ? "Сдано" : exam ? "Пока не сдано" : "Есть что повторить"}</h1>
        <p className="muted">
          {exam
            ? `Нужно ${EXAM_PASS} из ${result.total}. Можно ошибиться не больше чем в пяти вопросах.`
            : "В тренировке проходной ориентир — 85%."}
        </p>
      </section>
      <section className="card">
        <h2>По темам этой попытки</h2>
        <div className="bars">
          {per.map((row) => (
            <div key={row.id}>
              <div className="bar-row">
                <span>{row.label}</span>
                <span>
                  {row.correct}/{row.total}
                </span>
              </div>
              <div className="track">
                <span style={{ width: `${(row.correct / row.total) * 100}%` }} />
              </div>
            </div>
          ))}
        </div>
      </section>
      <div className="row">
        <button className="primary" type="button" onClick={onReview}>
          Разобрать
        </button>
        <button className="ghost" type="button" onClick={onAgain}>
          Ещё раз
        </button>
        <button className="ghost" type="button" onClick={onHome}>
          На главную
        </button>
      </div>
    </div>
  );
}

export function Review({
  session,
  questions,
  onClose,
}: {
  session: Session;
  questions: Question[];
  onClose: () => void;
}) {
  const byId = new Map(questions.map((q) => [q.id, q]));
  return (
    <div className="stack">
      <div className="quiz-head">
        <h1 className="question" style={{ margin: 0 }}>Разбор</h1>
        <button className="ghost" type="button" onClick={onClose}>
          Закрыть
        </button>
      </div>
      {session.items.map((item, i) => {
        const q = byId.get(item.qid);
        if (!q) return null;
        const ans = session.answers[i];
        const good = ans === q.correct;
        return (
          <article className="card" key={item.qid + i}>
            <div className="tag">{categoryLabel(q.category)} · {i + 1}</div>
            {q.sign ? (
              <div className="sign-stage">
                <Sign id={q.sign} size={120} />
              </div>
            ) : null}
            {q.image ? (
              <div className="sign-stage picture-stage">
                <img src={`${import.meta.env.BASE_URL}img/${q.image}`} alt="" width={240} height={156} />
              </div>
            ) : null}
            <h2 lang="en">{q.question}</h2>
            {q.ru ? <p className="ru-line">{q.ru.question}</p> : null}
            <p className={good ? "pass" : "fail"}>
              <b>{good ? "Ваш ответ верный" : ans === null ? "Нет ответа" : "Ваш ответ неверный"}.</b>{" "}
              {ans !== null && ans !== q.correct ? `Вы выбрали: ${q.options[ans]}${q.ru ? ` (${q.ru.options[ans]})` : ""} ` : ""}
              Верно: {q.options[q.correct]}
              {q.ru ? ` (${q.ru.options[q.correct]})` : ""}
            </p>
            <p className="fine">{q.explanation}</p>
          </article>
        );
      })}
    </div>
  );
}
