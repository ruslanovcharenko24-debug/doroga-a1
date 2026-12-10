import type { ReactNode } from "react";

interface Props {
  id?: string | null;
  size?: number;
  title?: string;
}

export function Sign({ id, size = 148, title }: Props) {
  if (!id) return null;
  const graphic = renderSign(id, size);
  if (!graphic) return null;
  return (
    <div className="sign-wrap" aria-hidden={title ? undefined : true}>
      {graphic}
      {title ? <span className="sr-only">{title}</span> : null}
    </div>
  );
}

function renderSign(id: string, size: number) {
  if (id.startsWith("speed-")) {
    const n = id.slice(6);
    return (
      <svg width={size} height={size} viewBox="0 0 100 100" role="img">
        <circle cx="50" cy="50" r="46" fill="#fff" stroke="#d12026" strokeWidth="8" />
        <text x="50" y="58" textAnchor="middle" fontFamily="system-ui, sans-serif" fontSize={n.length > 2 ? 28 : 34} fontWeight="700" fill="#161616">
          {n}
        </text>
      </svg>
    );
  }
  switch (id) {
    case "stop":
      return (
        <svg width={size} height={size} viewBox="0 0 100 100" role="img">
          <polygon points="30,6 70,6 94,30 94,70 70,94 30,94 6,70 6,30" fill="#d12026" stroke="#fff" strokeWidth="3" />
          <text x="50" y="58" textAnchor="middle" fontFamily="system-ui, sans-serif" fontSize="18" fontWeight="800" fill="#fff" letterSpacing="1">
            STOP
          </text>
        </svg>
      );
    case "yield":
      return (
        <svg width={size} height={size} viewBox="0 0 100 100" role="img">
          <polygon points="50,92 8,14 92,14" fill="#fff" stroke="#d12026" strokeWidth="7" strokeLinejoin="round" />
          <text x="50" y="48" textAnchor="middle" fontFamily="system-ui, sans-serif" fontSize="13" fontWeight="800" fill="#161616">
            YIELD
          </text>
        </svg>
      );
    case "no-entry":
      return (
        <svg width={size} height={size} viewBox="0 0 100 100" role="img">
          <circle cx="50" cy="50" r="46" fill="#d12026" />
          <rect x="18" y="41" width="64" height="18" rx="2" fill="#fff" />
        </svg>
      );
    case "no-left":
      return banArrow(size, "left");
    case "no-right":
      return banArrow(size, "right");
    case "no-overtaking":
      return disc(
        size,
        <>
          <circle cx="38" cy="58" r="10" fill="none" stroke="#161616" strokeWidth="3" />
          <rect x="34" y="40" width="8" height="12" fill="#161616" />
          <circle cx="60" cy="58" r="10" fill="none" stroke="#d12026" strokeWidth="3" />
          <rect x="56" y="40" width="8" height="12" fill="#d12026" />
        </>,
      );
    case "no-parking":
      return (
        <svg width={size} height={size} viewBox="0 0 100 100" role="img">
          <circle cx="50" cy="50" r="46" fill="#fff" stroke="#d12026" strokeWidth="8" />
          <text x="50" y="67" textAnchor="middle" fontFamily="system-ui" fontSize="50" fontWeight="800" fill="#161616">P</text>
          <line x1="22" y1="22" x2="78" y2="78" stroke="#d12026" strokeWidth="8" />
        </svg>
      );
    case "clearway":
      return (
        <svg width={size} height={size} viewBox="0 0 100 100" role="img">
          <circle cx="50" cy="50" r="46" fill="#fff" stroke="#d12026" strokeWidth="8" />
          <line x1="24" y1="24" x2="76" y2="76" stroke="#d12026" strokeWidth="8" />
          <line x1="76" y1="24" x2="24" y2="76" stroke="#d12026" strokeWidth="8" />
        </svg>
      );
    case "rural-speed":
      return (
        <svg width={size} height={size} viewBox="0 0 100 100" role="img">
          <circle cx="50" cy="50" r="46" fill="#fff" stroke="#161616" strokeWidth="4" />
          {[0, 1, 2, 3, 4].map((i) => (
            <line key={i} x1={18 + i * 8} y1={82 - i * 3} x2={42 + i * 8} y2={18 + i * 3} stroke="#161616" strokeWidth="3.2" />
          ))}
        </svg>
      );
    case "keep-left":
      return blueArrow(size, "sw");
    case "keep-right":
      return blueArrow(size, "se");
    case "ahead-only":
      return blueArrow(size, "n");
    case "turn-left":
      return blueArrow(size, "w");
    case "turn-right":
      return blueArrow(size, "e");
    case "roundabout":
      return (
        <svg width={size} height={size} viewBox="0 0 100 100" role="img">
          <circle cx="50" cy="50" r="46" fill="#0b67b3" />
          <circle cx="50" cy="50" r="16" fill="none" stroke="#fff" strokeWidth="5" />
          <polygon points="50,18 58,32 42,32" fill="#fff" />
          <polygon points="82,50 68,42 68,58" fill="#fff" />
          <polygon points="50,82 42,68 58,68" fill="#fff" />
        </svg>
      );
    case "no-pedestrians":
      return disc(size, <Person x={50} y={54} color="#161616" slash />);
    case "no-cycles":
      return disc(size, <Cycle slash />);
    case "one-way":
      return (
        <svg width={size} height={size * 0.62} viewBox="0 0 120 74" role="img">
          <rect x="2" y="2" width="116" height="70" rx="6" fill="#0b67b3" />
          <polygon points="28,37 78,14 78,28 100,28 100,46 78,46 78,60" fill="#fff" />
        </svg>
      );
    case "motorway":
      return plate(size, "#0072ce", "M");
    case "end-motorway":
      return (
        <svg width={size} height={size * 0.72} viewBox="0 0 120 86" role="img">
          <rect x="3" y="3" width="114" height="80" rx="6" fill="#fff" stroke="#161616" strokeWidth="3" />
          <line x1="14" y1="72" x2="106" y2="14" stroke="#d12026" strokeWidth="8" />
          <text x="60" y="52" textAnchor="middle" fontFamily="system-ui" fontSize="28" fontWeight="800" fill="#0072ce">
            M
          </text>
        </svg>
      );
    case "national":
      return plate(size, "#007a33", "N");
    case "parking":
      return (
        <svg width={size} height={size * 0.72} viewBox="0 0 120 86" role="img">
          <rect x="3" y="3" width="114" height="80" rx="6" fill="#0b67b3" />
          <text x="60" y="58" textAnchor="middle" fontFamily="system-ui" fontSize="42" fontWeight="800" fill="#fff">
            P
          </text>
        </svg>
      );
    case "hospital":
      return (
        <svg width={size} height={size * 0.72} viewBox="0 0 120 86" role="img">
          <rect x="3" y="3" width="114" height="80" rx="6" fill="#0b67b3" />
          <text x="60" y="66" textAnchor="middle" fontFamily="system-ui" fontSize="56" fontWeight="800" fill="#fff">H</text>
        </svg>
      );
    case "bus-lane":
      return (
        <svg width={size} height={size * 0.78} viewBox="0 0 120 94" role="img">
          <rect x="3" y="3" width="114" height="88" rx="6" fill="#0b67b3" />
          <rect x="38" y="22" width="44" height="28" rx="4" fill="#fff" />
          <circle cx="48" cy="62" r="6" fill="#fff" />
          <circle cx="72" cy="62" r="6" fill="#fff" />
          <text x="60" y="84" textAnchor="middle" fontFamily="system-ui" fontSize="12" fontWeight="700" fill="#fff">
            BUS
          </text>
        </svg>
      );
    case "w-roundabout":
      return diamond(
        size,
        <>
          <circle cx="50" cy="52" r="12" fill="none" stroke="#161616" strokeWidth="3" />
          <polygon points="50,28 56,40 44,40" fill="#161616" />
          <polygon points="74,52 62,46 62,58" fill="#161616" />
          <polygon points="50,76 44,64 56,64" fill="#161616" />
        </>,
      );
    case "w-bend-l":
      return diamond(size, <path d="M62 30 C62 48 38 48 38 70" fill="none" stroke="#161616" strokeWidth="5" strokeLinecap="round" />);
    case "w-bend-r":
      return diamond(size, <path d="M38 30 C38 48 62 48 62 70" fill="none" stroke="#161616" strokeWidth="5" strokeLinecap="round" />);
    case "w-double":
      return diamond(size, <path d="M34 32 C48 32 48 50 62 50 C48 50 48 68 34 68" fill="none" stroke="#161616" strokeWidth="5" strokeLinecap="round" />);
    case "w-crossroads":
      return diamond(size, <path d="M50 28 V72 M32 50 H68" stroke="#161616" strokeWidth="5" strokeLinecap="round" />);
    case "w-side-l":
      return diamond(size, <path d="M50 28 V72 M50 50 H32" stroke="#161616" strokeWidth="5" strokeLinecap="round" />);
    case "w-side-r":
      return diamond(size, <path d="M50 28 V72 M50 50 H68" stroke="#161616" strokeWidth="5" strokeLinecap="round" />);
    case "w-slippery":
      return diamond(
        size,
        <>
          <path d="M30 62 Q50 40 70 62" fill="none" stroke="#161616" strokeWidth="4" />
          <rect x="40" y="40" width="16" height="10" rx="2" fill="#161616" />
          <circle cx="44" cy="54" r="3" fill="#161616" />
          <circle cx="56" cy="54" r="3" fill="#161616" />
        </>,
      );
    case "w-children":
      return diamond(
        size,
        <>
          <circle cx="40" cy="40" r="5" fill="#161616" />
          <circle cx="58" cy="44" r="6" fill="#161616" />
          <path d="M36 48 l4 16 M44 48 l-2 16 M54 52 l2 16 M64 52 l4 14" stroke="#161616" strokeWidth="3" strokeLinecap="round" />
        </>,
      );
    case "w-pedestrians":
      return diamond(size, <Person x={50} y={56} color="#161616" />);
    case "w-lights":
      return diamond(
        size,
        <>
          <rect x="40" y="30" width="20" height="42" rx="4" fill="#161616" />
          <circle cx="50" cy="40" r="4" fill="#f5c518" />
          <circle cx="50" cy="51" r="4" fill="#f5c518" />
          <circle cx="50" cy="62" r="4" fill="#f5c518" />
        </>,
      );
    case "w-works":
      return diamond(
        size,
        <>
          <circle cx="44" cy="34" r="5" fill="#161616" />
          <path d="M44 40 L40 56 L32 68 M40 56 L48 68 M43 45 L56 52" stroke="#161616" strokeWidth="4" fill="none" strokeLinecap="round" />
          <path d="M56 52 L62 66" stroke="#161616" strokeWidth="3" />
          <path d="M58 68 L72 68 L66 60 Z" fill="#161616" />
        </>,
        "#ff7f00",
      );
    case "w-two-way":
      return diamond(
        size,
        <>
          <polygon points="50,30 58,46 42,46" fill="#161616" />
          <polygon points="50,74 42,58 58,58" fill="#161616" />
        </>,
      );
    case "w-animals":
      return diamond(
        size,
        <>
          <ellipse cx="50" cy="54" rx="16" ry="9" fill="#161616" />
          <circle cx="36" cy="46" r="4" fill="#161616" />
          <path d="M40 50 L34 62 M48 58 L44 68 M56 58 L58 68 M62 52 L70 62" stroke="#161616" strokeWidth="3" />
        </>,
      );
    case "w-steep":
      return diamond(size, <path d="M30 66 L70 36" stroke="#161616" strokeWidth="5" strokeLinecap="round" />);
    case "w-uneven":
      return diamond(size, <path d="M28 60 H42 L50 42 L58 60 H72" fill="none" stroke="#161616" strokeWidth="4" strokeLinejoin="round" />);
    case "w-wind":
      return diamond(
        size,
        <>
          <path d="M30 42 H62" stroke="#161616" strokeWidth="4" strokeLinecap="round" />
          <path d="M34 54 H70" stroke="#161616" strokeWidth="4" strokeLinecap="round" />
          <path d="M30 66 H58" stroke="#161616" strokeWidth="4" strokeLinecap="round" />
        </>,
      );
    case "w-cycles":
      return diamond(size, <Cycle />);
    case "w-narrow":
      return diamond(size, <path d="M34 30 L44 70 M66 30 L56 70" stroke="#161616" strokeWidth="5" strokeLinecap="round" />);
    case "w-hump":
      return diamond(size, <path d="M30 64 Q50 36 70 64" fill="none" stroke="#161616" strokeWidth="5" />);
    case "w-quay":
      return diamond(
        size,
        <>
          <path d="M28 58 H72" stroke="#161616" strokeWidth="4" />
          <rect x="42" y="36" width="16" height="22" fill="#161616" />
        </>,
      );
    case "w-merge":
      return diamond(size, <path d="M34 30 L50 70 L66 30" fill="none" stroke="#161616" strokeWidth="5" strokeLinejoin="round" />);
    default:
      return null;
  }
}

