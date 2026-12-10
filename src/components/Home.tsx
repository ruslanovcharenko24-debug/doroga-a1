import { CATEGORIES, categoryLabel, readiness, readinessLabel, totals, type Progress, type Question, type Session } from "../lib/engine";

export function Ring({ score }: { score: number }) {
  const r = 46;
  const c = 2 * Math.PI * r;
  const dash = (Math.max(0, Math.min(100, score)) / 100) * c;
  return (
    <svg className="ring" viewBox="0 0 108 108" aria-hidden="true">
      <circle cx="54" cy="54" r={r} fill="none" stroke="rgba(255,255,255,0.16)" strokeWidth="8" />
      <circle
        cx="54"
        cy="54"
        r={r}
        fill="none"
        stroke="#f0c36a"
        strokeWidth="8"
        strokeLinecap="round"
        strokeDasharray={`${dash} ${c - dash}`}
        transform="rotate(-90 54 54)"
      />
      <text x="54" y="50" textAnchor="middle" fontSize="26" fontWeight="650">
        {score}
      </text>
      <text x="54" y="68" textAnchor="middle" fontSize="10" fill="#d9d3c4">
        готовность
      </text>
    </svg>
  );
}

export function Home({
  progress,
  questions,
  onStart,
  onResume,
  onReviewLast,
  onOpen,
}: {
  progress: Progress;
  questions: Question[];
  onStart: (mode: Session["mode"], category?: string) => void;
  onResume: () => void;
  onReviewLast: () => void;
  onOpen: (screen: "signs" | "categories" | "instructor" | "stats") => void;
}) {
  const score = readiness(progress, questions);
  const t = totals(progress);
  const attempts = t.correct + t.wrong;
  const acc = attempts ? Math.round((t.correct / attempts) * 100) : 0;
  const active = progress.session && !progress.session.submitted ? progress.session : null;
  const last = progress.session?.submitted ? progress.session : null;
  const weak = CATEGORIES.map((c) => {
    const rows = questions.filter((q) => q.category === c.id);
    const seen = rows.filter((q) => progress.stats[q.id]);
    const correct = seen.reduce((a, q) => a + (progress.stats[q.id]?.correct ?? 0), 0);
    const att = seen.reduce((a, q) => a + (progress.stats[q.id]?.correct ?? 0) + (progress.stats[q.id]?.wrong ?? 0), 0);
    return { ...c, acc: att ? correct / att : null, seen: seen.length, total: rows.length };
  })
    .filter((c) => c.acc !== null && c.acc < 0.75 && c.seen >= 4)
    .sort((a, b) => (a.acc ?? 1) - (b.acc ?? 1))[0];

  return (
    <div className="stack">
      <section className="hero">
        <div>
          <div className="kicker">Категория A · Корк</div>
          <h1>Руслан, к экзамену</h1>
          <p>
            Yamaha Ténéré 700 — около 54 кВт и 689 см³. Это категория A, не A2 (потолок A2 — 35 кВт). Прямой доступ с 24 лет.
          </p>
          <div className="metrics">
            <div className="metric">
              <b>{progress.streak.count}</b>
              <span>дней подряд</span>
            </div>
            <div className="metric">
              <b>{t.seen}</b>
              <span>вопросов из {questions.length}</span>
            </div>
            <div className="metric">
              <b>{acc}%</b>
              <span>точность</span>
            </div>
          </div>
        </div>
        <Ring score={score} />
      </section>
      <p className="fine muted" style={{ margin: 0 }}>
        {readinessLabel(score)}. Настоящий Driver Theory Test категории A: 40 вопросов, 45 минут, сдать нужно 35. Ответ виден сразу после нажатия во всех режимах. В пробном экзамене можно выключить «Мгновенную проверку» — тогда всё как на настоящем тесте, с разбором в конце.
      </p>
      {active ? (
        <div className="card">
          <h2>Есть незавершённый тест</h2>
          <p className="muted fine">
            {active.mode === "exam" ? "Экзамен" : "Тренировка"} · вопрос {active.index + 1} из {active.items.length}. Ответы лежат на этом телефоне.
          </p>
          <button className="primary" type="button" onClick={onResume}>
            Продолжить
          </button>
        </div>
      ) : null}
      {last ? (
        <div className="card">
          <h2>Последний результат ещё открыт</h2>
          <button className="ghost" type="button" onClick={onReviewLast}>
            Разобрать ответы
          </button>
        </div>
      ) : null}
      <div className="modes">
        <button className="mode wide" type="button" onClick={() => onStart("exam")}>
          <em>Экзамен</em>
          <strong>40 вопросов · 45 минут</strong>
          <span>Проходной балл 35 из 40. Можно пропускать и вернуться.</span>
        </button>
        <button className="mode" type="button" onClick={() => onStart("smart")}>
          <strong>Умный режим</strong>
          <span>Сначала ошибки и то, что пора повторить.</span>
        </button>
        <button className="mode" type="button" onClick={() => onStart("quick")}>
          <strong>Быстрый · 10</strong>
          <span>Короткая смесь по всем темам.</span>
        </button>
        <button className="mode" type="button" onClick={() => onOpen("categories")}>
          <strong>По разделам</strong>
          <span>Знаки, скорость, мотоцикл, баллы.</span>
        </button>
        <button className="mode" type="button" onClick={() => onStart("mistakes")}>
          <strong>Ошибки</strong>
          <span>Только то, что уже ответили неверно.</span>
        </button>
        <button className="mode" type="button" onClick={() => onStart("bookmarks")}>
          <strong>Закладки</strong>
          <span>{progress.bookmarks.length} сохранено.</span>
        </button>
        <button className="mode" type="button" onClick={() => onOpen("instructor")}>
          <strong>Инструктор Лиам</strong>
          <span>Устные вопросы, знаки и проверки байка. Голос или текст.</span>
        </button>
      </div>
      {weak ? (
        <div className="card">
          <div className="tag">Слабое место</div>
          <h2 style={{ marginTop: 6 }}>{categoryLabel(weak.id)}</h2>
          <p className="fine muted">Точность около {Math.round((weak.acc ?? 0) * 100)}%. Имеет смысл пройти раздел ещё раз.</p>
          <button className="ghost" type="button" onClick={() => onStart("category", weak.id)}>
            20 вопросов раздела
          </button>
        </div>
      ) : null}
      <article className="card">
        <h2>Ваш маршрут к категории A</h2>
        <p className="fine">
          Теория (сертификат действует 2 года) → learner permit → IBT. Для первой категории A или A2 это 18 часов, модули 1, 3 и 5. Самостоятельно на дорогу — только после сертификата IBT. Практический тест обычно не раньше чем через 6 месяцев с даты первого разрешения. На тест возьмите ear piece, VRC и жёлтый жилет с L.
        </p>
        <p className="fine muted">
          Украинские права сами по себе полные ирландские не заменяют. Если NDLS не обменивает категорию напрямую, путь — ирландские экзамены. Точные документы смотрите на ndls.ie.
        </p>
        <button className="text-btn" type="button" onClick={() => onOpen("signs")}>
          Атлас знаков
        </button>
      </article>
      <p className="disclaimer">
        Дорога A дополняет официальные материалы RSA и не заменяет Rules of the Road, запись на theorytest.ie и консультацию NDLS. Это не приложение RSA и не копия DTT. Изображения знаков — официальные ирландские знаки из Wikimedia Commons (общественное достояние), источники в img/signs/CREDITS.md.
      </p>
    </div>
  );
}
