import React from "react";

interface WaveDividerProps {
  fillColor: string;
  className?: string;
  variant?: "gentle" | "crest";
}

export function WaveDivider({
  fillColor,
  className = "",
  variant = "gentle",
}: WaveDividerProps) {
  const path =
    variant === "crest"
      ? "M0,44 C320,96 640,0 960,48 C1180,80 1340,28 1440,44 L1440,96 L0,96 Z"
      : "M0,52 C360,4 720,92 1080,44 C1260,20 1380,36 1440,48 L1440,96 L0,96 Z";

  return (
    <div
      aria-hidden="true"
      className={`pointer-events-none w-full overflow-hidden leading-none ${className}`}
    >
      <svg
        viewBox="0 0 1440 96"
        preserveAspectRatio="none"
        className="block h-12 w-full sm:h-16 md:h-20"
      >
        <path d={path} fill={fillColor} />
      </svg>
    </div>
  );
}