function disc(size: number, children: ReactNode) {
  return (
    <svg width={size} height={size} viewBox="0 0 100 100" role="img">
      <circle cx="50" cy="50" r="46" fill="#fff" stroke="#d12026" strokeWidth="8" />
      {children}
    </svg>
  );
}

function diamond(size: number, children: ReactNode, fill = "#f5c518") {
  return (
    <svg width={size} height={size} viewBox="0 0 100 100" role="img">
      <polygon points="50,5 95,50 50,95 5,50" fill={fill} stroke="#161616" strokeWidth="4" strokeLinejoin="round" />
      {children}
    </svg>
  );
}

function plate(size: number, color: string, letter: string) {
  return (
    <svg width={size} height={size * 0.72} viewBox="0 0 120 86" role="img">
      <rect x="3" y="3" width="114" height="80" rx="6" fill={color} />
      <text x="60" y="58" textAnchor="middle" fontFamily="system-ui" fontSize="40" fontWeight="800" fill="#fff">
        {letter}
      </text>
    </svg>
  );
}

function blueArrow(size: number, dir: "n" | "e" | "w" | "sw" | "se") {
  const points: Record<typeof dir, string> = {
    n: "50,18 68,46 56,46 56,78 44,78 44,46 32,46",
    e: "82,50 54,32 54,42 22,42 22,58 54,58 54,68",
    w: "18,50 46,32 46,42 78,42 78,58 46,58 46,68",
    sw: "28,72 28,48 40,60 62,34 74,46 48,74 60,74",
    se: "72,72 72,48 60,60 38,34 26,46 52,74 40,74",
  };
  return (
    <svg width={size} height={size} viewBox="0 0 100 100" role="img">
      <circle cx="50" cy="50" r="46" fill="#0b67b3" />
      <polygon points={points[dir]} fill="#fff" />
    </svg>
  );
}

