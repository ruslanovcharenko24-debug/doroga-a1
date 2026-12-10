import { signInfo } from "./catalog";

interface Props {
  id?: string | null;
  size?: number;
  title?: string;
}

const BASE = import.meta.env.BASE_URL;

/**
 * Shows an official Irish road sign (SVG from Wikimedia Commons, stored locally in
 * public/img/signs so it works offline). Composite signs are a sign with a plate under it.
 */
export function Sign({ id, size = 148, title }: Props) {
  const info = signInfo(id);
  if (!info) return null;
  const [main, ...plates] = info.files;
  const mainH = plates.length ? Math.round(size * 0.68) : size;
  const plateH = Math.round(size * 0.3);
  const label = title ?? `${info.official} (${info.code})`;
  return (
    <div className="sign-wrap" role="img" aria-label={label} data-sign={info.code}>
      <img
        src={`${BASE}img/signs/${main}.svg`}
        alt=""
        height={mainH}
        style={{ height: mainH, width: "auto", maxWidth: Math.round(size * 1.7) }}
        draggable={false}
      />
      {plates.map((p) => (
        <img
          key={p}
          src={`${BASE}img/signs/${p}.svg`}
          alt=""
          height={plateH}
          style={{ height: plateH, width: "auto", maxWidth: Math.round(size * 1.1) }}
          draggable={false}
        />
      ))}
    </div>
  );
}
