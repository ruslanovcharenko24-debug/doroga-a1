import { useState } from "react";

const KEY = "doroga-a:exam-instant";

export function readExamInstant(): boolean {
  try {
    return localStorage.getItem(KEY) !== "0";
  } catch {
    return true;
  }
}

export function ExamSetup({ onStart, onBack }: { onStart: (instant: boolean) => void; onBack: () => void }) {
  const [instant, setInstant] = useState(readExamInstant);
  const toggle = () => {
    const next = !instant;
    setInstant(next);
    try {
      localStorage.setItem(KEY, next ? "1" : "0");
    } catch {
      /* ignore */
    }
  };
  return (
    <div className="stack">
      <button className="text-btn" type="button" onClick={onBack} style={{ justifySelf: "start" }}>
        ← Назад
      </button>
      <h1 className="question">Пробный экзамен</h1>
      <article className="card">
        <p className="fine" style={{ margin: 0 }}>
          40 вопросов · 45 минут. Чтобы сдать, нужно ответить правильно минимум на 35. Как на настоящем Driver Theory Test.
        </p>
      </article>
      <article className="card">
        <div className="row" style={{ justifyContent: "space-between", alignItems: "center" }}>
          <div>
            <h2 style={{ margin: 0 }}>Мгновенная проверка</h2>
            <p className="fine muted" style={{ margin: "4px 0 0" }}>
              {instant
                ? "Сразу после нажатия видно, верно ли, какой ответ правильный и почему."
                : "Как на настоящем тесте: ответы и разбор — только в конце."}
            </p>
          </div>
          <button
            className={instant ? "switch on" : "switch"}
            type="button"
            role="switch"
            aria-checked={instant}
            aria-label="Мгновенная проверка"
            onClick={toggle}
          >
            <span className="knob" />
          </button>
        </div>
      </article>
      <button className="primary" type="button" onClick={() => onStart(instant)}>
        Начать экзамен
      </button>
    </div>
  );
}
