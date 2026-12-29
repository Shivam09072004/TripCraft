"use client";
import { useState } from "react";
import TripForm from "@/components/TripForm";
import LoadingScreen from "@/components/LoadingScreen";
import ItineraryView from "@/components/ItineraryView";
import { planTrip } from "@/lib/api";
import { TripInput, Itinerary } from "@/lib/types";

const EXAMPLES = [
  { name: "Kyoto, Japan", emoji: "🗾" },
  { name: "Lisbon, Portugal", emoji: "🇵🇹" },
  { name: "Reykjavik, Iceland", emoji: "🇮🇸" },
  { name: "Marrakech, Morocco", emoji: "🇲🇦" },
  { name: "Buenos Aires, Argentina", emoji: "🇦🇷" },
  { name: "Queenstown, New Zealand", emoji: "🇳🇿" },
];

export default function Home() {
  const [loading, setLoading] = useState(false);
  const [progress, setProgress] = useState("");
  const [error, setError] = useState("");
  const [itinerary, setItinerary] = useState<Itinerary | null>(null);
  const [seed, setSeed] = useState<string | undefined>();

  async function handleSubmit(input: TripInput) {
    setLoading(true);
    setError("");
    setProgress("Starting...");
    try {
      const it = await planTrip(input, (m) => setProgress(m));
      setItinerary(it);
    } catch (e: any) {
      setError(e.message || "Something went wrong. Please retry.");
    } finally {
      setLoading(false);
    }
  }

  function reset() {
    setItinerary(null);
    setError("");
    setSeed(undefined);
  }

  function retry() {
    setError("");
  }

  return (
    <main className="min-h-screen">
      {/* Hero */}
      <section className="bg-gradient-to-br from-[#fde9e1] via-[#fbf7f2] to-[#f3e4de] border-b border-border">
        <div className="max-w-6xl mx-auto px-4 py-12 md:py-16">
          <div className="max-w-2xl">
            <span className="inline-block text-xs font-semibold tracking-wider uppercase text-accent mb-3">
              AI Travel Planner
            </span>
            <h1 className="text-4xl md:text-5xl font-bold leading-tight">
              Plan a trip you will actually love.
            </h1>
            <p className="text-muted mt-4 text-lg">
              TripCraft builds a day-by-day itinerary using real places and real travel times from Google Maps. No fake reviews, no made-up spots.
            </p>
          </div>
        </div>
      </section>

      <div className="max-w-6xl mx-auto px-4 py-8">
        {error && (
          <div className="mb-6 p-4 rounded-xl border border-red-200 bg-red-50 text-red-700 flex items-center justify-between gap-3">
            <span className="text-sm">{error}</span>
            <button onClick={retry} className="text-sm underline font-medium whitespace-nowrap">
              Retry
            </button>
          </div>
        )}

        {loading && <LoadingScreen message={progress} />}

        {!loading && !itinerary && (
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
            <div className="lg:col-span-2 card p-6 md:p-8">
              <h2 className="text-xl font-semibold mb-1">Build your trip</h2>
              <p className="text-sm text-muted mb-6">Three quick steps. Takes about a minute.</p>
              <TripForm onSubmit={handleSubmit} loading={loading} seedDestination={seed} />
            </div>
            <aside className="space-y-4">
              <div className="card p-6">
                <h3 className="font-semibold mb-3">Try an example</h3>
                <div className="flex flex-wrap gap-2">
                  {EXAMPLES.map((e) => (
                    <button
                      key={e.name}
                      onClick={() => setSeed(e.name)}
                      className="chip flex items-center gap-1.5"
                    >
                      <span>{e.emoji}</span>
                      <span>{e.name}</span>
                    </button>
                  ))}
                </div>
              </div>
              <div className="card p-6 text-sm text-muted space-y-2">
                <p>Costs are estimates per person.</p>
                <p>Travel times are real, from Google Maps.</p>
                <p>Export to PDF or calendar when done.</p>
              </div>
            </aside>
          </div>
        )}

        {!loading && itinerary && (
          <div>
            <div className="flex items-center justify-between mb-4 no-print gap-3 flex-wrap">
              <div>
                <h2 className="text-2xl font-bold">{itinerary.destination}</h2>
                <p className="text-sm text-muted">{itinerary.days} days · {itinerary.travelers} traveller{itinerary.travelers > 1 ? "s" : ""}</p>
              </div>
              <button onClick={reset} className="btn-ghost text-sm">
                New trip
              </button>
            </div>
            <ItineraryView itinerary={itinerary} onUpdate={setItinerary} />
          </div>
        )}
      </div>
    </main>
  );
}
