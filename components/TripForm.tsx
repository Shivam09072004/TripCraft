"use client";
import { useState, useEffect, useRef } from "react";
import { TripInput } from "@/lib/types";
import { searchPlaces } from "@/lib/api";

const DAY_OPTIONS = [1, 2, 3, 4, 5, 6, 7, 10, 14];

const TRAVEL_STYLES = [
  { label: "Relaxation", interest: "Relaxation" },
  { label: "Cultural and Historical", interest: "History" },
  { label: "Romantic for Couples", interest: "Relaxation" },
  { label: "Family-Friendly", interest: "Family" },
  { label: "Adventure and Outdoor", interest: "Adventure" },
  { label: "Food & Local Culture", interest: "Food" },
];

const FALLBACK_SUGGESTIONS = [
  "Bangalore Urban, Karnataka, 560003, India",
  "Bengaluru, Bangalore North, Karnataka, India",
  "Kyoto, Japan",
  "Lisbon, Portugal",
  "Reykjavik, Iceland",
  "Marrakech, Morocco",
];

export default function TripForm({
  onSubmit,
  loading,
  seedDestination,
  seedDays,
  seedStyle,
}: {
  onSubmit: (v: TripInput) => void;
  loading: boolean;
  seedDestination?: string;
  seedDays?: number;
  seedStyle?: string;
}) {
  const [days, setDays] = useState<number>(4);
  const [destination, setDestination] = useState("");
  const [travelStyle, setTravelStyle] = useState("");
  const [budget] = useState(1000);
  const [currency] = useState("USD");
  const [travelers] = useState(1);

  // Dropdown states
  const [daysOpen, setDaysOpen] = useState(false);
  const [styleOpen, setStyleOpen] = useState(false);
  const [destOpen, setDestOpen] = useState(false);
  const [suggestions, setSuggestions] = useState<string[]>([]);
  const [searching, setSearching] = useState(false);

  const formRef = useRef<HTMLDivElement>(null);
  const searchTimer = useRef<any>(null);

  useEffect(() => {
    if (seedDestination) {
      setDestination(seedDestination);
      setDestOpen(false);
    }
  }, [seedDestination]);

  useEffect(() => {
    if (seedDays) setDays(seedDays);
  }, [seedDays]);

  useEffect(() => {
    if (seedStyle) {
      const match = TRAVEL_STYLES.find(
        (s) => s.label.toLowerCase().includes(seedStyle.toLowerCase()) || s.interest.toLowerCase() === seedStyle.toLowerCase()
      );
      if (match) setTravelStyle(match.label);
    }
  }, [seedStyle]);

  // Close dropdowns on outside click
  useEffect(() => {
    function handleClick(e: MouseEvent) {
      if (formRef.current && !formRef.current.contains(e.target as Node)) {
        setDaysOpen(false);
        setStyleOpen(false);
        setDestOpen(false);
      }
    }
    document.addEventListener("mousedown", handleClick);
    return () => document.removeEventListener("mousedown", handleClick);
  }, []);

  // Debounced destination search (uses your existing searchPlaces API if available)
  function handleDestinationChange(val: string) {
    setDestination(val);
    setDestOpen(true);
    if (searchTimer.current) clearTimeout(searchTimer.current);
    if (val.trim().length < 2) {
      setSuggestions(FALLBACK_SUGGESTIONS.slice(0, 5));
      return;
    }
    searchTimer.current = setTimeout(async () => {
      setSearching(true);
      try {
        const r = await searchPlaces(val.trim(), "");
        if (r?.results?.length) {
          setSuggestions(r.results.map((x: any) => x.address || x.name));
        } else {
          const filtered = FALLBACK_SUGGESTIONS.filter((s) =>
            s.toLowerCase().includes(val.toLowerCase())
          );
          setSuggestions(filtered.length ? filtered : FALLBACK_SUGGESTIONS.slice(0, 4));
        }
      } catch {
        const filtered = FALLBACK_SUGGESTIONS.filter((s) =>
          s.toLowerCase().includes(val.toLowerCase())
        );
        setSuggestions(filtered.length ? filtered : FALLBACK_SUGGESTIONS.slice(0, 4));
      } finally {
        setSearching(false);
      }
    }, 300);
  }

  function submit() {
    const matchedStyle = TRAVEL_STYLES.find((s) => s.label === travelStyle);
    const finalDest = destination.trim() || "Bangalore Urban";
    onSubmit({
      destination: finalDest,
      days: days || 4,
      budget,
      currency,
      travelers,
      interests: matchedStyle ? [matchedStyle.interest] : [],
      pace: travelStyle === "Relaxation" ? "relaxed" : travelStyle === "Adventure and Outdoor" ? "packed" : "moderate",
    });
  }

  return (
    <div ref={formRef} className="w-full">
      <div className="grid grid-cols-1 md:grid-cols-12 gap-4 items-end">
        {/* 1. Travel days */}
        <div className="md:col-span-3 relative">
          <label className="block text-sm font-medium text-gray-800 mb-2">
            Travel days
          </label>
          <button
            type="button"
            onClick={() => {
              setDaysOpen((o) => !o);
              setStyleOpen(false);
              setDestOpen(false);
            }}
            className="w-full h-12 px-4 rounded-xl border border-gray-300 bg-white flex items-center justify-between text-sm text-gray-900 hover:border-purple-400 focus:outline-none focus:ring-2 focus:ring-purple-200 transition"
          >
            <span>{days ? `${days} ${days === 1 ? "day" : "days"}` : "Travel days"}</span>
            <span className="text-gray-400 text-xs">⌄</span>
          </button>

          {daysOpen && (
            <div className="absolute z-30 mt-1 w-full bg-white border border-gray-200 rounded-xl shadow-lg py-1 max-h-60 overflow-auto">
              {DAY_OPTIONS.map((d) => (
                <button
                  key={d}
                  type="button"
                  onClick={() => {
                    setDays(d);
                    setDaysOpen(false);
                  }}
                  className={`w-full text-left px-4 py-2.5 text-sm hover:bg-gray-100 transition ${
                    days === d ? "bg-gray-100 font-semibold text-gray-900" : "text-gray-700"
                  }`}
                >
                  {d} {d === 1 ? "day" : "days"}
                </button>
              ))}
            </div>
          )}
        </div>

        {/* 2. Destination */}
        <div className="md:col-span-4 relative">
          <label className="block text-sm font-medium text-gray-800 mb-2">
            Destination
          </label>
          <div className="relative">
            <input
              type="text"
              value={destination}
              onChange={(e) => handleDestinationChange(e.target.value)}
              onFocus={() => {
                setDestOpen(true);
                setDaysOpen(false);
                setStyleOpen(false);
                if (suggestions.length === 0) setSuggestions(FALLBACK_SUGGESTIONS.slice(0, 5));
              }}
              placeholder="Destination"
              className="w-full h-12 pl-4 pr-10 rounded-xl border border-gray-300 bg-white text-sm text-gray-900 placeholder:text-gray-400 focus:outline-none focus:border-purple-500 focus:ring-2 focus:ring-purple-200 transition"
            />
            {destination ? (
              <button
                type="button"
                onClick={() => {
                  setDestination("");
                  setSuggestions(FALLBACK_SUGGESTIONS.slice(0, 5));
                }}
                className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-400 hover:text-gray-600 text-sm"
                aria-label="Clear destination"
              >
                ✕
              </button>
            ) : (
              <span className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-400 text-sm pointer-events-none">
                🔍
              </span>
            )}
          </div>

          {destOpen && (
            <div className="absolute z-30 mt-1 w-full bg-white border border-gray-200 rounded-xl shadow-lg overflow-hidden max-h-64 overflow-y-auto">
              {searching && (
                <div className="px-4 py-3 text-xs text-gray-500">Searching places...</div>
              )}
              {!searching &&
                suggestions.map((s, idx) => (
                  <button
                    key={idx}
                    type="button"
                    onClick={() => {
                      setDestination(s);
                      setDestOpen(false);
                    }}
                    className={`w-full text-left px-4 py-3 text-sm hover:bg-gray-100 transition border-b border-gray-100 last:border-0 ${
                      idx === 0 ? "bg-gray-100/80 font-medium text-gray-900" : "text-gray-800"
                    }`}
                  >
                    {s}
                  </button>
                ))}
            </div>
          )}
        </div>

        {/* 3. Travel style */}
        <div className="md:col-span-3 relative">
          <label className="block text-sm font-medium text-gray-800 mb-2">
            Travel style
          </label>
          <div className="relative">
            <button
              type="button"
              onClick={() => {
                setStyleOpen((o) => !o);
                setDaysOpen(false);
                setDestOpen(false);
              }}
              className="w-full h-12 pl-4 pr-9 rounded-xl border border-gray-300 bg-white flex items-center justify-between text-sm text-gray-900 hover:border-purple-400 focus:outline-none focus:ring-2 focus:ring-purple-200 transition"
            >
              <span className={`truncate ${!travelStyle ? "text-gray-400" : "text-gray-900"}`}>
                {travelStyle || "Travel style"}
              </span>
              <span className="text-gray-400 text-xs">⌄</span>
            </button>
            {travelStyle && (
              <button
                type="button"
                onClick={(e) => {
                  e.stopPropagation();
                  setTravelStyle("");
                }}
                className="absolute right-8 top-1/2 -translate-y-1/2 text-gray-400 hover:text-gray-600 text-xs"
                aria-label="Clear travel style"
              >
                ✕
              </button>
            )}
          </div>

          {styleOpen && (
            <div className="absolute z-30 mt-1 w-full bg-white border border-gray-200 rounded-xl shadow-lg py-1 max-h-64 overflow-auto">
              {TRAVEL_STYLES.map((s) => (
                <button
                  key={s.label}
                  type="button"
                  onClick={() => {
                    setTravelStyle(s.label);
                    setStyleOpen(false);
                  }}
                  className={`w-full text-left px-4 py-2.5 text-sm hover:bg-gray-100 transition ${
                    travelStyle === s.label ? "bg-gray-100 font-semibold text-gray-900" : "text-gray-800"
                  }`}
                >
                  {s.label}
                </button>
              ))}
            </div>
          )}
        </div>

        {/* Run button */}
        <div className="md:col-span-2 flex md:justify-end">
          <button
            type="button"
            onClick={submit}
            disabled={loading}
            className="w-full md:w-auto h-12 px-6 rounded-xl bg-purple-600 hover:bg-purple-700 text-white font-semibold text-sm flex items-center justify-center gap-2 shadow-sm transition disabled:opacity-60"
          >
            <span>✨</span>
            <span>{loading ? "Running..." : "Run"}</span>
          </button>
        </div>
      </div>
    </div>
  );
}