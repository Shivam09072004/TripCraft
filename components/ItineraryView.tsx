"use client";
import { useState } from "react";
import { Itinerary, Day, Stop } from "@/lib/types";
import StopCard from "./StopCard";
import MapView from "./MapView";
import { recalcDay, searchPlaces } from "@/lib/api";

export default function ItineraryView({ itinerary, onUpdate }: { itinerary: Itinerary; onUpdate: (it: Itinerary) => void }) {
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
      const newDay: Day = { ...day, stops: updatedStops, daily_cost: r.daily_cost, total_travel_time_min: r.total_travel_time_min };
      const newDays = itinerary.days_plan.map((d, i) => (i === activeDay ? newDay : d));
      const total = newDays.reduce((acc, d) => acc + (d.daily_cost || 0), 0);
      const updated: Itinerary = {
        ...itinerary,
        days_plan: newDays,
        total_cost: Math.round(total * 100) / 100,
        over_budget: itinerary.budget > 0 && total > itinerary.budget,
        budget_warning: itinerary.budget > 0 && total > itinerary.budget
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
      if (!r.results || r.results.length === 0) setSearchError("No places found.");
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

  return (
    <div className="space-y-6">
      {/* Summary */}
      <div className="card p-5 flex flex-wrap items-center gap-4">
        <div>
          <div className="text-sm text-muted">Estimated total</div>
          <div className="text-2xl font-bold">{itinerary.total_cost.toFixed(2)} {itinerary.currency}</div>
        </div>
        <div>
          <div className="text-sm text-muted">Budget</div>
          <div className="text-lg">{itinerary.budget.toFixed(2)} {itinerary.currency}</div>
        </div>
        {itinerary.over_budget && (
          <div className="text-red-600 text-sm font-medium">{itinerary.budget_warning}</div>
        )}
        <div className="ml-auto flex gap-2 no-print">
          <button onClick={exportICS} className="btn-ghost text-sm">Export .ics</button>
          <button onClick={printPDF} className="btn-primary text-sm">Print / PDF</button>
        </div>
      </div>

      {/* Day tabs */}
      <div className="flex gap-2 overflow-x-auto no-print pb-1">
        {itinerary.days_plan.map((d, i) => (
          <button
            key={d.day}
            onClick={() => setActiveDay(i)}
            className={`px-4 py-2 rounded-lg border text-sm whitespace-nowrap transition ${i === activeDay ? "bg-accent text-white border-accent" : "border-border text-muted hover:border-accent"}`}
          >
            Day {d.day}{d.title ? `: ${d.title}` : ""}
          </button>
        ))}
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Timeline */}
        <div className="space-y-3">
          <div className="flex items-center justify-between">
            <h3 className="font-semibold">Day {day.day} {day.title}</h3>
            <div className="text-sm text-muted">
              Cost: {day.daily_cost.toFixed(2)} {itinerary.currency} · Travel: {day.total_travel_time_min} min
            </div>
          </div>
          {day.stops.length === 0 && (
            <div className="border border-dashed border-border rounded-xl p-6 text-center text-muted">
              No stops yet. Add one below.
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
              onReplace={() => { setReplacingIndex(i); setAdding(true); }}
            />
          ))}

          {adding ? (
            <div className="card p-4 space-y-3 no-print">
              {replacingIndex !== null && (
                <div className="text-sm text-muted">Replace stop #{replacingIndex + 1}</div>
              )}
              <div className="flex gap-2 flex-wrap">
                <input
                  className="flex-1 min-w-[140px] border border-border rounded-lg px-3 py-2 focus:outline-none focus:ring-2 focus:ring-accent/40"
                  placeholder="Search places (e.g. ramen)"
                  value={query}
                  onChange={(e) => setQuery(e.target.value)}
                  onKeyDown={(e) => e.key === "Enter" && doSearch()}
                />
                <input
                  className="w-32 border border-border rounded-lg px-3 py-2 focus:outline-none focus:ring-2 focus:ring-accent/40"
                  placeholder="Location"
                  value={location}
                  onChange={(e) => setLocation(e.target.value)}
                />
                <button onClick={doSearch} disabled={searching} className="btn-primary text-sm">
                  {searching ? "..." : "Search"}
                </button>
              </div>
              {searchError && <p className="text-red-600 text-sm">{searchError}</p>}
              <div className="space-y-2 max-h-60 overflow-auto">
                {candidates.map((c, i) => (
                  <button
                    key={i}
                    onClick={() => addCandidate(c)}
                    className="w-full text-left p-2 rounded-lg border border-border hover:border-accent transition"
                  >
                    <div className="font-medium text-sm">{c.name}</div>
                    <div className="text-xs text-muted">{c.address}</div>
                  </button>
                ))}
              </div>
              <button onClick={() => { setAdding(false); setReplacingIndex(null); setCandidates([]); setQuery(""); setSearchError(""); }} className="text-sm text-muted">
                Cancel
              </button>
            </div>
          ) : (
            <button
              onClick={() => setAdding(true)}
              className="w-full py-2 rounded-lg border border-dashed border-border text-muted hover:border-accent no-print"
            >
              + Add stop
            </button>
          )}
          {recalcing && <p className="text-sm text-muted">Recalculating...</p>}
        </div>

        {/* Map */}
        <div className="no-print">
          <MapView stops={day.stops} day={day.day} />
        </div>
      </div>
    </div>
  );
}
