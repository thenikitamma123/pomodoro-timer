type ProgressRingProps = {
  radius: number;
  circumference: number;
  dashOffset: number;
  minutes: number;
  remainingSeconds: number;
  darkMode: boolean;
};

function ProgressRing({
  radius,
  circumference,
  dashOffset,
  minutes,
  remainingSeconds,
  darkMode,
}: ProgressRingProps) {
  return (
    <div className="relative mb-6 flex items-center justify-center">
      <svg width="260" height="260">
        <circle
          cx="130"
          cy="130"
          r={radius}
          stroke="rgb(51 65 85)"
          strokeWidth="14"
          fill="none"
        />

        <circle
          cx="130"
          cy="130"
          r={radius}
          stroke="rgb(34 197 94)"
          strokeWidth="14"
          fill="none"
          strokeDasharray={circumference}
          strokeDashoffset={dashOffset}
          strokeLinecap="round"
        />
      </svg>

      <p
        className={`absolute text-6xl font-bold ${
          darkMode ? "text-white" : "text-slate-900"
        }`}
      >
        {minutes}:{remainingSeconds.toString().padStart(2, "0")}
      </p>
    </div>
  );
}

export default ProgressRing;
