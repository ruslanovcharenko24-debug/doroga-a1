import { freshProgress, isProgress, type Progress } from "./engine";

const KEY = "doroga-a-progress-v1";

export function loadProgress(): Progress {
  try {
    const raw = localStorage.getItem(KEY);
    if (!raw) return freshProgress();
    const parsed = JSON.parse(raw) as unknown;
    if (!isProgress(parsed)) return freshProgress();
    return {
      ...freshProgress(),
      ...parsed,
      settings: { ...freshProgress().settings, ...parsed.settings },
      streak: parsed.streak ?? { count: 0, lastDay: "" },
      verbal: parsed.verbal ?? {},
      session: parsed.session ?? null,
    };
  } catch {
    return freshProgress();
  }
}

export function saveProgress(progress: Progress): { ok: boolean } {
  try {
    const copy = { ...progress, history: progress.history.slice(-200) };
    localStorage.setItem(KEY, JSON.stringify(copy));
    return { ok: true };
  } catch {
    return { ok: false };
  }
}

export function exportName(now = new Date()): string {
  const y = now.getFullYear();
  const m = String(now.getMonth() + 1).padStart(2, "0");
  const d = String(now.getDate()).padStart(2, "0");
  return `doroga-a-progress-${y}-${m}-${d}.json`;
}

export function downloadProgress(progress: Progress): void {
  const blob = new Blob(
    [JSON.stringify({ ...progress, exportedAt: new Date().toISOString() }, null, 2)],
    { type: "application/json" },
  );
  const url = URL.createObjectURL(blob);
  const a = document.createElement("a");
  a.href = url;
  a.download = exportName();
  a.click();
  URL.revokeObjectURL(url);
}
