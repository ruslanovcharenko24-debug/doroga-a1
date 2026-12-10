import { useState } from "react";
import { GLOSSARY, SOURCES } from "../content";
import { CATEGORIES, categoryStats, type Category, type Progress, type Question } from "../lib/engine";
import { SIGN_CATALOG } from "../signs/catalog";
import { Sign } from "../signs/Sign";

export function Categories({
  progress,
  questions,
  onStart,
}: {
  progress: Progress;
  questions: Question[];
  onStart: (category: Category | "real", count: number | "all") => void;
}) {
  const cats = categoryStats(questions, progress);
  const real = questions.filter((q) => q.real);
  return (
    <div className="stack">
      <h1 className="question">Разделы</h1>
      {real.length ? (
        <article className="card">
          <h2>Реальные вопросы (DTT Bike)</h2>
          <p className="fine muted">
            Вопросы в формулировке экзамена, {real.length} шт. Они же входят в пробный экзамен.
          </p>
          <div className="row">
            <button className="primary" type="button" onClick={() => onStart("real", "all")}>
              Пройти все
            </button>
          </div>
        </article>
      ) : null}
      {CATEGORIES.map((c) => {
        const row = cats[c.id];
        const pct = row?.attempts ? Math.round((row.correct / row.attempts) * 100) : 0;
        return (
          <article className="card" key={c.id}>
            <h2>{c.label}</h2>
            <p className="fine muted">
              В банке {row?.total ?? 0}. Пройдено {row?.seen ?? 0}. Точность {row?.attempts ? `${pct}%` : "ещё нет"}.
            </p>
            <div className="row">
              <button className="primary" type="button" onClick={() => onStart(c.id, 20)}>
                20 вопросов
              </button>
              <button className="ghost" type="button" onClick={() => onStart(c.id, "all")}>
                Весь раздел
              </button>
            </div>
          </article>
        );
      })}
    </div>
  );
}

export function SignAtlas() {
  const [open, setOpen] = useState<string | null>(null);
  const groups = ["Скорость", "Запрет", "Обязательно", "Предупреждение", "Информация"] as const;
  const current = SIGN_CATALOG.find((s) => s.id === open);
  return (
    <div className="stack">
      <h1 className="question">Атлас знаков</h1>
      <p className="fine muted">
        Это официальные ирландские знаки из Traffic Signs Manual (Department of Transport). Файлы взяты из Wikimedia Commons (общественное достояние) и хранятся в приложении, поэтому работают офлайн. Код знака (RUS, W, F, P) указан под рисунком.
      </p>
      {groups.map((group) => (
        <section key={group} className="stack">
          <h2>{group}</h2>
          <div className="sign-grid">
            {SIGN_CATALOG.filter((s) => s.group === group).map((s) => (
              <button className="sign-card" type="button" key={s.id} onClick={() => setOpen(s.id)}>
                <Sign id={s.id} size={96} title={s.title} />
                <b>{s.title}</b>
                <span className="fine muted">{s.code}</span>
              </button>
            ))}
          </div>
        </section>
      ))}
      {current ? (
        <div className="modal-back" onClick={() => setOpen(null)}>
          <div className="modal" role="dialog" aria-modal="true" onClick={(e) => e.stopPropagation()}>
            <div className="sign-stage">
              <Sign id={current.id} size={160} title={current.title} />
            </div>
            <h2>{current.title}</h2>
            <p className="fine muted">{current.code} · {current.official}</p>
            <p>{current.meaning}</p>
            <button className="primary" type="button" onClick={() => setOpen(null)}>
              Закрыть
            </button>
          </div>
        </div>
      ) : null}
    </div>
  );
}

export function Glossary() {
  return (
    <div className="stack">
      <h1 className="question">Слова экзамена</h1>
      <p className="fine muted">Настоящий тест идёт на английском или ирландском. Русский здесь — опора, термин в скобках нужно узнавать.</p>
      {GLOSSARY.map((item) => (
        <article className="card" key={item.en}>
          <div className="tag">{item.en}</div>
          <h2>{item.ru}</h2>
          <p className="fine">{item.note}</p>
        </article>
      ))}
    </div>
  );
}

export function More({
  theme,
  onTheme,
  onExport,
  onImport,
  storageOk,
  questionCount,
  verbalCount,
  onReset,
}: {
  theme: Progress["settings"]["theme"];
  onTheme: (theme: Progress["settings"]["theme"]) => void;
  onExport: () => void;
  onImport: (file: File) => void;
  storageOk: boolean;
  questionCount: number;
  verbalCount: number;
  onReset: () => void;
}) {
  const [installNote, setInstallNote] = useState("");
  return (
    <div className="stack">
      <h1 className="question">Ещё</h1>
      <section className="card">
        <h2>Тема</h2>
        <div className="seg">
          {(["light", "dark", "system"] as const).map((value) => (
            <button key={value} type="button" aria-pressed={theme === value} onClick={() => onTheme(value)}>
              {value === "light" ? "Светлая" : value === "dark" ? "Тёмная" : "Как в системе"}
            </button>
          ))}
        </div>
      </section>
      <section className="card">
        <h2>Копия прогресса</h2>
        <p className="fine">
          Ответы, закладки, серия и незаконченный экзамен хранятся в этом браузере. Перед очисткой Safari сохраните файл. {storageOk ? "Запись сейчас доступна." : "Браузер не даёт записать localStorage — экспорт всё равно скачает то, что есть в памяти."}
        </p>
        <div className="row">
          <button className="primary" type="button" onClick={onExport}>
            Скачать JSON
          </button>
          <label className="ghost" style={{ display: "inline-flex", alignItems: "center" }}>
            Загрузить JSON
            <input
              className="sr-only"
              type="file"
              accept="application/json,.json"
              onChange={(e) => {
                const file = e.target.files?.[0];
                if (file) onImport(file);
                e.target.value = "";
              }}
            />
          </label>
        </div>
      </section>
      <section className="card">
        <h2>На экран «Домой»</h2>
        <p className="fine">
          На iPhone: Поделиться → На экран «Домой». На Mac в Safari или Chrome можно установить приложение из меню браузера. После первой загрузки вопросы открываются без сети.
        </p>
        <button
          className="ghost"
          type="button"
          onClick={() => setInstallNote("Если кнопки установки нет, добавьте страницу через меню «Поделиться» на iPhone или значок установки в Chrome.")}
        >
          Как установить
        </button>
        {installNote ? <p className="fine">{installNote}</p> : null}
      </section>
      <section className="card">
        <h2>О приложении</h2>
        <p className="fine">В банке {questionCount} вопросов и {verbalCount} устных карточек. Тексты написаны заново по открытым источникам, без банка DTT.</p>
        <ul className="fine">
          {SOURCES.map((s) => (
            <li key={s.name}>
              <b>{s.name}.</b> {s.detail}
            </li>
          ))}
        </ul>
        <p className="disclaimer">
          Дорога A не связана с RSA, NDLS, Prometric и приложением DTT Car/Bike. Материалы дополняют официальную подготовку и не заменяют Rules of the Road. Закон и знаки на дороге важнее любого тренажёра: если предел на столбе другой, верным будет столб.
        </p>
      </section>
      <button className="ghost" type="button" onClick={onReset}>
        Стереть прогресс на устройстве
      </button>
    </div>
  );
}
