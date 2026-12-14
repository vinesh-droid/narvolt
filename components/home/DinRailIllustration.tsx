/** Decorative SVG: a row of DIN-rail breakers with amber toggles. */
export function DinRailIllustration({ className }: { className?: string }) {
  const modules = [
    { x: 40, w: 70, label: 'MAIN' },
    { x: 116, w: 34, label: 'C16' },
    { x: 154, w: 34, label: 'C16' },
    { x: 192, w: 34, label: 'C20' },
    { x: 230, w: 34, label: 'C10' },
    { x: 268, w: 52, label: 'RCBO' },
    { x: 324, w: 52, label: 'RCBO' },
    { x: 380, w: 34, label: 'C6' },
    { x: 418, w: 62, label: 'SPD' },
  ];
  return (
    <svg
      viewBox="0 0 520 380"
      className={className}
      role="img"
      aria-label="Illustration of circuit breakers on a DIN rail"
    >
      {/* back plate */}
      <rect x="10" y="20" width="500" height="340" rx="18" fill="#111a2b" stroke="#1f2a3d" />
      {/* busbar comb */}
      <rect x="40" y="66" width="440" height="10" rx="2" fill="#C08A2E" />
      {/* DIN rail */}
      <rect x="24" y="172" width="472" height="22" rx="2" fill="#8a94a6" />
      <rect x="24" y="180" width="472" height="6" fill="#6b7587" />
      {modules.map((m, i) => (
        <g key={i}>
          <rect x={m.x} y="92" width={m.w} height="180" rx="4" fill="#E8ECF2" />
          <rect x={m.x} y="92" width={m.w} height="26" rx="4" fill="#d5dbe5" />
          {/* toggle */}
          <rect x={m.x + m.w / 2 - 7} y="150" width="14" height="30" rx="3" fill="#FFB020" />
          <rect x={m.x + m.w / 2 - 7} y="150" width="14" height="10" rx="3" fill="#e09612" />
          <text
            x={m.x + m.w / 2}
            y="232"
            textAnchor="middle"
            fontFamily="ui-monospace, monospace"
            fontSize="10"
            fontWeight="600"
            fill="#475569"
          >
            {m.label}
          </text>
          {/* terminals */}
          <rect x={m.x + 6} y="252" width={m.w - 12} height="10" rx="2" fill="#b9c1ce" />
          <rect x={m.x + 6} y="98" width={m.w - 12} height="10" rx="2" fill="#b9c1ce" />
        </g>
      ))}
      {/* cable duct */}
      <rect x="24" y="300" width="472" height="34" rx="3" fill="#cfd6e0" />
      {Array.from({ length: 23 }).map((_, i) => (
        <rect key={i} x={34 + i * 20} y="300" width="8" height="12" fill="#b8c1cd" />
      ))}
    </svg>
  );
}
