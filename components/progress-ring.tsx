export function ProgressRing({ percent }: { percent: number }) {
  const clamped = Math.max(0, Math.min(100, Math.round(percent)));
  const radius = 40;
  const circumference = 2 * Math.PI * radius;
  const dash = (clamped / 100) * circumference;

  return (
    <svg
      role="img"
      aria-label={`Roadmap progress ${clamped} percent`}
      width={110}
      height={110}
      viewBox="0 0 110 110"
    >
      <circle
        cx={55}
        cy={55}
        r={radius}
        fill="none"
        strokeWidth={10}
        className="stroke-zinc-200 dark:stroke-zinc-800"
      />
      <circle
        cx={55}
        cy={55}
        r={radius}
        fill="none"
        strokeWidth={10}
        strokeDasharray={`${dash} ${circumference - dash}`}
        strokeLinecap="round"
        transform="rotate(-90 55 55)"
        className="stroke-foreground"
      />
      <text
        x={55}
        y={60}
        textAnchor="middle"
        className="fill-current text-lg font-semibold"
      >
        {clamped}%
      </text>
    </svg>
  );
}
