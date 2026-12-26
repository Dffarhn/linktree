const paths = [
  "M70 -40V120C70 220 230 210 230 320S110 470 110 570S250 720 250 820S150 960 150 1040",
  "M70 120C70 220 30 240 30 350S25 520 25 650S55 790 35 1040",
  "M230 320C230 410 350 390 350 500S330 650 330 740S350 920 350 1040",
  "M110 570C110 660 160 680 160 760S80 860 80 1040",
  "M300 -40V80C300 160 380 170 380 260",
  "M230 320C230 250 300 250 380 260",
];

const nodes = [
  { x: 70, y: 120, kind: "acid" },
  { x: 230, y: 320, kind: "signal" },
  { x: 30, y: 350, kind: "plain" },
  { x: 380, y: 260, kind: "coral" },
  { x: 110, y: 570, kind: "coral" },
  { x: 350, y: 500, kind: "plain" },
  { x: 160, y: 760, kind: "plain" },
  { x: 250, y: 820, kind: "acid" },
  { x: 330, y: 740, kind: "signal" },
];

function Network({ side }: { side: "left" | "right" }) {
  return (
    <svg
      className={`live-network live-network-${side}`}
      viewBox="0 0 400 1000"
      preserveAspectRatio="xMidYMid meet"
      focusable="false"
    >
      {paths.map((d, i) => (
        <g key={d}>
          <path className="live-line" d={d} />
          <path
            className={`live-flow live-flow-${i % 3}`}
            d={d}
            pathLength={100}
            style={{ animationDuration: `${6 + i * 1.3}s`, animationDelay: `${-i * 1.7 - (side === "right" ? 2 : 0)}s` }}
          />
        </g>
      ))}
      {nodes.map((node, i) => (
        <g key={`${node.x}-${node.y}`}>
          <circle
            className={`live-ripple live-${node.kind}`}
            cx={node.x}
            cy={node.y}
            r={7}
            style={{ animationDelay: `${-i * 0.65}s` }}
          />
          <circle className={`live-node live-${node.kind}`} cx={node.x} cy={node.y} r={i % 3 === 0 ? 7 : 5} />
        </g>
      ))}
    </svg>
  );
}

export function LiveBackground() {
  return (
    <div className="live-background" aria-hidden="true">
      <div className="live-glow live-glow-blue" />
      <div className="live-glow live-glow-coral" />
      <div className="live-glow live-glow-acid" />
      <Network side="left" />
      <Network side="right" />
    </div>
  );
}