function banArrow(size: number, dir: "left" | "right") {
  const d = dir === "left" ? "M70 50 H34 M46 38 L32 50 L46 62" : "M30 50 H66 M54 38 L68 50 L54 62";
  return disc(
    size,
    <>
      <path d={d} fill="none" stroke="#161616" strokeWidth="5" strokeLinecap="round" strokeLinejoin="round" />
      <line x1="24" y1="76" x2="76" y2="24" stroke="#d12026" strokeWidth="7" />
    </>,
  );
}

function Person({ x, y, color, slash }: { x: number; y: number; color: string; slash?: boolean }) {
  return (
    <>
      <circle cx={x} cy={y - 16} r="5" fill={color} />
      <path d={`M${x} ${y - 10} V${y + 8} M${x - 10} ${y} H${x + 10} M${x} ${y + 8} L${x - 8} ${y + 20} M${x} ${y + 8} L${x + 8} ${y + 20}`} stroke={color} strokeWidth="3" strokeLinecap="round" />
      {slash ? <line x1="24" y1="76" x2="76" y2="24" stroke="#d12026" strokeWidth="7" /> : null}
    </>
  );
}

function Cycle({ slash }: { slash?: boolean }) {
  return (
    <>
      <circle cx="36" cy="62" r="9" fill="none" stroke="#161616" strokeWidth="3" />
      <circle cx="66" cy="62" r="9" fill="none" stroke="#161616" strokeWidth="3" />
      <path d="M36 62 L48 46 H60 L66 62 M48 46 L42 62" fill="none" stroke="#161616" strokeWidth="3" />
      {slash ? <line x1="24" y1="76" x2="76" y2="24" stroke="#d12026" strokeWidth="7" /> : null}
    </>
  );
}
