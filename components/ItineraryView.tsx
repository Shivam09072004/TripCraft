"use client";
import { useState } from "react";
import { Itinerary, Day, Stop } from "@/lib/types";
import StopCard from "./StopCard";
import MapView from "./MapView";
import { recalcDay, searchPlaces } from "@/lib/api";

export default function ItineraryView({
  itinerary,
  onUpdate,
}: {
  itinerary: Itinerary;
  onUpdate: (it: Itinerary) => void;
}) {
  const [activeDay, setActiveDay] = useState(0);
  const [adding, setAdding] = useState(false);
  const [replacingIndex, setReplacingIndex] = useState<number | null>(null);
  const [query, setQuery] = useState("");
  const [location, setLocation] = useState(itinerary.destination);
  const [candidates, setCandidates] = useState<any[]>([]);
  const [searching, setSearching] = useState(false);
  const [searchError, setSearchError] = useState("");
  const [recalcing, setRecalcing] = useState(false);

  const day: Day = itinerary.days_plan[activeDay];

  async function applyStops(newStops: Stop[]) {
    setRecalcing(true);
    try {
      const r = await recalcDay(newStops, "driving");
      const updatedStops: Stop[] = r.stops;
      const newDay: Day = {
        ...day,
        stops: updatedStops,
        daily_cost: r.daily_cost,
        total_travel_time_min: r.total_travel_time_min,
      };
      const newDays = itinerary.days_plan.map((d, i) =>
        i === activeDay ? newDay : d
      );
      const total = newDays.reduce((acc, d) => acc + (d.daily_cost || 0), 0);
      const updated: Itinerary = {
        ...itinerary,
        days_plan: newDays,
        total_cost: Math.round(total * 100) / 100,
        over_budget: itinerary.budget > 0 && total > itinerary.budget,
        budget_warning:
          itinerary.budget > 0 && total > itinerary.budget
            ? `Estimated total ${total.toFixed(2)} ${itinerary.currency} exceeds budget ${itinerary.budget.toFixed(2)} ${itinerary.currency}.`
            : "",
      };
      onUpdate(updated);
    } catch (e: any) {
      setSearchError(e.message || "Recalc failed");
    } finally {
      setRecalcing(false);
    }
  }

  function moveStop(i: number, dir: -1 | 1) {
    const j = i + dir;
    if (j < 0 || j >= day.stops.length) return;
    const arr = [...day.stops];
    [arr[i], arr[j]] = [arr[j], arr[i]];
    applyStops(arr);
  }

  function removeStop(i: number) {
    const arr = day.stops.filter((_, idx) => idx !== i);
    applyStops(arr);
  }

  async function doSearch() {
    if (query.trim().length < 2) return;
    setSearching(true);
    setSearchError("");
    setCandidates([]);
    try {
      const r = await searchPlaces(query.trim(), location);
      setCandidates(r.results || []);
      if (!r.results || r.results.length === 0)
        setSearchError("No places found. Try a different term.");
    } catch (e: any) {
      setSearchError(e.message || "Search failed");
    } finally {
      setSearching(false);
    }
  }

  function addCandidate(c: any) {
    const newStop: Stop = {
      id: crypto.randomUUID(),
      name: c.name,
      type: "attraction",
      address: c.address,
      lat: c.lat,
      lng: c.lng,
      duration_min: 60,
      cost: 0,
      notes: "",
      travel_time_min: 0,
      travel_distance_km: 0,
    };
    if (replacingIndex !== null) {
      const arr = [...day.stops];
      arr[replacingIndex] = newStop;
      applyStops(arr);
      setReplacingIndex(null);
    } else {
      applyStops([...day.stops, newStop]);
    }
    setAdding(false);
    setCandidates([]);
    setQuery("");
  }

  function exportICS() {
    let ics = "BEGIN:VCALENDAR\nVERSION:2.0\nPRODID:-//TripCraft//EN\n";
    const base = new Date();
    itinerary.days_plan.forEach((d, idx) => {
      const date = new Date(base);
      date.setDate(base.getDate() + idx);
      const y = date.getFullYear();
      const m = String(date.getMonth() + 1).padStart(2, "0");
      const dd = String(date.getDate()).padStart(2, "0");
      let hour = 9;
      d.stops.forEach((s) => {
        const start = `${y}${m}${dd}T${String(hour).padStart(2, "0")}0000`;
        const endHour = hour + Math.ceil(s.duration_min / 60);
        const end = `${y}${m}${dd}T${String(endHour).padStart(2, "0")}0000`;
        ics += "BEGIN:VEVENT\n";
        ics += `SUMMARY:${s.name}\n`;
        ics += `DTSTART:${start}\n`;
        ics += `DTEND:${end}\n`;
        if (s.address) ics += `LOCATION:${s.address}\n`;
        ics += "END:VEVENT\n";
        hour = endHour;
      });
    });
    ics += "END:VCALENDAR";
    const blob = new Blob([ics], { type: "text/calendar" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = "tripcraft.ics";
    a.click();
    URL.revokeObjectURL(url);
  }

  function printPDF() {
    window.print();
  }

  const totalStops = itinerary.days_plan.reduce((a, d) => a + d.stops.length, 0);
  const budgetPct =
    itinerary.budget > 0
      ? Math.min(100, (itinerary.total_cost / itinerary.budget) * 100)
      : 0;

  return (
    <div className="space-y-6">
      {/* Summary */}
      <div className="card p-5 md:p-6">
        <div className="flex flex-wrap items-center gap-5 md:gap-6">
          <div className="flex items-center gap-3">
            <div className="w-12 h-12 rounded-2xl bg-accent-soft flex items-center justify-center text-xl shadow-sm">
              💰
            </div>
            <div>
              <div className="text-[11px] text-muted uppercase tracking-wider">Estimated total</div>
              <div className="text-2xl font-bold">
                {itinerary.total_cost.toFixed(2)}{" "}
                <span className="text-base font-medium text-muted">{itinerary.currency}</span>
              </div>
            </div>
          </div>

          <div className="h-10 w-px bg-border hidden sm:block" />

          <div>
            <div className="text-[11px] text-muted uppercase tracking-wider">Budget</div>
            <div className="text-lg font-semibold">
              {itinerary.budget.toFixed(2)} {itinerary.currency}
            </div>
          </div>

          <div>
            <div className="text-[11px] text-muted uppercase tracking-wider">Stops</div>
            <div className="text-lg font-semibold">{totalStops}</div>
          </div>

          {itinerary.over_budget && (
            <div className="text-red-600 text-sm font-medium bg-red-50 px-3 py-2 rounded-xl border border-red-100">
              ⚠️ {itinerary.budget_warning}
            </div>
          )}

          <div className="ml-auto flex gap-2 no-print">
            <button onClick={exportICS} className="btn-ghost text-sm">
              📅 .ics
            </button>
            <button onClick={printPDF} className="btn-primary text-sm">
              🖨️ Print / PDF
            </button>
          </div>
        </div>

        {/* Budget progress */}
        {itinerary.budget > 0 && (
          <div className="mt-4">
            <div className="flex justify-between text-xs text-muted mb-1.5">
              <span>Budget used</span>
              <span className={itinerary.over_budget ? "text-red-600 font-medium" : ""}>
                {budgetPct.toFixed(0)}%
              </span>
            </div>
            <div className="h-2 w-full bg-border rounded-full overflow-hidden">
              <div
                className={`h-full rounded-full transition-all duration-500 ${
                  itinerary.over_budget ? "bg-red-500" : "bg-accent"
                }`}
                style={{ width: `${budgetPct}%` }}
              />
            </div>
          </div>
        )}
      </div>

      {/* Day tabs */}
      <div className="flex gap-2 overflow-x-auto no-print pb-1">
        {itinerary.days_plan.map((d, i) => (
          <button
            key={d.day}
            onClick={() => setActiveDay(i)}
            className={`px-4 py-3 rounded-xl border text-sm whitespace-nowrap transition min-w-[100px] ${
              i === activeDay
                ? "bg-accent text-white border-accent shadow-md"
                : "border-border text-muted hover:border-accent hover:bg-accent-soft bg-white"
            }`}
          >
            <div className="font-semibold">Day {d.day}</div>
            {d.title && (
              <div
                className={`text-xs truncate max-w-[140px] ${
                  i === activeDay ? "text-white/80" : "text-muted"
                }`}
              >
                {d.title}
              </div>
            )}
          </button>
        ))}
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Timeline */}
        <div className="space-y-3">
          <div className="flex items-start justify-between gap-3">
            <div>
              <h3 className="font-semibold text-lg">
                Day {day.day} {day.title ? `· ${day.title}` : ""}
              </h3>
              <p className="text-xs text-muted mt-0.5">
                Your plan for the day — places and travel time.
              </p>
            </div>
            <div className="text-xs text-muted text-right whitespace-nowrap bg-white border border-border rounded-xl px-3 py-2">
              <div>
                Cost: <strong>{day.daily_cost.toFixed(2)} {itinerary.currency}</strong>
              </div>
              <div>
                Travel: <strong>{day.total_travel_time_min} min</strong>
              </div>
            </div>
          </div>

          {day.stops.length === 0 && (
            <div className="border border-dashed border-border rounded-2xl p-10 text-center text-muted bg-white/60">
              <div className="text-4xl mb-2">📍</div>
              <p className="font-medium text-text">No stops for this day yet.</p>
              <p className="text-sm mt-1">Add a place below to start building this day.</p>
            </div>
          )}

          {day.stops.map((s, i) => (
            <StopCard
              key={s.id}
              stop={s}
              index={i}
              isFirst={i === 0}
              isLast={i === day.stops.length - 1}
              onMoveUp={() => moveStop(i, -1)}
              onMoveDown={() => moveStop(i, 1)}
              onRemove={() => removeStop(i)}
              onReplace={() => {
                setReplacingIndex(i);
                setAdding(true);
              }}
            />
          ))}

          {adding ? (
            <div className="card p-4 space-y-3 no-print border-accent/30">
              {replacingIndex !== null && (
                <div className="text-sm text-accent font-medium">
                  ✏️ Replacing stop #{replacingIndex + 1}
                </div>
              )}
              <div className="flex gap-2 flex-wrap">
                <input
                  className="flex-1 min-w-[140px] border border-border rounded-xl px-3 py-2 focus:outline-none focus:ring-2 focus:ring-accent/40 focus:border-accent"
                  placeholder="Search places (e.g. ramen)"
                  value={query}
                  onChange={(e) => setQuery(e.target.value)}
                  onKeyDown={(e) => e.key === "Enter" && doSearch()}
                  autoFocus
                />
                <input
                  className="w-32 border border-border rounded-xl px-3 py-2 focus:outline-none focus:ring-2 focus:ring-accent/40 focus:border-accent"
                  placeholder="Location"
                  value={location}
                  onChange={(e) => setLocation(e.target.value)}
                />
                <button onClick={doSearch} disabled={searching} className="btn-primary text-sm">
                  {searching ? "..." : "Search"}
                </button>
              </div>
              {searchError && <p className="text-red-600 text-sm">⚠️ {searchError}</p>}
              <div className="space-y-2 max-h-60 overflow-auto">
                {candidates.map((c, i) => (
                  <button
                    key={i}
                    onClick={() => addCandidate(c)}
                    className="w-full text-left p-3 rounded-xl border border-border hover:border-accent hover:bg-accent-soft transition"
                  >
                    <div className="font-medium text-sm">{c.name}</div>
                    <div className="text-xs text-muted">{c.address}</div>
                  </button>
                ))}
              </div>
              <button
                onClick={() => {
                  setAdding(false);
                  setReplacingIndex(null);
                  setCandidates([]);
                  setQuery("");
                  setSearchError("");
                }}
                className="text-sm text-muted hover:text-text"
              >
                Cancel
              </button>
            </div>
          ) : (
            <button
              onClick={() => setAdding(true)}
              className="w-full py-3 rounded-xl border border-dashed border-border text-muted hover:border-accent hover:text-accent hover:bg-accent-soft no-print transition"
            >
              + Add a stop
            </button>
          )}

          {recalcing && (
            <p className="text-sm text-muted pulse-soft">
              Recalculating travel times and costs...
            </p>
          )}
        </div>

        {/* Map */}
        <div className="no-print">
          <div className="sticky top-4">
            <div className="flex items-center justify-between mb-2">
              <h3 className="font-semibold">Map — Day {day.day}</h3>
              <span className="text-xs text-muted bg-white border border-border rounded-full px-2.5 py-1">
                {day.stops.length} stops
              </span>
            </div>
            <MapView stops={day.stops} day={day.day} />
            <p className="text-xs text-muted mt-2">
              Markers show stops in order. Edit stops to update the route.
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}