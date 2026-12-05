// Five phases in a loop: a ring with five evenly spaced nodes (the CI/OpEx framework).
// The nodes turn one step (72°) when the surrounding .group is hovered.
export function CycleIcon({ size = 22, className = "" }: { size?: number; className?: string }) {
  return (
    <svg aria-hidden viewBox="-12 -12 24 24" width={size} height={size} className={className}>
      <circle r={8} fill="none" stroke="currentColor" strokeWidth={1.25} opacity={0.55} />
      <g className="origin-center transition-transform duration-700 ease-glide group-hover/cycle:rotate-[72deg]">
        {[0, 1, 2, 3, 4].map((i) => {
          const a = ((-90 + i * 72) * Math.PI) / 180;
          return (
            <circle
              key={i}
              cx={+(8 * Math.cos(a)).toFixed(2)}
              cy={+(8 * Math.sin(a)).toFixed(2)}
              r={i === 0 ? 2.4 : 1.9}
              className={i === 0 ? "cycle-lead fill-accent" : "fill-current"}
              stroke="var(--bg)"
              strokeWidth={1}
            />
          );
        })}
      </g>
    </svg>
  );
}
