import { CATEGORIES, categoryStats, readiness, readinessLabel, totals, type Progress, type Question } from "../lib/engine";

export function Stats({ progress, questions }: { progress: Progress; questions: Question[] }) {
  const t = totals(progress);
  const attempts = t.correct + t.wrong;
  const acc = attempts ? Math.round((t.correct / attempts) * 100) : 0;
  const cats = categoryStats(questions, progress);
  const score = readiness(progress, questions);
  const recent = progress.history.slice(-12);
  const points = recent.map((h) => Math.round((h.correct / Math.max(1, h.total)) * 100));
  const w = 320;
  const h = 140;
  const coords = points.map((p, i) => {
    const x = points.length === 1 ? w / 2 : (i / (points.length - 1)) * (w - 16) + 8;
    const y = h - 16 - (p / 100) * (h - 28);
    return { x, y, p };
  });
  return (
    <div className="stack">
      <section className="card">
        <div className="tag">Готовность {score}</div>
        <h1 className="question" style={{ marginTop: 8 }}>{readinessLabel(score)}</h1>
        <p className="muted fine">
          Считается по охвату банка, точности и последним пробным экзаменам. Слабый раздел немного снижает оценку. Это не официальный результат RSA.
        </p>
        <div className="metrics" style={{ color: "inherit" }}>
          <div className="metric" style={{ background: "var(--accent-soft)" }}>
            <b>{t.seen}</b>
            <span>уникальных</span>
          </div>
          <div className="metric" style={{ background: "var(--ok-soft)" }}>
            <b>{t.correct}</b>
            <span>верных ответов</span>
          </div>
          <div className="metric" style={{ background: "var(--danger-soft)" }}>
            <b>{t.wrong}</b>
            <span>ошибок</span>
          </div>
        </div>
        <p className="fine">Общая точность {acc}%. Серия: {progress.streak.count} дн. Устных оценок: {Object.keys(progress.verbal).length}.</p>
      </section>
      <section className="card">
        <h2>Точность попыток</h2>
        {points.length === 0 ? (
          <p className="muted">График появится после первого законченного теста.</p>
        ) : (
          <svg className="chart" viewBox={`0 0 ${w} ${h}`} role="img" aria-label="Точность последних попыток">
            <polyline points={coords.map((c) => `${c.x},${c.y}`).join(" ")} />
            {coords.map((c, i) => (
              <circle key={i} cx={c.x} cy={c.y} r="4" />
            ))}
          </svg>
        )}
        <p className="fine muted">Последние {points.length} законченных сессий, слева направо.</p>
      </section>
      <section className="card">
        <h2>Разделы</h2>
        <div className="bars">
          {CATEGORIES.map((c) => {
            const row = cats[c.id];
            const pct = row && row.attempts ? Math.round((row.correct / row.attempts) * 100) : 0;
            return (
              <div key={c.id}>
                <div className="bar-row">
                  <span>{c.label}</span>
                  <span>{row?.attempts ? `${pct}% · ${row.seen} из ${row.total}` : `0 из ${row?.total ?? 0}`}</span>
                </div>
                <div className="track">
                  <span style={{ width: `${pct}%` }} />
                </div>
              </div>
            );
          })}
        </div>
      </section>
    </div>
  );
}
