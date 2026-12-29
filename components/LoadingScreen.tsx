"use client";
import { useEffect, useState } from "react";

const STEPS = [
  { icon: "🧠", label: "Contacting the language model..." },
  { icon: "🗺️", label: "Searching real places on Google Maps..." },
  { icon: "⏱️", label: "Calculating real travel times..." },
  { icon: "📅", label: "Building your day-by-day plan..." },
  { icon: "✨", label: "Final touches..." },
];

export default function LoadingScreen({ message }: { message: string }) {
  const [stepIndex, setStepIndex] = useState(0);

  useEffect(() => {
    const i = STEPS.findIndex((s) =>
      message.toLowerCase().includes(s.label.toLowerCase().slice(0, 12))
    );
    if (i >= 0) setStepIndex(i);
    else if (message.toLowerCase().includes("search_places")) setStepIndex(1);
    else if (message.toLowerCase().includes("travel_time")) setStepIndex(2);
    else if (message.toLowerCase().includes("ready")) setStepIndex(4);
  }, [message]);

  const progress = Math.round(((stepIndex + 1) / STEPS.length) * 100);

  return (
    <div className="flex flex-col items-center justify-center py-16 text-center fade-up">
      <div className="relative w-28 h-28 mb-6">
        <div className="absolute inset-0 border-4 border-accent-soft rounded-full" />
        <div className="absolute inset-0 border-4 border-transparent border-t-accent rounded-full animate-spin" />
        <div className="absolute inset-0 flex items-center justify-center text-4xl float">✈️</div>
      </div>

      <p className="text-xl font-semibold">{message || "Planning your trip..."}</p>
      <p className="text-sm text-muted mt-2 max-w-sm">
        Finding real places and travel times. Usually ready in under 30 seconds.
      </p>

      <div className="mt-6 w-72 max-w-full h-2 bg-border rounded-full overflow-hidden">
        <div
          className="h-full bg-accent rounded-full transition-all duration-500"
          style={{ width: `${progress}%` }}
        />
      </div>
      <p className="text-xs text-muted mt-2">{progress}%</p>

      <div className="mt-6 flex flex-col gap-2 text-left text-sm max-w-xs w-full">
        {STEPS.map((s, i) => (
          <div
            key={s.label}
            className={`flex items-center gap-2.5 transition ${
              i <= stepIndex ? "text-text" : "text-muted/50"
            }`}
          >
            <span
              className={`w-5 h-5 rounded-full flex items-center justify-center text-[10px] shrink-0 ${
                i < stepIndex
                  ? "bg-emerald-100 text-emerald-700"
                  : i === stepIndex
                  ? "bg-accent text-white"
                  : "bg-border text-muted"
              }`}
            >
              {i < stepIndex ? "✓" : i === stepIndex ? "●" : ""}
            </span>
            <span>
              {s.icon} {s.label}
            </span>
          </div>
        ))}
      </div>
    </div>
  );
}
