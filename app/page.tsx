"use client";
import { useState } from "react";
import TripForm from "@/components/TripForm";
import LoadingScreen from "@/components/LoadingScreen";
import ItineraryView from "@/components/ItineraryView";
import { planTrip } from "@/lib/api";
import { TripInput, Itinerary } from "@/lib/types";

const EXAMPLES = ["Kyoto, Japan", "Lisbon, Portugal", "Reykjavik, Iceland", "Marrakech, Morocco"];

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
  }

  return (
    <main className="max-w-6xl mx-auto px-4 py-10">
      <header className="mb-8">
        <h1 className="text-4xl font-bold">TripCraft</h1>
        <p className="text-muted mt-2 text-lg">Plan a day-by-day trip with real places and real travel times.</p>
      </header>

      {error && (
        <div className="mb-6 p-4 rounded-lg border border-red-200 bg-red-50 text-red-700 flex items-center justify-between">
          <span>{error}</span>
          <button onClick={() => setError("")} className="text-sm underline">Dismiss</button>
        </div>
      )}

      {loading && <LoadingScreen message={progress} />}

      {!loading && !itinerary && (
        <>
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
            <div className="lg:col-span-2 bg-card border border-border rounded-2xl p-6 shadow-sm">
              <TripForm onSubmit={handleSubmit} loading={loading} seedDestination={seed} />
            </div>
            <aside className="space-y-4">
              <div className="bg-card border border-border rounded-2xl p-6">
                <h3 className="font-semibold mb-3">Try an example</h3>
                <div className="flex flex-wrap gap-2">
                  {EXAMPLES.map((e) => (
                    <button
                      key={e}
                      onClick={() => setSeed(e)}
                      className="px-3 py-1.5 rounded-full border border-border text-sm text-muted hover:border-accent"
                    >
                      {e}
                    </button>
                  ))}
                </div>

              </div>
              <div className="bg-card border border-border rounded-2xl p-6 text-sm text-muted">
                <p>Costs are estimates. Travel times are real, from Google Maps.</p>
              </div>
            </aside>
          </div>
        </>
      )}

      {!loading && itinerary && (
        <div>
          <div className="flex items-center justify-between mb-4 no-print">
            <h2 className="text-2xl font-bold">{itinerary.destination}</h2>
            <button onClick={reset} className="px-3 py-2 rounded-lg border border-border text-sm">New trip</button>
          </div>
          <ItineraryView itinerary={itinerary} onUpdate={setItinerary} />
        </div>
      )}
    </main>
  );
}
