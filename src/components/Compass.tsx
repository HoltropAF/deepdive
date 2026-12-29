// The Home button: the star compass of the other apps, its points in three colours of the accent.
const points = ["50 8 54.5 39", "68 32 61 45.5", "92 50 61 54.5", "68 68 54.5 61", "50 92 45.5 61", "32 68 39 54.5", "8 50 39 45.5", "32 32 45.5 39"];
const colour = (index: number) => (index % 2 ? "var(--trail-2)" : index % 4 ? "var(--trail-3)" : "var(--trail-1)");

export const Compass = ({ size = 44 }: { size?: number }) => (
  <svg viewBox="0 0 100 100" width={size} height={size} fill="none" stroke="currentColor" strokeWidth="2.6" strokeLinecap="round" aria-hidden="true">
    <circle cx="50" cy="50" r="48" strokeDasharray="65 10" strokeDashoffset="-22" />
    <circle cx="50" cy="50" r="27" />
    {points.map((point, index) => (
      <g key={point} stroke="none">
        <polygon points={`50 50 ${points[(index + 7) % 8].split(" ").slice(2).join(" ")} ${point}`} fill={colour(index)} />
        <polygon points={`50 50 ${point}`} fill="#0003" />
      </g>
    ))}
    <circle cx="16" cy="18" r="5" fill="var(--trail-1)" stroke="none" />
    <circle cx="84" cy="82" r="5" fill="var(--trail-1)" stroke="none" />
  </svg>
);
