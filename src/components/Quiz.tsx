import { useEffect, useState } from "react";
import { Sign } from "../signs/Sign";
import { categoryLabel, formatClock, instantFeedback, type Question, type Session } from "../lib/engine";
import { canSpeak, speak, stopSpeak } from "../lib/speech";

const RU_KEY = "doroga-a:show-ru";
const imgSrc = (name: string) => `${import.meta.env.BASE_URL}img/${name}`;

const KEYS = ["A", "B", "C", "D"];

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
  const [ruAll, setRuAll] = useState(() => {
    try {
      return localStorage.getItem(RU_KEY) === "1";
    } catch {
      return false;
    }
  });
  const [ruOnce, setRuOnce] = useState<string | null>(null);
  const toggleRu = () => {
    const next = !ruAll;
    setRuAll(next);
    setRuOnce(null);
    try {
      localStorage.setItem(RU_KEY, next ? "1" : "0");
    } catch {
      /* ignore */
    }
  };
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

  useEffect(() => () => stopSpeak(), [session.index]);

  if (!q || !item) return null;
  const showRu = !!q.ru && (ruAll || ruOnce === q.id);
  const readAloud = () => {
    const opts = item.order.map((original, display) => `${KEYS[display]}. ${q.options[original]}`).join(" ");
    speak(`${q.question} ${opts}`, "en-IE", 0.92);
  };
  const picked = session.answers[session.index];
  const locked = session.locked[session.index];
  const instant = instantFeedback(session);
  const show = locked && instant;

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
      {q.image ? (
        <div className="sign-stage picture-stage">
          <img src={imgSrc(q.image)} alt="Иллюстрация к вопросу, жёлтая стрелка указывает на деталь" width={320} height={208} />
        </div>
      ) : null}
      <h1 className="question" lang="en">
        {q.question}
      </h1>
      {showRu && q.ru ? <p className="ru-line">{q.ru.question}</p> : null}
      <div className="row lang-tools">
        {q.ru ? (
          <button className="ghost small" type="button" onClick={() => setRuOnce(ruOnce === q.id ? null : q.id)} aria-pressed={showRu}>
            {showRu ? "Скрыть перевод" : "Перевод"}
          </button>
        ) : null}
        <button className="ghost small" type="button" onClick={toggleRu} aria-pressed={ruAll}>
          RU всегда: {ruAll ? "вкл" : "выкл"}
        </button>
        {canSpeak() ? (
          <button className="ghost small" type="button" onClick={readAloud} aria-label="Прочитать вопрос по-английски">
            🔊 EN
          </button>
        ) : null}
      </div>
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
              aria-pressed={selected}
              onClick={() => onChoose(display)}
            >
              <span className="key">{KEYS[display]}</span>
              <span className="opt-text">
                <span lang="en">{q.options[original]}</span>
                {showRu && q.ru ? <small className="ru-line">{q.ru.options[original]}</small> : null}
              </span>
            </button>
          );
        })}
      </div>
      {show ? (
        <div className={picked === q.correct ? "feedback good" : "feedback bad"} role="status" aria-live="polite">
          <b className="banner">{picked === q.correct ? "✓ Правильно" : "✗ Неправильно"}</b>
          <p className="correct-line">
            <b>Правильный ответ:</b> <span lang="en">{q.options[q.correct]}</span>
            {q.ru ? <small className="ru-line">{q.ru.options[q.correct]}</small> : null}
          </p>
          <p className="why">
            <b>Почему: </b>
            {q.explanation}
          </p>
        </div>
      ) : null}
      <div className="quiz-foot">
        <button className="ghost" type="button" disabled={session.index === 0} onClick={() => onGoto(session.index - 1)}>
          Назад
        </button>
        {session.index < session.items.length - 1 ? (
          <button className="primary next-big" type="button" onClick={() => onGoto(session.index + 1)} disabled={instant && !show}>
            Далее
          </button>
        ) : instant ? (
          <button className="primary next-big" type="button" onClick={onSubmit} disabled={!show}>
            {session.mode === "exam" ? "Завершить экзамен" : "Итоги"}
          </button>
        ) : (
          <button className="primary next-big" type="button" onClick={() => setSheet(true)}>
            К итогам
          </button>
        )}
      </div>
      <p className="fine muted">На Mac клавиши 1–4 выбирают ответ (A–D), стрелки листают, F ставит флажок на экзамене.</p>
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
                if ((session.submitted || (instant && session.locked[i])) && qq) cls += ans === qq.correct ? " good" : " bad";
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
