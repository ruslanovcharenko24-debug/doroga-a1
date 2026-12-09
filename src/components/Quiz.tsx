import { useEffect, useState } from "react";
import { Sign } from "../signs/Sign";
import { categoryLabel, formatClock, type Question, type Session } from "../lib/engine";

const KEYS = ["А", "Б", "В", "Г"];

export function Quiz({
  session,
  questions,
  bookmarked,
  now,
  onChoose,
  onFlag,
  onGoto,
  onBookmark,
  onSubmit,
  onExit,
}: {
  session: Session;
  questions: Question[];
  bookmarked: boolean;
  now: number;
  onChoose: (displayIndex: number) => void;
  onFlag: () => void;
  onGoto: (index: number) => void;
  onBookmark: () => void;
  onSubmit: () => void;
  onExit: () => void;
}) {
  const [sheet, setSheet] = useState(false);
  const byId = new Map(questions.map((q) => [q.id, q]));
  const item = session.items[session.index];
  const q = item ? byId.get(item.qid) : undefined;
  const left = session.deadline ? Math.ceil((session.deadline - now) / 1000) : null;
  const urgent = left !== null && left < 300;
  const answered = session.answers.filter((a) => a !== null).length;

  useEffect(() => {
    const onKey = (event: KeyboardEvent) => {
      if (!q) return;
      const n = Number(event.key);
      if (n >= 1 && n <= q.options.length) onChoose(n - 1);
      if (event.key === "ArrowRight") onGoto(Math.min(session.items.length - 1, session.index + 1));
      if (event.key === "ArrowLeft") onGoto(Math.max(0, session.index - 1));
      if (event.key.toLowerCase() === "f") onFlag();
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [q, onChoose, onFlag, onGoto, session.index, session.items.length]);

  if (!q || !item) return null;
  const picked = session.answers[session.index];
  const locked = session.locked[session.index];
  const show = locked && session.mode !== "exam";

  return (
    <div className="stack">
      <div className="quiz-head">
        <button className="text-btn" type="button" onClick={onExit}>
          Выйти
        </button>
        <span className={urgent ? "pill bad" : "pill"} aria-live="polite">
          {left === null ? categoryLabel(q.category) : formatClock(left)}
        </span>
        <button className="text-btn" type="button" onClick={() => setSheet(true)}>
          {session.index + 1}/{session.items.length}
        </button>
      </div>
      <div className="progress-line" aria-hidden="true">
        <span style={{ width: `${(answered / session.items.length) * 100}%` }} />
      </div>
      <div className="quiz-tools">
        <span className="tag">{categoryLabel(q.category)}</span>
        <button className="ghost" type="button" onClick={onBookmark} aria-pressed={bookmarked}>
          {bookmarked ? "В закладках" : "Закладка"}
        </button>
        {session.mode === "exam" ? (
          <button className="ghost" type="button" onClick={onFlag} aria-pressed={session.flagged[session.index]}>
            {session.flagged[session.index] ? "Снять флажок" : "Флажок"}
          </button>
        ) : null}
      </div>
      {q.sign ? (
        <div className="sign-stage">
          <Sign id={q.sign} size={168} />
        </div>
      ) : null}
      <h1 className="question">{q.question}</h1>
      <div className="options" role="listbox" aria-label="Варианты ответа">
        {item.order.map((original, display) => {
          const selected = picked === original;
          let cls = "option";
          if (show && original === q.correct) cls += " good";
          else if (show && selected) cls += " bad";
          else if (selected) cls += " picked";
          return (
            <button
              key={original}
              className={cls}
              type="button"
              disabled={show}
              onClick={() => onChoose(display)}
            >
              <span className="key">{KEYS[display]}</span>
              <span>{q.options[original]}</span>
            </button>
          );
        })}
      </div>
      {show ? (
        <div className="explain" aria-live="polite">
          <b>{picked === q.correct ? "Верно" : "Неверно"}</b>
          {q.explanation}
        </div>
      ) : null}
      <div className="quiz-foot">
        <button className="ghost" type="button" disabled={session.index === 0} onClick={() => onGoto(session.index - 1)}>
          Назад
        </button>
        {session.index < session.items.length - 1 ? (
          <button className="primary" type="button" onClick={() => onGoto(session.index + 1)} disabled={session.mode !== "exam" && !show && picked === null}>
            Дальше
          </button>
        ) : (
          <button className="primary" type="button" onClick={() => setSheet(true)} disabled={session.mode !== "exam" && !show && picked === null}>
            К итогам
          </button>
        )}
      </div>
      <p className="fine muted">На Mac клавиши 1–4 выбирают ответ, стрелки листают, F ставит флажок на экзамене.</p>
      {sheet ? (
        <div className="modal-back" role="presentation" onClick={() => setSheet(false)}>
          <div className="modal" role="dialog" aria-modal="true" aria-label="Список вопросов" onClick={(e) => e.stopPropagation()}>
            <h2>Вопросы</h2>
            <p className="fine muted">
              Отвечено {answered} из {session.items.length}
              {session.mode === "exam" ? ". Пустой ответ на экзамене считается ошибкой." : "."}
            </p>
            <div className="dots">
              {session.items.map((it, i) => {
                const qq = byId.get(it.qid);
                const ans = session.answers[i];
                let cls = "dot";
                if (session.submitted && qq) cls += ans === qq.correct ? " good" : " bad";
                else if (ans !== null) cls += " on";
                else cls += " empty";
                if (session.flagged[i]) cls += " flag";
                return (
                  <button key={it.qid + i} className={cls} type="button" onClick={() => { onGoto(i); setSheet(false); }}>
                    {i + 1}
                  </button>
                );
              })}
            </div>
            <div className="row">
              <button className="ghost" type="button" onClick={() => setSheet(false)}>
                Вернуться
              </button>
              <button className="primary" type="button" onClick={onSubmit}>
                Сдать
              </button>
            </div>
          </div>
        </div>
      ) : null}
    </div>
  );
}
