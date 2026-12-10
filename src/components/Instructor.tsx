import { useMemo, useState } from "react";
import { Sign } from "../signs/Sign";
import { keywordScore, type VerbalQuestion } from "../lib/engine";
import { canListen, canSpeak, listenOnce, speak, stopSpeak } from "../lib/speech";

type Phase = "ask" | "done";

export function Instructor({
  bank,
  listenLang,
  onLang,
  onGrade,
}: {
  bank: VerbalQuestion[];
  listenLang: "ru-RU" | "en-IE";
  onLang: (lang: "ru-RU" | "en-IE") => void;
  onGrade: (id: string, self: "good" | "partial" | "again", keyword: number) => void;
}) {
  const [pack, setPack] = useState<VerbalQuestion[] | null>(null);
  const [index, setIndex] = useState(0);
  const [text, setText] = useState("");
  const [interim, setInterim] = useState("");
  const [phase, setPhase] = useState<Phase>("ask");
  const [listening, setListening] = useState(false);
  const [note, setNote] = useState("");
  const [score, setScore] = useState(0);
  const [stopper, setStopper] = useState<{ stop: () => void } | null>(null);

  const current = pack?.[index];
  const intro = useMemo(
    () =>
      "Я Лиам, инструктор из Корка. На практическом тесте устно спрашивают правила, знаки и жесты, а у мотоцикла — как проверить три узла. Отвечайте своими словами, по-русски или по-английски. Потом сверьте с образцом.",
    [],
  );

  function begin(kind: "test" | "checks" | "all") {
    stopSpeak();
    let pool = [...bank];
    if (kind === "test") {
      pool = [
        ...take(bank.filter((q) => q.kind === "rules"), 6),
        ...take(bank.filter((q) => q.kind === "sign"), 6),
        ...take(bank.filter((q) => q.kind === "hand"), 2),
      ];
    } else if (kind === "checks") {
      pool = take(bank.filter((q) => q.kind === "check"), 6);
    } else {
      pool = take(bank, 10);
    }
    setPack(pool);
    setIndex(0);
    setText("");
    setInterim("");
    setPhase("ask");
    setNote("");
    if (pool[0]) speak(pool[0].prompt, "ru-RU");
  }

  function submit() {
    if (!current) return;
    stopper?.stop();
    const value = keywordScore(`${text} ${interim}`, current.keywords);
    setScore(value);
    setPhase("done");
    setListening(false);
  }

  function grade(self: "good" | "partial" | "again") {
    if (!current || !pack) return;
    onGrade(current.id, self, score);
    if (index + 1 >= pack.length) {
      setPack(null);
      setNote("Блок закончен. Оценка сохранена на этом устройстве.");
      return;
    }
    const next = index + 1;
    setIndex(next);
    setText("");
    setInterim("");
    setPhase("ask");
    setScore(0);
    speak(pack[next].prompt, "ru-RU");
  }

  function mic() {
    if (!current) return;
    if (listening) {
      stopper?.stop();
      setListening(false);
      return;
    }
    setNote("");
    setListening(true);
    const handle = listenOnce(listenLang, {
      onPartial: setInterim,
      onFinal: (finalText) => setText((prev) => `${prev} ${finalText}`.trim()),
      onEnd: () => setListening(false),
      onError: (message) => {
        setNote(message);
        setListening(false);
      },
    });
    setStopper(handle);
  }

  if (!pack || !current) {
    return (
      <div className="stack">
        <div className="liam">
          <div className="avatar" aria-hidden="true">Л</div>
          <div className="bubble">{intro}</div>
        </div>
        {note ? <p className="fine">{note}</p> : null}
        <button className="primary" type="button" onClick={() => begin("test")}>
          Как на тесте: 6 правил, 6 знаков, 2 жеста
        </button>
        <button className="ghost" type="button" onClick={() => begin("checks")}>
          Проверки мотоцикла
        </button>
        <button className="ghost" type="button" onClick={() => begin("all")}>
          Смешанные 10
        </button>
        <p className="disclaimer">
          Настоящий экзаменатор не подбадривает и не принимает пассажира, кроме себя и иногда наблюдателя RSA. Здесь Лиам сразу показывает образец, чтобы вы учились. Жесты сверьте с рисунками в Rules of the Road, раздел 7.
        </p>
      </div>
    );
  }

  const pct = Math.round(score * 100);
  return (
    <div className="stack">
      <div className="quiz-head">
        <span className="tag">
          {index + 1} / {pack.length} · {label(current.kind)}
        </span>
        <button className="text-btn" type="button" onClick={() => { stopSpeak(); stopper?.stop(); setPack(null); }}>
          Закончить
        </button>
      </div>
      <div className="liam">
        <div className="avatar" aria-hidden="true">Л</div>
        <div className="bubble">
          <b>Лиам.</b> {current.prompt}
        </div>
      </div>
      {current.sign ? (
        <div className="sign-stage">
          <Sign id={current.sign} size={168} title={current.prompt} />
        </div>
      ) : null}
      <div className="row">
        <button className="ghost" type="button" onClick={() => speak(current.prompt, "ru-RU")} disabled={!canSpeak()}>
          Произнести
        </button>
        <button className="ghost" type="button" onClick={mic} disabled={!canListen()}>
          {listening ? "Стоп" : "Микрофон"}
        </button>
      </div>
      <div className="seg" aria-label="Язык распознавания">
        <button type="button" aria-pressed={listenLang === "ru-RU"} onClick={() => onLang("ru-RU")}>
          Говорю ru-RU
        </button>
        <button type="button" aria-pressed={listenLang === "en-IE"} onClick={() => onLang("en-IE")}>
          Говорю en-IE
        </button>
      </div>
      {!canListen() ? <p className="fine muted">В этом браузере микрофон для речи может быть закрыт. На iPhone Safari он есть не всегда. Текст работает всегда.</p> : null}
      <label className="stack">
        <span className="fine muted">Ваш ответ</span>
        <textarea className="answer-box" value={text} onChange={(e) => setText(e.target.value)} placeholder="Скажите или напишите, как объяснили бы экзаменатору" />
      </label>
      {interim ? <p className="fine muted">Слышу: {interim}</p> : null}
      {note ? <p className="fine">{note}</p> : null}
      {phase === "ask" ? (
        <button className="primary" type="button" onClick={submit}>
          Сверить
        </button>
      ) : (
        <div className="stack">
          <div className="explain">
            <b>Совпадение по словам: {pct}%</b>
            Это подсказка, не оценка экзаменатора. Если смысл верный, поставьте себе «знаю», даже если формулировка другая.
          </div>
          <div className="card">
            <div className="tag">Образец</div>
            <p>{current.model}</p>
          </div>
          <div className="row">
            <button className="primary" type="button" onClick={() => grade("good")}>Знаю</button>
            <button className="ghost" type="button" onClick={() => grade("partial")}>Частично</button>
            <button className="ghost" type="button" onClick={() => grade("again")}>Повторить</button>
          </div>
        </div>
      )}
    </div>
  );
}

function take<T>(list: T[], n: number): T[] {
  const arr = [...list];
  for (let i = arr.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [arr[i], arr[j]] = [arr[j], arr[i]];
  }
  return arr.slice(0, n);
}

function label(kind: VerbalQuestion["kind"]): string {
  if (kind === "sign") return "знак";
  if (kind === "hand") return "жест";
  if (kind === "check") return "проверка байка";
  return "правило";
}
