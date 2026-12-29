"use client";
import { useState } from "react";
import { TripInput } from "@/lib/types";

const INTERESTS = [
  "History", "Food", "Nature", "Art", "Nightlife", "Shopping",
  "Adventure", "Relaxation", "Family", "Photography", "Local culture",
];

const CURRENCIES = ["USD", "EUR", "GBP", "INR", "JPY", "AUD", "CAD"];

import { useEffect } from "react";

export default function TripForm({ onSubmit, loading, seedDestination }: { onSubmit: (v: TripInput) => void; loading: boolean; seedDestination?: string }) {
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
    setInterests((prev) => (prev.includes(i) ? prev.filter((x) => x !== i) : [...prev, i]));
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
    onSubmit({ destination: destination.trim(), days, start_date: startDate || undefined, budget, currency, travelers, interests, pace });
  }

  return (
    <div className="space-y-6">
      <div className="flex gap-2 text-sm mb-6">
        {["Destination", "Budget", "Interests"].map((label, i) => (
          <div key={label} className={`flex-1 text-center py-2.5 rounded-lg border text-xs sm:text-sm ${i === step ? "border-accent bg-accent-soft font-semibold text-accent" : "border-border text-muted"}`}>
            {i + 1}. {label}
          </div>
        ))}
      </div>

      {step === 0 && (
        <div className="space-y-4">
          <div>
            <label className="block text-sm font-medium mb-1">Destination</label>
            <input
              className="w-full border border-border rounded-lg px-3 py-2.5 focus:outline-none focus:ring-2 focus:ring-accent/40 focus:border-accent transition"
              value={destination}
              onChange={(e) => setDestination(e.target.value)}
              placeholder="e.g. Kyoto, Japan"
              aria-invalid={!!errors.destination}
            />
            {errors.destination && <p className="text-red-600 text-sm mt-1">{errors.destination}</p>}
          </div>
          <div>
            <label className="block text-sm font-medium mb-1">Number of days (1-14)</label>
            <input
              type="number"
              min={1}
              max={14}
              className="w-full border border-border rounded-lg px-3 py-2.5 focus:outline-none focus:ring-2 focus:ring-accent/40 focus:border-accent transition"
              value={days}
              onChange={(e) => setDays(Number(e.target.value))}
            />
            {errors.days && <p className="text-red-600 text-sm mt-1">{errors.days}</p>}
          </div>
          <div>
            <label className="block text-sm font-medium mb-1">Start date (optional)</label>
            <input
              type="date"
              className="w-full border border-border rounded-lg px-3 py-2.5 focus:outline-none focus:ring-2 focus:ring-accent/40 focus:border-accent transition"
              value={startDate}
              onChange={(e) => setStartDate(e.target.value)}
            />
          </div>
        </div>
      )}

      {step === 1 && (
        <div className="space-y-4">
          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="block text-sm font-medium mb-1">Budget</label>
              <input
                type="number"
                min={0}
                className="w-full border border-border rounded-lg px-3 py-2.5 focus:outline-none focus:ring-2 focus:ring-accent/40 focus:border-accent transition"
                value={budget}
                onChange={(e) => setBudget(Number(e.target.value))}
              />
              {errors.budget && <p className="text-red-600 text-sm mt-1">{errors.budget}</p>}
            </div>
            <div>
              <label className="block text-sm font-medium mb-1">Currency</label>
              <select
                className="w-full border border-border rounded-lg px-3 py-2.5 focus:outline-none focus:ring-2 focus:ring-accent/40 focus:border-accent transition"
                value={currency}
                onChange={(e) => setCurrency(e.target.value)}
              >
                {CURRENCIES.map((c) => <option key={c}>{c}</option>)}
              </select>
            </div>
          </div>
          <div>
            <label className="block text-sm font-medium mb-1">Travellers</label>
            <input
              type="number"
              min={1}
              max={20}
              className="w-full border border-border rounded-lg px-3 py-2.5 focus:outline-none focus:ring-2 focus:ring-accent/40 focus:border-accent transition"
              value={travelers}
              onChange={(e) => setTravelers(Number(e.target.value))}
            />
            {errors.travelers && <p className="text-red-600 text-sm mt-1">{errors.travelers}</p>}
          </div>
        </div>
      )}

      {step === 2 && (
        <div className="space-y-4">
          <div>
            <label className="block text-sm font-medium mb-2">Interests (click to select)</label>
            <div className="flex flex-wrap gap-2">
              {INTERESTS.map((i) => (
                <button
                  key={i}
                  type="button"
                  onClick={() => toggleInterest(i)}
                  className={`chip ${interests.includes(i) ? "active" : ""}`}
                  aria-pressed={interests.includes(i)}
                >
                  {i}
                </button>
              ))}
            </div>
          </div>
          <div>
            <label className="block text-sm font-medium mb-1">Travel pace</label>
            <div className="flex gap-2">
              {(["relaxed", "moderate", "packed"] as const).map((p) => (
                <button
                  key={p}
                  type="button"
                  onClick={() => setPace(p)}
                  className={`flex-1 py-2.5 rounded-lg border text-sm capitalize transition ${pace === p ? "bg-accent text-white border-accent" : "border-border text-muted hover:border-accent"}`}
                  aria-pressed={pace === p}
                >
                  {p}
                </button>
              ))}
            </div>
          </div>
        </div>
      )}

      <div className="flex justify-between pt-2">
        {step > 0 ? (
          <button type="button" onClick={back} className="btn-ghost text-sm" disabled={loading}>
            Back
          </button>
        ) : <span />}
        {step < 2 ? (
          <button type="button" onClick={next} className="btn-primary text-sm" disabled={loading}>
            Next
          </button>
        ) : (
          <button type="button" onClick={submit} className="btn-primary" disabled={loading}>
            {loading ? "Planning..." : "Plan my trip"}
          </button>
        )}
      </div>
    </div>
  );
}
