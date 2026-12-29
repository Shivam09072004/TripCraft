"use client";
import { useState, useEffect } from "react";
import { TripInput } from "@/lib/types";

const INTERESTS = [
  { label: "History", icon: "🏛️" },
  { label: "Food", icon: "🍜" },
  { label: "Nature", icon: "🌿" },
  { label: "Art", icon: "🎨" },
  { label: "Nightlife", icon: "🌙" },
  { label: "Shopping", icon: "🛍️" },
  { label: "Adventure", icon: "🧗" },
  { label: "Relaxation", icon: "🧘" },
  { label: "Family", icon: "👨‍👩‍👧" },
  { label: "Photography", icon: "📸" },
  { label: "Local culture", icon: "🎭" },
];

const CURRENCIES = ["USD", "EUR", "GBP", "INR", "JPY", "AUD", "CAD"];

const PACE_DESC: Record<string, string> = {
  relaxed: "Fewer stops, more downtime",
  moderate: "Balanced day, 3-4 stops",
  packed: "Maximize sights, 5+ stops",
};

const PACE_ICONS: Record<string, string> = {
  relaxed: "🌴",
  moderate: "⚖️",
  packed: "⚡",
};

const STEP_LABELS = ["Destination", "Budget", "Interests"];

export default function TripForm({
  onSubmit,
  loading,
  seedDestination,
}: {
  onSubmit: (v: TripInput) => void;
  loading: boolean;
  seedDestination?: string;
}) {
  useEffect(() => {
    if (seedDestination) setDestination(seedDestination);
  }, [seedDestination]);

  const [step, setStep] = useState(0);
  const [destination, setDestination] = useState("");
  const [days, setDays] = useState(5);
  const [startDate, setStartDate] = useState("");
  const [budget, setBudget] = useState(1000);
  const [currency, setCurrency] = useState("USD");
  const [travelers, setTravelers] = useState(1);
  const [interests, setInterests] = useState<string[]>([]);
  const [pace, setPace] = useState<TripInput["pace"]>("moderate");
  const [errors, setErrors] = useState<Record<string, string>>({});

  function toggleInterest(i: string) {
    setInterests((prev) =>
      prev.includes(i) ? prev.filter((x) => x !== i) : [...prev, i]
    );
  }

  function validateStep(s: number): boolean {
    const e: Record<string, string> = {};
    if (s === 0) {
      if (destination.trim().length < 2) e.destination = "Enter a destination.";
      if (days < 1 || days > 14) e.days = "Days must be 1-14.";
    }
    if (s === 1) {
      if (budget < 0) e.budget = "Budget must be 0 or more.";
      if (travelers < 1) e.travelers = "At least 1 traveller.";
    }
    setErrors(e);
    return Object.keys(e).length === 0;
  }

  function next() {
    if (validateStep(step)) setStep((s) => Math.min(s + 1, 2));
  }
  function back() {
    setErrors({});
    setStep((s) => Math.max(s - 1, 0));
  }

  function submit() {
    if (!validateStep(0) || !validateStep(1)) {
      setStep(0);
      return;
    }
    onSubmit({
      destination: destination.trim(),
      days,
      start_date: startDate || undefined,
      budget,
      currency,
      travelers,
      interests,
      pace,
    });
  }

  const inputCls =
    "w-full border border-border rounded-xl px-4 py-3 focus:outline-none focus:ring-2 focus:ring-accent/40 focus:border-accent transition bg-white text-text placeholder:text-muted/50";

  const progressPct = ((step + 1) / 3) * 100;

  return (
    <div className="space-y-6">
      {/* Progress bar */}
      <div className="h-1.5 w-full bg-border rounded-full overflow-hidden">
        <div
          className="h-full bg-accent rounded-full transition-all duration-500"
          style={{ width: `${progressPct}%` }}
        />
      </div>

      {/* Step indicators */}
      <div className="flex gap-2 text-sm">
        {STEP_LABELS.map((label, i) => (
          <div
            key={label}
            className={`flex-1 text-center py-2.5 rounded-xl text-xs sm:text-sm transition ${
              i === step
                ? "bg-accent text-white font-semibold shadow-md"
                : i < step
                ? "bg-accent-soft text-accent font-medium"
                : "border border-border text-muted bg-white"
            }`}
          >
            {i < step ? "✓ " : ""}
            {i + 1}. {label}
          </div>
        ))}
      </div>

      {step === 0 && (
        <div className="space-y-4 fade-up">
          <div>
            <label className="block text-sm font-medium mb-1.5">
              Where to? <span className="text-muted font-normal">(city or region)</span>
            </label>
            <input
              className={inputCls}
              value={destination}
              onChange={(e) => setDestination(e.target.value)}
              placeholder="e.g. Kyoto, Japan"
              aria-invalid={!!errors.destination}
              autoFocus
            />
            {errors.destination && (
              <p className="text-red-600 text-sm mt-1">⚠️ {errors.destination}</p>
            )}
          </div>
          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="block text-sm font-medium mb-1.5">Days (1-14)</label>
              <input
                type="number"
                min={1}
                max={14}
                className={inputCls}
                value={days}
                onChange={(e) => setDays(Number(e.target.value))}
              />
              {errors.days && <p className="text-red-600 text-sm mt-1">⚠️ {errors.days}</p>}
            </div>
            <div>
              <label className="block text-sm font-medium mb-1.5">
                Start date <span className="text-muted font-normal">(optional)</span>
              </label>
              <input
                type="date"
                className={inputCls}
                value={startDate}
                onChange={(e) => setStartDate(e.target.value)}
              />
            </div>
          </div>
        </div>
      )}

      {step === 1 && (
        <div className="space-y-4 fade-up">
          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="block text-sm font-medium mb-1.5">Budget</label>
              <input
                type="number"
                min={0}
                className={inputCls}
                value={budget}
                onChange={(e) => setBudget(Number(e.target.value))}
              />
              {errors.budget && <p className="text-red-600 text-sm mt-1">⚠️ {errors.budget}</p>}
            </div>
            <div>
              <label className="block text-sm font-medium mb-1.5">Currency</label>
              <select
                className={inputCls}
                value={currency}
                onChange={(e) => setCurrency(e.target.value)}
              >
                {CURRENCIES.map((c) => (
                  <option key={c}>{c}</option>
                ))}
              </select>
            </div>
          </div>
          <div>
            <label className="block text-sm font-medium mb-1.5">Travellers</label>
            <input
              type="number"
              min={1}
              max={20}
              className={inputCls}
              value={travelers}
              onChange={(e) => setTravelers(Number(e.target.value))}
            />
            {errors.travelers && <p className="text-red-600 text-sm mt-1">⚠️ {errors.travelers}</p>}
          </div>
        </div>
      )}

      {step === 2 && (
        <div className="space-y-5 fade-up">
          <div>
            <label className="block text-sm font-medium mb-2">
              Interests <span className="text-muted font-normal">(pick any)</span>
            </label>
            <div className="flex flex-wrap gap-2">
              {INTERESTS.map((i) => (
                <button
                  key={i.label}
                  type="button"
                  onClick={() => toggleInterest(i.label)}
                  className={`chip flex items-center gap-1.5 ${interests.includes(i.label) ? "active" : ""}`}
                  aria-pressed={interests.includes(i.label)}
                >
                  <span>{i.icon}</span>
                  <span>{i.label}</span>
                </button>
              ))}
            </div>
          </div>
          <div>
            <label className="block text-sm font-medium mb-2">Travel pace</label>
            <div className="grid grid-cols-3 gap-2">
              {(["relaxed", "moderate", "packed"] as const).map((p) => (
                <button
                  key={p}
                  type="button"
                  onClick={() => setPace(p)}
                  className={`py-3 px-2 rounded-xl border text-sm capitalize transition ${
                    pace === p
                      ? "bg-accent text-white border-accent shadow-md"
                      : "border-border text-muted hover:border-accent bg-white"
                  }`}
                  aria-pressed={pace === p}
                >
                  <div className="text-lg">{PACE_ICONS[p]}</div>
                  <div className="font-semibold">{p}</div>
                  <div
                    className={`text-[11px] mt-0.5 leading-tight ${
                      pace === p ? "text-white/80" : "text-muted"
                    }`}
                  >
                    {PACE_DESC[p]}
                  </div>
                </button>
              ))}
            </div>
          </div>
        </div>
      )}

      <div className="flex justify-between pt-2">
        {step > 0 ? (
          <button type="button" onClick={back} className="btn-ghost text-sm" disabled={loading}>
            ← Back
          </button>
        ) : (
          <span />
        )}
        {step < 2 ? (
          <button type="button" onClick={next} className="btn-primary text-sm" disabled={loading}>
            Next →
          </button>
        ) : (
          <button type="button" onClick={submit} className="btn-primary" disabled={loading}>
            {loading ? "Planning..." : "Plan my trip ✈️"}
          </button>
        )}
      </div>
    </div>
  );
}