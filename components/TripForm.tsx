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

const POPULAR_CITY_SUGGESTIONS = [
  "Tokyo, Japan", "Paris, France", "London, United Kingdom", "New York City, United States", "Dubai, United Arab Emirates", "Singapore", "Bangkok, Thailand", "Istanbul, Türkiye", "Rome, Italy", "Barcelona, Spain", "Amsterdam, Netherlands", "Lisbon, Portugal", "Kyoto, Japan", "Seoul, South Korea", "Mumbai, India", "Delhi, India", "Bengaluru, India", "Sydney, Australia", "Melbourne, Australia", "Cape Town, South Africa", "Cairo, Egypt", "Marrakech, Morocco", "Mexico City, Mexico", "Rio de Janeiro, Brazil", "Buenos Aires, Argentina", "Lima, Peru", "Toronto, Canada", "Vancouver, Canada", "Honolulu, United States", "San Francisco, United States", "Los Angeles, United States", "Reykjavik, Iceland", "Athens, Greece", "Vienna, Austria", "Prague, Czechia", "Copenhagen, Denmark", "Zurich, Switzerland", "Nairobi, Kenya", "Zanzibar City, Tanzania", "Auckland, New Zealand", "Bali, Indonesia"
];

// ISO 3166-1 country codes let the browser render the complete country list
// in the user's language without shipping a large country-name JSON file.
const WORLD_COUNTRY_CODES = [
  "AF","AL","DZ","AS","AD","AO","AI","AQ","AG","AR","AM","AW","AU","AT","AZ","BS","BH","BD","BB","BY","BE","BZ","BJ","BM","BT","BO","BQ","BA","BW","BV","BR","IO","BN","BG","BF","BI","CV","KH","CM","CA","KY","CF","TD","CL","CN","CX","CC","CO","KM","CG","CD","CK","CR","CI","HR","CU","CW","CY","CZ","DK","DJ","DM","DO","EC","EG","SV","GQ","ER","EE","SZ","ET","FK","FO","FJ","FI","FR","GF","PF","TF","GA","GM","GE","DE","GH","GI","GR","GL","GD","GP","GU","GT","GG","GN","GW","GY","HT","HM","VA","HN","HK","HU","IS","IN","ID","IR","IQ","IE","IM","IL","IT","JM","JP","JE","JO","KZ","KE","KI","KP","KR","KW","KG","LA","LV","LB","LS","LR","LY","LI","LT","LU","MO","MG","MW","MY","MV","ML","MT","MH","MQ","MR","MU","YT","MX","FM","MD","MC","MN","ME","MS","MA","MZ","MM","NA","NR","NP","NL","NC","NZ","NI","NE","NG","NU","NF","MK","MP","NO","OM","PK","PW","PS","PA","PG","PY","PE","PH","PN","PL","PT","PR","QA","RE","RO","RU","RW","BL","SH","KN","LC","MF","PM","VC","WS","SM","ST","SA","SN","RS","SC","SL","SG","SX","SK","SI","SB","SO","ZA","GS","SS","ES","LK","SD","SR","SJ","SE","CH","SY","TW","TJ","TZ","TH","TL","TG","TK","TO","TT","TN","TR","TM","TC","TV","UG","UA","AE","GB","US","UM","UY","UZ","VU","VE","VN","VG","VI","WF","EH","YE","ZM","ZW"
];

function getCountrySuggestions(query: string) {
  const displayNames = new Intl.DisplayNames(["en"], { type: "region" });
  const normalized = query.trim().toLowerCase();
  return WORLD_COUNTRY_CODES
    .map((code) => displayNames.of(code) || code)
    .filter((name) => !normalized || name.toLowerCase().includes(normalized))
    .slice(0, normalized ? 8 : WORLD_COUNTRY_CODES.length);
}

