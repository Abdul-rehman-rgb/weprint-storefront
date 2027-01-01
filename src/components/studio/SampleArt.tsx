import clsx from "clsx";
import type { SampleSpec } from "@/types/studio";

/**
 * Draws a test image from a SampleSpec. Used only until the real image API is connected;
 * every image carries a "Sample" mark so nobody mistakes it for real output.
 */
const lum = (hex: string) => {
  const n = parseInt(hex.replace("#", "").padEnd(6, "0").slice(0, 6), 16);
  return 0.2126 * ((n >> 16) & 255) + 0.7152 * ((n >> 8) & 255) + 0.0722 * (n & 255);
};

function rng(seed: number) {
  let s = seed % 2147483647 || 1;
  return () => (s = (s * 48271) % 2147483647) / 2147483647;
}

export function SampleArt({
  spec,
  width,
  height,
  transparent = false,
  className,
  label = true,
  title,
}: {
  spec: SampleSpec;
  width: number;
  height: number;
  transparent?: boolean;
  className?: string;
  label?: boolean;
  title?: string;
}) {
  const r = rng(spec.seed);
  const W = 400;
  const H = Math.round((400 * height) / width);
  const [a, b, c, d] = [spec.palette[0], spec.palette[1] ?? spec.palette[0], spec.palette[2] ?? "#fff", spec.palette[3] ?? spec.palette[0]];
  const id = `g${spec.seed}`;
  const shapes: React.ReactNode[] = [];

  switch (spec.motif) {
    case 0: // circles
      for (let i = 0; i < 7; i++)
        shapes.push(<circle key={i} cx={r() * W} cy={r() * H} r={20 + r() * Math.min(W, H) * 0.35} fill={[a, b, d][i % 3]} opacity={0.55 + r() * 0.4} />);
      break;
    case 1: // waves
      for (let i = 0; i < 6; i++) {
        const y = (H / 6) * i + r() * 20;
        shapes.push(
          <path key={i} d={`M0 ${y} Q ${W * 0.25} ${y - 40 - r() * 30} ${W * 0.5} ${y} T ${W} ${y} V ${H} H 0 Z`} fill={[a, b, d][i % 3]} opacity={0.35 + i * 0.1} />,
        );
      }
      break;
    case 2: // diagonal stripes
      for (let i = -4; i < 12; i++)
        shapes.push(<rect key={i} x={i * 60} y={-H} width={26 + r() * 14} height={H * 3} fill={i % 2 ? a : b} transform={`rotate(32 ${W / 2} ${H / 2})`} opacity={0.85} />);
      break;
    case 3: // grid of tiles
      for (let x = 0; x < 6; x++)
        for (let y = 0; y < Math.ceil((6 * H) / W); y++)
          shapes.push(
            <rect key={`${x}-${y}`} x={x * (W / 6) + 6} y={y * (W / 6) + 6} width={W / 6 - 12} height={W / 6 - 12} rx={r() > 0.5 ? 40 : 6} fill={[a, b, d, c][(x + y + Math.floor(r() * 3)) % 4]} />,
          );
      break;
    case 4: // sun rays
      for (let i = 0; i < 18; i++) {
        const ang = (i / 18) * Math.PI * 2;
        shapes.push(
          <path key={i} d={`M${W / 2} ${H * 0.6} L${W / 2 + Math.cos(ang) * W} ${H * 0.6 + Math.sin(ang) * W} L${W / 2 + Math.cos(ang + 0.17) * W} ${H * 0.6 + Math.sin(ang + 0.17) * W} Z`} fill={i % 2 ? a : b} opacity={0.8} />,
        );
      }
      shapes.push(<circle key="sun" cx={W / 2} cy={H * 0.6} r={Math.min(W, H) * 0.2} fill={d} />);
      break;
    default: // badge / mark
      shapes.push(<circle key="o" cx={W / 2} cy={H / 2} r={Math.min(W, H) * 0.36} fill="none" stroke={a} strokeWidth={Math.min(W, H) * 0.05} />);
      shapes.push(<circle key="i" cx={W / 2} cy={H / 2} r={Math.min(W, H) * 0.26} fill={b} />);
      shapes.push(<path key="t" d={`M${W / 2} ${H / 2 - Math.min(W, H) * 0.17} l${Math.min(W, H) * 0.12} ${Math.min(W, H) * 0.24} h-${Math.min(W, H) * 0.24} z`} fill={c} />);
  }

  const style = spec.style;

  return (
    <svg viewBox={`0 0 ${W} ${H}`} className={clsx("block h-auto w-full", className)} role="img" aria-label={title ?? "Sample image"} preserveAspectRatio="xMidYMid slice">
      <defs>
        <pattern id={`${id}-chk`} width="16" height="16" patternUnits="userSpaceOnUse">
          <rect width="16" height="16" fill="#fff" />
          <rect width="8" height="8" fill="#e7e2d9" />
          <rect x="8" y="8" width="8" height="8" fill="#e7e2d9" />
        </pattern>
        <linearGradient id={`${id}-bg`} x1="0" y1="0" x2="1" y2="1">
          <stop offset="0" stopColor={c} />
          <stop offset="1" stopColor={style === "vintage" ? "#e8dcc2" : style === "elegant" ? d : c} stopOpacity={style === "elegant" ? 0.35 : 1} />
        </linearGradient>
        <clipPath id={`${id}-clip`}>
          <rect width={W} height={H} />
        </clipPath>
        {style === "vintage" && (
          <filter id={`${id}-grain`}>
            <feTurbulence type="fractalNoise" baseFrequency="0.9" numOctaves="2" />
            <feColorMatrix values="0 0 0 0 0.3  0 0 0 0 0.25  0 0 0 0 0.2  0 0 0 0.18 0" />
            <feComposite in2="SourceGraphic" operator="in" />
          </filter>
        )}
      </defs>
      <g clipPath={`url(#${id}-clip)`}>
        <rect width={W} height={H} fill={transparent ? `url(#${id}-chk)` : `url(#${id}-bg)`} />
        <g opacity={style === "minimal" ? 0.55 : 1}>{shapes}</g>
        {style === "vintage" && <rect width={W} height={H} filter={`url(#${id}-grain)`} />}
        {spec.text && (
          <text x={W / 2} y={H / 2 + 10} textAnchor="middle" fontSize={Math.min(W, H) * 0.13} fontWeight={700} fill={[...spec.palette].sort((x, y) => lum(x) - lum(y))[0]} stroke="#fff" strokeWidth={5} paintOrder="stroke" fontFamily="var(--font-bricolage), sans-serif">
            {spec.text.slice(0, 18)}
          </text>
        )}
        {label && (
          <g>
            <rect x={W - 62} y={H - 24} width={56} height={18} rx={4} fill="#102438" opacity={0.75} />
            <text x={W - 34} y={H - 11} textAnchor="middle" fontSize={10} fontWeight={700} fill="#fff" fontFamily="var(--font-space-grotesk), monospace" letterSpacing="1">
              SAMPLE
            </text>
          </g>
        )}
      </g>
    </svg>
  );
}
