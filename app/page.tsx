"use client";
import { useState } from "react";
import TripForm from "@/components/TripForm";
import LoadingScreen from "@/components/LoadingScreen";
import ItineraryView from "@/components/ItineraryView";
import { planTrip } from "@/lib/api";
import { TripInput, Itinerary } from "@/lib/types";

const EXAMPLES = [
  { name: "Kyoto, Japan", emoji: "🗾", tag: "Culture & temples" },
  { name: "Lisbon, Portugal", emoji: "🇵🇹", tag: "Food & trams" },
  { name: "Reykjavik, Iceland", emoji: "🇮🇸", tag: "Nature & aurora" },
  { name: "Marrakech, Morocco", emoji: "🇲🇦", tag: "Markets & riads" },
  { name: "Buenos Aires, Argentina", emoji: "🇦🇷", tag: "Tango & steak" },
  { name: "Queenstown, New Zealand", emoji: "🇳🇿", tag: "Adventure & lakes" },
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
    <main className="min-h-screen bg-white">
      <div className="max-w-6xl mx-auto px-4 py-10 md:py-14">
        {/* Header */}
        <div className="text-center mb-8 fade-up">
          <h1 className="text-4xl md:text-5xl font-bold tracking-tight text-gray-900">
            AI Trip Planner 🌴
          </h1>
          <p className="mt-3 text-lg text-accent font-medium">
            Plan your dream trip with personalized itineraries.
          </p>
        </div>

        {error && (
          <div className="mb-6 p-4 rounded-2xl border border-red-200 bg-red-50 text-red-700 flex items-center justify-between gap-3 fade-up">
            <span className="text-sm">⚠️ {error}</span>
            <button onClick={retry} className="text-sm underline font-medium whitespace-nowrap hover:text-red-900">
              Retry
            </button>
          </div>
        )}

        {loading && <LoadingScreen message={progress} />}

        {!loading && !itinerary && (
          <>
            {/* Form card */}
            <div className="card p-6 md:p-8 mb-10 max-w-4xl mx-auto">
              <TripForm onSubmit={handleSubmit} loading={loading} seedDestination={seed} />
            </div>

            {/* Recently created trip plans */}
            <div className="mt-2">
              <h2 className="text-xl md:text-2xl font-semibold text-center mb-6 text-gray-900">
                Recently Created Trip Plans
              </h2>
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
                {EXAMPLES.map((e) => (
                  <button
                    key={e.name}
                    onClick={() => setSeed(e.name)}
                    className="card p-4 text-left card-hover"
                  >
                    <div className="w-full h-32 rounded-lg bg-gradient-to-br from-purple-100 to-indigo-100 flex items-center justify-center text-4xl mb-3">
                      {e.emoji}
                    </div>
                    <div className="font-semibold text-sm text-gray-900 mb-2">
                      {e.name}
                    </div>
                    <div className="flex flex-wrap gap-1.5">
                      <span className="pill">{e.tag}</span>
                    </div>
                  </button>
                ))}
              </div>
              <p className="text-center text-sm text-muted mt-6">
                Don&apos;t see the right plan for you? We&apos;ve got you covered — tailor your plan above.
              </p>
            </div>
          </>
        )}

        {!loading && itinerary && (
          <div className="fade-up">
            <div className="flex items-center justify-between mb-4 no-print gap-3 flex-wrap">
              <div>
                <h2 className="text-2xl md:text-3xl font-bold text-gray-900">{itinerary.destination}</h2>
                <p className="text-sm text-muted">
                  {itinerary.days} days · {itinerary.travelers} traveller{itinerary.travelers > 1 ? "s" : ""} · {itinerary.currency}
                </p>
              </div>
              <button onClick={reset} className="btn-ghost text-sm">
                ← New trip
              </button>
            </div>
            <ItineraryView itinerary={itinerary} onUpdate={setItinerary} />
          </div>
        )}
      </div>

      <footer className="border-t border-border mt-12 py-10 text-center text-sm text-muted">
        <div className="max-w-6xl mx-auto px-4">
          <p className="font-bold text-text text-base">TripCraft</p>
          <p className="mt-1">Real places. Real travel times. Honest costs.</p>
          <p className="mt-3 text-xs">Costs are estimates. Travel times depend on Google Maps.</p>
        </div>
      </footer>
    </main>
  );
}
