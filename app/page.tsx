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

const FEATURES = [
  { icon: "🗺️", title: "Real places", desc: "Every stop comes from Google Maps. No made-up spots." },
  { icon: "⏱️", title: "Real travel times", desc: "Drive or walk times between stops, from Google." },
  { icon: "💰", title: "Honest costs", desc: "Totals calculated in code, marked as estimates." },
  { icon: "✏️", title: "Edit freely", desc: "Reorder, remove, add or replace any stop." },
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
      <section className="gradient-hero border-b border-border relative overflow-hidden">
        <div className="absolute top-10 right-10 text-6xl opacity-20 float">✈️</div>
        <div className="absolute bottom-10 left-10 text-5xl opacity-20 float-slow">🌍</div>
        <div className="absolute top-1/2 right-1/4 text-4xl opacity-10 float">🧳</div>
        <div className="max-w-6xl mx-auto px-4 py-14 md:py-20 relative">
          <div className="max-w-2xl fade-up">
            <span className="inline-block text-xs font-semibold tracking-wider uppercase text-accent mb-3 px-3 py-1 rounded-full bg-accent-soft">
              ✨ AI Travel Planner
            </span>
            <h1 className="text-4xl md:text-6xl font-bold leading-tight tracking-tight">
              Plan a trip you will
              <span className="text-accent"> actually love.</span>
            </h1>
            <p className="text-muted mt-5 text-lg md:text-xl leading-relaxed">
              TripCraft builds a day-by-day itinerary using real places and real travel times from Google Maps. No fake reviews, no made-up spots.
            </p>
            <div className="mt-6 flex flex-wrap gap-3 text-sm text-muted">
              <span className="flex items-center gap-1.5">✓ Free to use</span>
              <span className="flex items-center gap-1.5">✓ Real Google Maps data</span>
              <span className="flex items-center gap-1.5">✓ Edit & export</span>
            </div>
          </div>
        </div>
      </section>

      <div className="max-w-6xl mx-auto px-4 py-8 md:py-12">
        {error && (
          <div className="mb-6 p-4 rounded-xl border border-red-200 bg-red-50 text-red-700 flex items-center justify-between gap-3 fade-up">
            <span className="text-sm">{error}</span>
            <button onClick={retry} className="text-sm underline font-medium whitespace-nowrap">
              Retry
            </button>
          </div>
        )}

        {loading && <LoadingScreen message={progress} />}

        {!loading && !itinerary && (
          <>
            <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 mb-10">
              <div className="lg:col-span-2 card p-6 md:p-8 card-hover">
                <h2 className="text-2xl font-semibold mb-1">Build your trip</h2>
                <p className="text-sm text-muted mb-6">Three quick steps. Takes about a minute.</p>
                <TripForm onSubmit={handleSubmit} loading={loading} seedDestination={seed} />
              </div>
              <aside className="space-y-4">
                <div className="card p-6">
                  <h3 className="font-semibold mb-3 flex items-center gap-2">💡 Try an example</h3>
                  <div className="flex flex-wrap gap-2">
                    {EXAMPLES.map((e) => (
                      <button
                        key={e.name}
                        onClick={() => setSeed(e.name)}
                        className="chip flex items-center gap-1.5 text-xs"
                      >
                        <span>{e.emoji}</span>
                        <span>{e.name}</span>
                      </button>
                    ))}
                  </div>
                </div>
                <div className="card p-6 text-sm text-muted space-y-2">
                  <p>💸 Costs are estimates per person.</p>
                  <p>🚗 Travel times are real, from Google Maps.</p>
                  <p>📄 Export to PDF or calendar when done.</p>
                  <p>✏️ Edit any stop after planning.</p>
                </div>
              </aside>
            </div>

            {/* Features */}
            <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-10">
              {FEATURES.map((f) => (
                <div key={f.title} className="card p-5 text-center card-hover">
                  <div className="text-3xl mb-2">{f.icon}</div>
                  <div className="font-semibold text-sm mb-1">{f.title}</div>
                  <div className="text-xs text-muted leading-relaxed">{f.desc}</div>
                </div>
              ))}
            </div>

            {/* Example destinations showcase */}
            <div className="card p-6 md:p-8">
              <h3 className="text-lg font-semibold mb-4">Popular destinations</h3>
              <div className="grid grid-cols-2 md:grid-cols-3 gap-3">
                {EXAMPLES.map((e) => (
                  <button
                    key={e.name}
                    onClick={() => setSeed(e.name)}
                    className="flex items-center gap-3 p-3 rounded-xl border border-border hover:border-accent hover:bg-accent-soft transition text-left"
                  >
                    <span className="text-2xl">{e.emoji}</span>
                    <div>
                      <div className="font-medium text-sm">{e.name}</div>
                      <div className="text-xs text-muted">{e.tag}</div>
                    </div>
                  </button>
                ))}
              </div>
            </div>
          </>
        )}

        {!loading && itinerary && (
          <div className="fade-up">
            <div className="flex items-center justify-between mb-4 no-print gap-3 flex-wrap">
              <div>
                <h2 className="text-2xl md:text-3xl font-bold">{itinerary.destination}</h2>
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

      <footer className="border-t border-border mt-12 py-8 text-center text-sm text-muted">
        <div className="max-w-6xl mx-auto px-4">
          <p className="font-semibold text-text">TripCraft</p>
          <p className="mt-1">Real places. Real travel times. Honest costs.</p>
          <p className="mt-2 text-xs">Costs are estimates. Travel times depend on Google Maps.</p>
        </div>
      </footer>
    </main>
  );
}