export default function TripForm({
  onSubmit,
  loading,
  seedDestination,
  seedDays,
  seedStyle,
  seedBudget,
  seedCurrency,
  seedTravelers,
}: {
  onSubmit: (v: TripInput) => void;
  loading: boolean;
  seedDestination?: string;
  seedDays?: number;
  seedStyle?: string;
  seedBudget?: number;
  seedCurrency?: string;
  seedTravelers?: number;
}) {
  const [days, setDays] = useState<number>(4);
  const [destination, setDestination] = useState("");
  const [travelStyle, setTravelStyle] = useState("");
  const [budget, setBudget] = useState(1000);
  const [currency, setCurrency] = useState("USD");
  const [travelers, setTravelers] = useState(1);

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
    if (seedBudget !== undefined) setBudget(seedBudget);
    if (seedCurrency) setCurrency(seedCurrency);
    if (seedTravelers !== undefined) setTravelers(seedTravelers);
  }, [seedBudget, seedCurrency, seedTravelers]);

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
      setSuggestions(getCountrySuggestions(""));
      return;
    }
    searchTimer.current = setTimeout(async () => {
      setSearching(true);
      try {
        const r = await searchPlaces(val.trim(), "");
        if (r?.results?.length) {
          setSuggestions(r.results.map((x: any) => x.address || x.name));
        } else {
          const filtered = [...getCountrySuggestions(val), ...POPULAR_CITY_SUGGESTIONS, ...FALLBACK_SUGGESTIONS].filter((s) =>
            s.toLowerCase().includes(val.toLowerCase())
          );
          setSuggestions(filtered.length ? Array.from(new Set(filtered)).slice(0, 8) : getCountrySuggestions(val));
        }
      } catch {
        const filtered = [...getCountrySuggestions(val), ...POPULAR_CITY_SUGGESTIONS, ...FALLBACK_SUGGESTIONS].filter((s) =>
          s.toLowerCase().includes(val.toLowerCase())
        );
        setSuggestions(filtered.length ? Array.from(new Set(filtered)).slice(0, 8) : getCountrySuggestions(val));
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
      budget: Math.max(0, Number(budget) || 0),
      currency,
      travelers: Math.max(1, Number(travelers) || 1),
      interests: matchedStyle ? [matchedStyle.interest] : [],
      pace: travelStyle === "Relaxation" ? "relaxed" : travelStyle === "Adventure and Outdoor" ? "packed" : "moderate",
    });
  }

  return (
    <div ref={formRef} className="w-full">
      <div className="grid grid-cols-1 md:grid-cols-12 gap-4 items-end">
        {/* 1. Travel days */}
        <div className="md:col-span-2 relative">
          <label className="mb-2 block text-xs font-bold uppercase tracking-wider text-[#68727d]">
            Travel days
          </label>
          <button
            type="button"
            onClick={() => {
              setDaysOpen((o) => !o);
              setStyleOpen(false);
              setDestOpen(false);
            }}
            className="w-full h-12 px-4 rounded-xl border border-border bg-[#fbfaf7] flex items-center justify-between text-sm text-text hover:border-accent focus:outline-none focus:ring-2 focus:ring-[#fff0eb] transition"
          >
            <span>{days ? `${days} ${days === 1 ? "day" : "days"}` : "Travel days"}</span>
            <span className="text-gray-400 text-xs">⌄</span>
          </button>

          {daysOpen && (
            <div className="absolute z-30 mt-2 w-full bg-white border border-border rounded-2xl shadow-[0_18px_40px_rgba(23,32,42,.12)] py-1 max-h-60 overflow-auto">
              {DAY_OPTIONS.map((d) => (
                <button
                  key={d}
                  type="button"
                  onClick={() => {
                    setDays(d);
                    setDaysOpen(false);
                  }}
                  className={`w-full text-left px-4 py-2.5 text-sm hover:bg-accent-soft transition ${
                    days === d ? "bg-accent-soft font-semibold text-accent-dark" : "text-muted"
                  }`}
                >
                  {d} {d === 1 ? "day" : "days"}
                </button>
              ))}
            </div>
          )}
        </div>

        {/* 2. Destination */}
        <div className="md:col-span-3 relative">
          <label className="mb-2 block text-xs font-bold uppercase tracking-wider text-[#68727d]">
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
                if (suggestions.length === 0) setSuggestions(getCountrySuggestions(""));
              }}
              placeholder="Destination"
              className="w-full h-12 pl-4 pr-10 rounded-xl border border-border bg-[#fbfaf7] text-sm text-text placeholder:text-[#9aa1a8] focus:outline-none focus:border-accent focus:ring-2 focus:ring-[#fff0eb] transition"
            />
            {destination ? (
              <button
                type="button"
                onClick={() => {
                  setDestination("");
                  setSuggestions(getCountrySuggestions(""));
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
            <div className="absolute z-30 mt-2 w-full bg-white border border-border rounded-2xl shadow-[0_18px_40px_rgba(23,32,42,.12)] overflow-hidden max-h-64 overflow-y-auto">
              {searching && (
                <div className="px-4 py-3 text-xs text-muted">Searching places...</div>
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
                    className={`w-full text-left px-4 py-3 text-sm hover:bg-accent-soft transition border-b border-border last:border-0 ${
                      idx === 0 ? "bg-accent-soft font-medium text-text" : "text-text"
                    }`}
                  >
                    {s}
                  </button>
                ))}
            </div>
          )}
        </div>

        {/* 3. Travel style */}
        <div className="md:col-span-2 relative">
          <label className="mb-2 block text-xs font-bold uppercase tracking-wider text-[#68727d]">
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
              className="w-full h-12 pl-4 pr-9 rounded-xl border border-border bg-[#fbfaf7] flex items-center justify-between text-sm text-text hover:border-accent focus:outline-none focus:ring-2 focus:ring-[#fff0eb] transition"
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
            <div className="absolute z-30 mt-2 w-full bg-white border border-border rounded-2xl shadow-[0_18px_40px_rgba(23,32,42,.12)] py-1 max-h-64 overflow-auto">
              {TRAVEL_STYLES.map((s) => (
                <button
                  key={s.label}
                  type="button"
                  onClick={() => {
                    setTravelStyle(s.label);
                    setStyleOpen(false);
                  }}
                  className={`w-full text-left px-4 py-2.5 text-sm hover:bg-accent-soft transition ${
                    travelStyle === s.label ? "bg-accent-soft font-semibold text-accent-dark" : "text-text"
                  }`}
                >
                  {s.label}
                </button>
              ))}
            </div>
          )}
        </div>

        {/* 4. Budget */}
        <div className="md:col-span-2 relative">
          <label className="mb-2 block text-xs font-bold uppercase tracking-wider text-[#68727d]">
            Budget
          </label>
          <div className="flex h-12 overflow-hidden rounded-xl border border-border bg-[#fbfaf7] focus-within:border-accent focus-within:ring-2 focus-within:ring-[#fff0eb]">
            <select
              value={currency}
              onChange={(e) => setCurrency(e.target.value)}
              className="w-[58px] border-r border-border bg-transparent px-2 text-xs font-bold text-text outline-none"
              aria-label="Budget currency"
            >
              <option>USD</option><option>EUR</option><option>GBP</option><option>INR</option><option>AUD</option><option>CAD</option><option>JPY</option>
            </select>
            <input
              type="number"
              min="0"
              step="50"
              value={budget}
              onChange={(e) => setBudget(Number(e.target.value))}
              className="min-w-0 flex-1 bg-transparent px-2 text-sm text-text outline-none"
              aria-label="Trip budget"
            />
          </div>
        </div>

        {/* 5. Travellers */}
        <div className="md:col-span-2 relative">
          <label className="mb-2 block text-xs font-bold uppercase tracking-wider text-[#68727d]">
            Travellers
          </label>
          <div className="flex h-12 items-center rounded-xl border border-border bg-[#fbfaf7] px-3 focus-within:border-accent focus-within:ring-2 focus-within:ring-[#fff0eb]">
            <span className="mr-2 text-base" aria-hidden="true">♙</span>
            <input
              type="number"
              min="1"
              max="20"
              value={travelers}
              onChange={(e) => setTravelers(Math.min(20, Math.max(1, Number(e.target.value) || 1)))}
              className="min-w-0 flex-1 bg-transparent text-sm text-text outline-none"
              aria-label="Number of travellers"
            />
            <span className="text-xs text-muted">people</span>
          </div>
        </div>

        {/* Run button */}
        <div className="md:col-span-1 flex md:justify-end">
          <button
            type="button"
            onClick={submit}
            disabled={loading}
            className="w-full md:w-auto h-12 px-4 rounded-xl bg-accent hover:bg-[#d9573d] text-white font-semibold text-sm flex items-center justify-center gap-2 shadow-lg shadow-orange-100 transition disabled:opacity-60"
          >
            <span>✦</span>
            <span>{loading ? "Planning..." : "Build my trip"}</span>
          </button>
        </div>
      </div>
    </div>
  );
}
