import type { ArtKind } from "@/lib/catalog";

const INK = "#17334f";
const POPPY = "#ee573f";
const GOLD = "#f1c95e";
const PAPER = "#fbf8f2";

/** Sample client mark used on every mockup ("Harbor & Pine Coffee"). */
function Mark({ x, y, s = 1, color = INK, word = true }: { x: number; y: number; s?: number; color?: string; word?: boolean }) {
  return (
    <g transform={`translate(${x} ${y}) scale(${s})`}>
      <circle cx="0" cy="0" r="14" fill="none" stroke={color} strokeWidth="2.2" />
      <path d="M0 -8 L7 5 H-7 Z" fill={color} />
      <rect x="-1.2" y="5" width="2.4" height="4" fill={color} />
      {word && (
        <text x="22" y="5" fontFamily="var(--font-display), sans-serif" fontWeight="700" fontSize="13" letterSpacing="1.5" fill={color}>
          HARBOR &amp; PINE
        </text>
      )}
    </g>
  );
}

const Shadow = ({ cx = 200, cy = 262, rx = 120 }: { cx?: number; cy?: number; rx?: number }) => (
  <ellipse cx={cx} cy={cy} rx={rx} ry="9" fill="#17334f" opacity="0.1" />
);

function Apparel({ kind, color }: { kind: ArtKind; color: string }) {
  const dark = isDark(color);
  const ink = dark ? PAPER : INK;
  const stroke = dark ? "rgba(255,255,255,.14)" : "rgba(23,51,79,.16)";
  if (kind === "beanie")
    return (
      <g>
        <Shadow rx={90} />
        <path d="M120 190 C120 95 280 95 280 190 Z" fill={color} stroke={stroke} />
        <path d="M150 120 C170 105 230 105 250 120" stroke={stroke} fill="none" strokeWidth="2" />
        <rect x="112" y="186" width="176" height="56" rx="10" fill={color} stroke={stroke} />
        {[0, 1, 2, 3, 4, 5, 6, 7, 8, 9, 10].map((i) => (
          <line key={i} x1={124 + i * 15.5} y1="192" x2={124 + i * 15.5} y2="236" stroke={stroke} />
        ))}
        <rect x="166" y="198" width="68" height="32" rx="4" fill={color} />
        <Mark x={186} y={214} s={0.72} color={ink} word={false} />
        <text x="206" y="218" fontSize="9" fontWeight="700" letterSpacing="1" fill={ink} fontFamily="var(--font-display), sans-serif">H&amp;P</text>
      </g>
    );
  if (kind === "cap")
    return (
      <g>
        <Shadow rx={110} />
        <path d="M118 190 C118 110 282 110 282 190 Z" fill={color} stroke={stroke} />
        <path d="M200 112 V190" stroke={stroke} />
        <path d="M150 128 C165 150 168 175 166 190" stroke={stroke} fill="none" />
        <path d="M250 128 C235 150 232 175 234 190" stroke={stroke} fill="none" />
        <path d="M110 190 C150 214 250 214 300 190 C320 200 330 214 316 224 C260 240 150 238 104 214 C98 204 100 196 110 190Z" fill={shade(color, -0.12)} stroke={stroke} />
        <circle cx="200" cy="112" r="5" fill={shade(color, -0.1)} />
        <Mark x={200} y={162} s={0.95} color={ink} word={false} />
      </g>
    );
  const body =
    kind === "hoodie"
      ? "M150 70 C170 50 230 50 250 70 L300 92 L330 170 L298 182 L286 150 L286 252 L114 252 L114 150 L102 182 L70 170 L100 92 Z"
      : "M160 64 C180 80 220 80 240 64 L300 88 L330 150 L296 166 L284 138 L284 252 L116 252 L116 138 L104 166 L70 150 L100 88 Z";
  return (
    <g>
      <Shadow rx={110} />
      <path d={body} fill={color} stroke={stroke} strokeWidth="1.5" strokeLinejoin="round" />
      {kind === "hoodie" && (
        <>
          <path d="M160 70 C170 110 230 110 240 70" fill={shade(color, -0.1)} stroke={stroke} />
          <line x1="190" y1="100" x2="188" y2="138" stroke={stroke} strokeWidth="2" />
          <line x1="210" y1="100" x2="212" y2="138" stroke={stroke} strokeWidth="2" />
          <path d="M150 196 H250 L238 236 H162 Z" fill={shade(color, -0.06)} stroke={stroke} />
          <Mark x={170} y={160} s={1.05} color={ink} />
        </>
      )}
      {kind === "tee" && (
        <>
          <path d="M160 64 C180 86 220 86 240 64" fill="none" stroke={stroke} strokeWidth="3" />
          <Mark x={162} y={140} s={1.1} color={ink} />
          <text x="200" y="186" textAnchor="middle" fontSize="10" letterSpacing="3" fill={ink} opacity=".8" fontFamily="var(--font-mono), monospace">EST. 2014 · NJ</text>
        </>
      )}
      {kind === "polo" && (
        <>
          <path d="M172 64 L200 96 L228 64" fill={shade(color, -0.08)} stroke={stroke} />
          <line x1="200" y1="96" x2="200" y2="140" stroke={stroke} strokeWidth="1.5" />
          <circle cx="200" cy="112" r="2.5" fill={stroke} />
          <circle cx="200" cy="128" r="2.5" fill={stroke} />
          <Mark x={238} y={120} s={0.6} color={ink} word={false} />
        </>
      )}
    </g>
  );
}

export function ProductArt({
  kind,
  tone = "#e9ddca",
  color,
  className,
  label,
}: {
  kind: ArtKind;
  tone?: string;
  color?: string;
  className?: string;
  label?: string;
}) {
  return (
    <svg viewBox="0 0 400 300" className={className} role="img" aria-label={label ?? kind} style={{ background: tone }}>
      <defs>
        <pattern id="grain" width="6" height="6" patternUnits="userSpaceOnUse">
          <circle cx="1" cy="1" r=".6" fill="#17334f" opacity=".05" />
        </pattern>
      </defs>
      <rect width="400" height="300" fill="url(#grain)" />
      {render(kind, color)}
    </svg>
  );
}

function render(kind: ArtKind, color?: string) {
  switch (kind) {
    case "tee":
    case "hoodie":
    case "polo":
    case "beanie":
    case "cap":
      return <Apparel kind={kind} color={color ?? (kind === "tee" ? "#1d2f4a" : kind === "polo" ? "#f8f6f1" : "#1f2124")} />;
    case "card":
      return (
        <g>
          <Shadow rx={130} />
          <g transform="rotate(-8 170 160)">
            <rect x="80" y="100" width="210" height="120" rx="3" fill={INK} />
            <Mark x={112} y={160} s={1} color={PAPER} />
          </g>
          <g transform="rotate(5 230 170)">
            <rect x="130" y="118" width="210" height="120" rx="3" fill={PAPER} stroke="rgba(23,51,79,.12)" />
            <text x="152" y="160" fontSize="15" fontWeight="700" fill={INK} fontFamily="var(--font-display), sans-serif">Dana Whitfield</text>
            <text x="152" y="176" fontSize="9" letterSpacing="1.5" fill={POPPY} fontFamily="var(--font-mono), monospace">OWNER &amp; ROASTER</text>
            <rect x="152" y="196" width="110" height="3" fill={INK} opacity=".25" />
            <rect x="152" y="206" width="84" height="3" fill={INK} opacity=".25" />
            <rect x="152" y="216" width="96" height="3" fill={INK} opacity=".25" />
            <Mark x={316} y={142} s={0.6} color={INK} word={false} />
          </g>
        </g>
      );
    case "letterhead":
      return (
        <g>
          <Shadow rx={100} />
          <rect x="140" y="34" width="150" height="218" fill="#fff" stroke="rgba(23,51,79,.1)" transform="rotate(4 215 143)" />
          <g>
            <rect x="110" y="30" width="160" height="222" fill={PAPER} stroke="rgba(23,51,79,.14)" />
            <Mark x={130} y={56} s={0.62} />
            <rect x="110" y="76" width="160" height="2" fill={POPPY} />
            {[96, 106, 116, 126, 136, 146, 156, 172, 182, 192].map((y, i) => (
              <rect key={y} x="128" y={y} width={i % 4 === 3 ? 70 : 124} height="3" fill={INK} opacity=".18" />
            ))}
            <text x="128" y="240" fontSize="7" letterSpacing="1" fill={INK} opacity=".6" fontFamily="var(--font-mono), monospace">214 MARKET ST · SADDLE BROOK NJ</text>
          </g>
        </g>
      );
    case "envelope":
      return (
        <g>
          <Shadow rx={140} />
          <rect x="60" y="102" width="280" height="122" fill={PAPER} stroke="rgba(23,51,79,.14)" transform="rotate(-4 200 163)" />
          <g transform="rotate(-4 200 163)">
            <Mark x={82} y={128} s={0.62} />
            <rect x="82" y="146" width="90" height="3" fill={INK} opacity=".2" />
            <rect x="82" y="154" width="70" height="3" fill={INK} opacity=".2" />
            <rect x="182" y="176" width="110" height="3" fill={INK} opacity=".3" />
            <rect x="182" y="185" width="90" height="3" fill={INK} opacity=".3" />
            <rect x="182" y="194" width="100" height="3" fill={INK} opacity=".3" />
            <rect x="300" y="114" width="26" height="30" fill="none" stroke={POPPY} strokeDasharray="3 2" />
          </g>
        </g>
      );
    case "flyer":
      return (
        <g>
          <Shadow rx={120} />
          <g transform="rotate(-6 180 150)">
            <rect x="96" y="40" width="150" height="196" fill={PAPER} stroke="rgba(23,51,79,.12)" />
          </g>
          <g transform="rotate(3 220 150)">
            <rect x="150" y="36" width="156" height="206" fill={INK} />
            <rect x="150" y="36" width="156" height="96" fill={POPPY} />
            <circle cx="268" cy="84" r="28" fill={GOLD} />
            <text x="164" y="156" fontSize="20" fontWeight="800" fill={PAPER} fontFamily="var(--font-display), sans-serif">Winter</text>
            <text x="164" y="178" fontSize="20" fontWeight="800" fill={PAPER} fontFamily="var(--font-display), sans-serif">Roast Night</text>
            <text x="164" y="198" fontSize="8" letterSpacing="1.5" fill={GOLD} fontFamily="var(--font-mono), monospace">FRI · DEC 12 · 6PM</text>
            <Mark x={176} y={222} s={0.55} color={PAPER} />
          </g>
        </g>
      );
    case "brochure":
      return (
        <g>
          <Shadow rx={140} />
          <path d="M84 70 L164 58 L164 238 L84 246 Z" fill={PAPER} stroke="rgba(23,51,79,.14)" />
          <path d="M164 58 L240 70 L240 246 L164 238 Z" fill="#f1e8d8" stroke="rgba(23,51,79,.14)" />
          <path d="M240 70 L318 58 L318 238 L240 246 Z" fill={INK} />
          <Mark x={256} y={100} s={0.55} color={PAPER} />
          <rect x="256" y="128" width="46" height="40" fill={POPPY} />
          <rect x="256" y="178" width="50" height="3" fill={PAPER} opacity=".5" />
          <rect x="256" y="187" width="40" height="3" fill={PAPER} opacity=".5" />
          {[92, 102, 112, 122, 140, 150, 160].map((y) => (
            <rect key={y} x="98" y={y} width="52" height="3" fill={INK} opacity=".2" />
          ))}
          <rect x="178" y="92" width="48" height="56" fill={GOLD} opacity=".7" />
          {[160, 170, 180].map((y) => (
            <rect key={y} x="178" y={y} width="48" height="3" fill={INK} opacity=".2" />
          ))}
        </g>
      );
    case "banner":
      return (
        <g>
          <line x1="40" y1="92" x2="360" y2="92" stroke={INK} strokeWidth="2" opacity=".3" />
          <rect x="54" y="98" width="292" height="122" fill={INK} />
          {[64, 140, 200, 260, 336].map((x) => (
            <circle key={x} cx={x} cy="106" r="3.5" fill="none" stroke={GOLD} strokeWidth="1.5" />
          ))}
          <text x="78" y="150" fontSize="26" fontWeight="800" fill={PAPER} fontFamily="var(--font-display), sans-serif">Grand Opening</text>
          <text x="78" y="176" fontSize="12" letterSpacing="2" fill={GOLD} fontFamily="var(--font-mono), monospace">SAT · 8AM · FREE DRIP</text>
          <rect x="78" y="190" width="120" height="3" fill={POPPY} />
          <Mark x={286} y={160} s={1.1} color={PAPER} word={false} />
          <line x1="54" y1="92" x2="54" y2="98" stroke={INK} />
        </g>
      );
    case "standee":
      return (
        <g>
          <Shadow rx={90} cy={268} />
          <rect x="146" y="252" width="108" height="12" rx="3" fill="#8c96a1" />
          <rect x="150" y="26" width="100" height="228" fill={PAPER} stroke="rgba(23,51,79,.16)" />
          <rect x="150" y="26" width="100" height="84" fill={INK} />
          <Mark x={170} y={68} s={0.48} color={PAPER} />
          <text x="162" y="138" fontSize="15" fontWeight="800" fill={INK} fontFamily="var(--font-display), sans-serif">Small-batch</text>
          <text x="162" y="156" fontSize="15" fontWeight="800" fill={INK} fontFamily="var(--font-display), sans-serif">coffee,</text>
          <text x="162" y="174" fontSize="15" fontWeight="800" fill={POPPY} fontFamily="var(--font-display), sans-serif">roasted here.</text>
          <rect x="162" y="196" width="70" height="3" fill={INK} opacity=".25" />
          <rect x="162" y="205" width="56" height="3" fill={INK} opacity=".25" />
          <rect x="162" y="226" width="76" height="16" fill={GOLD} />
        </g>
      );
    case "yardsign":
      return (
        <g>
          <line x1="168" y1="200" x2="168" y2="262" stroke="#6b7680" strokeWidth="3" />
          <line x1="232" y1="200" x2="232" y2="262" stroke="#6b7680" strokeWidth="3" />
          <rect x="72" y="262" width="256" height="6" fill="#17334f" opacity=".12" />
          <rect x="104" y="72" width="192" height="142" fill={POPPY} />
          <text x="120" y="118" fontSize="22" fontWeight="800" fill={PAPER} fontFamily="var(--font-display), sans-serif">Now hiring</text>
          <text x="120" y="142" fontSize="12" fill={PAPER} fontFamily="var(--font-display), sans-serif">Baristas · Full &amp; part time</text>
          <rect x="120" y="160" width="160" height="38" fill={PAPER} />
          <Mark x={140} y={179} s={0.62} />
        </g>
      );
    case "rigid":
      return (
        <g>
          <Shadow rx={100} />
          <rect x="128" y="30" width="144" height="216" fill={PAPER} stroke="rgba(23,51,79,.2)" strokeWidth="3" />
          <Mark x={150} y={62} s={0.6} />
          <text x="150" y="104" fontSize="16" fontWeight="800" fill={INK} fontFamily="var(--font-display), sans-serif">Menu</text>
          {[124, 144, 164, 184, 204].map((y, i) => (
            <g key={y}>
              <rect x="150" y={y} width={60 + (i % 2) * 12} height="4" fill={INK} opacity=".3" />
              <rect x="236" y={y} width="16" height="4" fill={POPPY} />
            </g>
          ))}
        </g>
      );
    case "tablecover":
      return (
        <g>
          <Shadow rx={150} cy={258} />
          <path d="M70 112 L330 112 L344 128 L56 128 Z" fill={shade(INK, 0.15)} />
          <rect x="56" y="128" width="288" height="128" fill={INK} />
          <Mark x={150} y={186} s={1.2} color={PAPER} />
          <rect x="56" y="244" width="288" height="12" fill={POPPY} />
        </g>
      );
    case "tumbler":
      return (
        <g>
          <Shadow rx={70} />
          <rect x="146" y="48" width="108" height="20" rx="6" fill="#2c3238" />
          <path d="M150 68 H250 L238 256 H162 Z" fill="#c9cdd1" />
          <path d="M160 68 H178 L172 256 H166 Z" fill="#fff" opacity=".35" />
          <Mark x={186} y={150} s={0.75} color={INK} word={false} />
          <text x="200" y="186" textAnchor="middle" fontSize="9" fontWeight="700" letterSpacing="1.5" fill={INK} fontFamily="var(--font-display), sans-serif">HARBOR &amp; PINE</text>
        </g>
      );
    case "mug":
      return (
        <g>
          <Shadow rx={100} />
          <path d="M254 120 C300 120 300 200 254 200" fill="none" stroke={PAPER} strokeWidth="16" />
          <path d="M254 120 C300 120 300 200 254 200" fill="none" stroke="rgba(23,51,79,.12)" strokeWidth="1" />
          <rect x="130" y="90" width="132" height="160" rx="10" fill={PAPER} stroke="rgba(23,51,79,.14)" />
          <ellipse cx="196" cy="92" rx="66" ry="8" fill="#e8dfcf" />
          <Mark x={196} y={160} s={1.2} color={INK} word={false} />
          <text x="196" y="200" textAnchor="middle" fontSize="10" fontWeight="700" letterSpacing="1.5" fill={INK} fontFamily="var(--font-display), sans-serif">HARBOR &amp; PINE</text>
        </g>
      );
    case "tote":
      return (
        <g>
          <Shadow rx={100} />
          <path d="M160 110 C160 40 240 40 240 110" fill="none" stroke="#d8ccb4" strokeWidth="10" />
          <rect x="112" y="100" width="176" height="156" fill="#ece3d1" stroke="rgba(23,51,79,.1)" />
          <Mark x={200} y={162} s={1.4} color={INK} word={false} />
          <text x="200" y="208" textAnchor="middle" fontSize="12" fontWeight="700" letterSpacing="2" fill={INK} fontFamily="var(--font-display), sans-serif">HARBOR &amp; PINE</text>
          <text x="200" y="224" textAnchor="middle" fontSize="8" letterSpacing="2" fill={POPPY} fontFamily="var(--font-mono), monospace">COFFEE ROASTERS</text>
        </g>
      );
    case "pen":
      return (
        <g>
          <Shadow rx={140} />
          {[
            { y: 120, c: INK, r: -10 },
            { y: 160, c: POPPY, r: -10 },
            { y: 200, c: PAPER, r: -10 },
          ].map((p, i) => (
            <g key={i} transform={`rotate(${p.r} 200 ${p.y})`}>
              <rect x="70" y={p.y - 9} width="230" height="18" rx="9" fill={p.c} stroke="rgba(23,51,79,.18)" />
              <path d={`M300 ${p.y - 9} L330 ${p.y} L300 ${p.y + 9} Z`} fill="#b9bec4" />
              <rect x="86" y={p.y - 13} width="44" height="6" rx="2" fill="#b9bec4" />
              <text x="150" y={p.y + 4} fontSize="9" fontWeight="700" letterSpacing="1.5" fill={p.c === PAPER ? INK : PAPER} fontFamily="var(--font-display), sans-serif">
                HARBOR &amp; PINE
              </text>
            </g>
          ))}
        </g>
      );
    case "notebook":
      return (
        <g>
          <Shadow rx={100} />
          <rect x="134" y="40" width="150" height="212" rx="6" fill={shade(INK, -0.1)} transform="rotate(3 209 146)" />
          <rect x="126" y="38" width="150" height="212" rx="6" fill={INK} />
          <rect x="250" y="38" width="6" height="226" fill={POPPY} />
          <Mark x={201} y={130} s={1.3} color={shade(INK, 0.28)} word={false} />
          <text x="201" y="170" textAnchor="middle" fontSize="10" fontWeight="700" letterSpacing="2" fill={shade(INK, 0.28)} fontFamily="var(--font-display), sans-serif">HARBOR &amp; PINE</text>
        </g>
      );
    case "lanyard":
      return (
        <g>
          <path d="M150 20 C150 140 180 170 200 182 C220 170 250 140 250 20" fill="none" stroke={INK} strokeWidth="16" />
          <text fontSize="8" fontWeight="700" letterSpacing="2" fill={GOLD} fontFamily="var(--font-display), sans-serif">
            <textPath href="#lan">HARBOR &amp; PINE · HARBOR &amp; PINE · HARBOR</textPath>
          </text>
          <path id="lan" d="M154 24 C154 136 182 164 200 176" fill="none" />
          <rect x="194" y="180" width="12" height="16" fill="#b9bec4" />
          <rect x="150" y="196" width="100" height="72" rx="6" fill={PAPER} stroke="rgba(23,51,79,.16)" />
          <rect x="150" y="196" width="100" height="18" rx="6" fill={POPPY} />
          <text x="162" y="240" fontSize="12" fontWeight="800" fill={INK} fontFamily="var(--font-display), sans-serif">VISITOR</text>
          <rect x="162" y="248" width="60" height="3" fill={INK} opacity=".25" />
        </g>
      );
  }
}

function isDark(hex: string) {
  const n = parseInt(hex.slice(1), 16);
  const r = (n >> 16) & 255, g = (n >> 8) & 255, b = n & 255;
  return 0.299 * r + 0.587 * g + 0.114 * b < 140;
}

function shade(hex: string, amt: number) {
  const n = parseInt(hex.slice(1), 16);
  const f = (c: number) => Math.max(0, Math.min(255, Math.round(c + (amt > 0 ? (255 - c) * amt : c * amt))));
  const r = f((n >> 16) & 255), g = f((n >> 8) & 255), b = f(n & 255);
  return `#${((r << 16) | (g << 8) | b).toString(16).padStart(6, "0")}`;
}
