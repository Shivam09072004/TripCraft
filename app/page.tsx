"use client";
import { useState } from "react";
import TripForm from "@/components/TripForm";
import LoadingScreen from "@/components/LoadingScreen";
import ItineraryView from "@/components/ItineraryView";
import { planTrip } from "@/lib/api";
import { TripInput, Itinerary } from "@/lib/types";

const EXAMPLES = [
  { name: "Kyoto, Japan", emoji: "🗾", tag: "Culture & temples", gradient: "from-rose-100 to-orange-100" },
  { name: "Lisbon, Portugal", emoji: "🇵🇹", tag: "Food & trams", gradient: "from-amber-100 to-yellow-100" },
  { name: "Reykjavik, Iceland", emoji: "🇮🇸", tag: "Nature & aurora", gradient: "from-sky-100 to-indigo-100" },
  { name: "Marrakech, Morocco", emoji: "🇲🇦", tag: "Markets & riads", gradient: "from-orange-100 to-red-100" },
  { name: "Buenos Aires, Argentina", emoji: "🇦🇷", tag: "Tango & steak", gradient: "from-violet-100 to-fuchsia-100" },
  { name: "Queenstown, New Zealand", emoji: "🇳🇿", tag: "Adventure & lakes", gradient: "from-emerald-100 to-teal-100" },
];

const FEATURES = [
  { icon: "🗺️", title: "Real places", desc: "Every stop comes from Google Maps. No made-up spots.", color: "bg-blue-50 text-blue-600" },
  { icon: "⏱️", title: "Real travel times", desc: "Drive or walk times between stops, from Google.", color: "bg-amber-50 text-amber-600" },
  { icon: "💰", title: "Honest costs", desc: "Totals calculated in code, marked as estimates.", color: "bg-emerald-50 text-emerald-600" },
  { icon: "✏️", title: "Edit freely", desc: "Reorder, remove, add or replace any stop.", color: "bg-violet-50 text-violet-600" },
];

const STEPS = [
  { n: "1", title: "Tell us where", desc: "Pick a destination, dates, and vibe." },
  { n: "2", title: "AI builds it", desc: "Real places + real travel times." },
  { n: "3", title: "Make it yours", desc: "Edit stops, then export PDF or calendar." },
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
        {/* Decorative blobs */}
        <div className="absolute -top-24 -right-24 w-96 h-96 rounded-full bg-accent/10 blur-3xl" />
        <div className="absolute -bottom-32 -left-24 w-96 h-96 rounded-full bg-amber-200/30 blur-3xl" />
        <div className="absolute top-10 right-10 text-6xl opacity-20 float">✈️</div>
        <div className="absolute bottom-10 left-10 text-5xl opacity-20 float-slow">🌍</div>
        <div className="absolute top-1/2 right-1/4 text-4xl opacity-10 float">🧳</div>

        <div className="max-w-6xl mx-auto px-4 py-16 md:py-24 relative">
          <div className="max-w-3xl fade-up">
            <span className="inline-flex items-center gap-2 text-xs font-semibold tracking-wider uppercase text-accent mb-4 px-4 py-1.5 rounded-full bg-white/70 border border-accent/20 shadow-sm">
              ✨ AI Travel Planner
            </span>
            <h1 className="text-4xl md:text-6xl font-bold leading-[1.1] tracking-tight">
              Plan a trip you will
              <span className="text-accent"> actually love.</span>
            </h1>
            <p className="text-muted mt-6 text-lg md:text-xl leading-relaxed max-w-2xl">
              TripCraft builds a day-by-day itinerary using real places and real travel times from Google Maps. No fake reviews, no made-up spots.
            </p>
            <div className="mt-8 flex flex-wrap gap-3 text-sm">
              <span className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-white/70 border border-border text-muted">
                <span className="text-emerald-500">✓</span> Free to use
              </span>
              <span className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-white/70 border border-border text-muted">
                <span className="text-emerald-500">✓</span> Real Google Maps data
              </span>
              <span className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-white/70 border border-border text-muted">
                <span className="text-emerald-500">✓</span> Edit & export
              </span>
            </div>
            {/* Trust row */}
            <div className="mt-8 flex items-center gap-4 text-xs text-muted">
              <div className="flex -space-x-2">
                <div className="w-7 h-7 rounded-full bg-accent/20 border-2 border-white flex items-center justify-center text-xs">🧑</div>
                <div className="w-7 h-7 rounded-full bg-amber-200 border-2 border-white flex items-center justify-center text-xs">👩</div>
                <div className="w-7 h-7 rounded-full bg-emerald-200 border-2 border-white flex items-center justify-center text-xs">🧔</div>
              </div>
              <span>Loved by travellers planning real trips</span>
            </div>
          </div>
        </div>
      </section>

      <div className="max-w-6xl mx-auto px-4 py-10 md:py-14">
        {error && (
          <div className="mb-6 p-4 rounded-2xl border border-red-200 bg-red-50 text-red-700 flex items-center justify-between gap-3 fade-up shadow-sm">
            <span className="text-sm">⚠️ {error}</span>
            <button onClick={retry} className="text-sm underline font-medium whitespace-nowrap hover:text-red-900">
              Retry
            </button>
          </div>
        )}

        {loading && <LoadingScreen message={progress} />}

        {!loading && !itinerary && (
          <>
            {/* How it works */}
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-10">
              {STEPS.map((s) => (
                <div key={s.n} className="card p-5 flex items-start gap-3 card-hover">
                  <div className="w-9 h-9 rounded-full bg-accent text-white flex items-center justify-center font-bold text-sm shadow-md shrink-0">
                    {s.n}
                  </div>
                  <div>
                    <div className="font-semibold text-sm">{s.title}</div>
                    <div className="text-xs text-muted mt-1 leading-relaxed">{s.desc}</div>
                  </div>
                </div>
              ))}
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 mb-10">
              <div className="lg:col-span-2 card p-6 md:p-8 card-hover relative overflow-hidden">
                <div className="absolute top-0 right-0 w-40 h-40 bg-accent/5 rounded-full blur-2xl -mr-10 -mt-10" />
                <div className="relative">
                  <h2 className="text-2xl font-semibold mb-1">Build your trip</h2>
                  <p className="text-sm text-muted mb-6">Three quick steps. Takes about a minute.</p>
                  <TripForm onSubmit={handleSubmit} loading={loading} seedDestination={seed} />
                </div>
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
                <div className="card p-6 text-sm text-muted space-y-2.5">
                  <p className="flex items-start gap-2"><span>💸</span><span>Costs are estimates per person.</span></p>
                  <p className="flex items-start gap-2"><span>🚗</span><span>Travel times are real, from Google Maps.</span></p>
                  <p className="flex items-start gap-2"><span>📄</span><span>Export to PDF or calendar when done.</span></p>
                  <p className="flex items-start gap-2"><span>✏️</span><span>Edit any stop after planning.</span></p>
                </div>
              </aside>
            </div>

            {/* Features */}
            <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-10">
              {FEATURES.map((f) => (
                <div key={f.title} className="card p-5 text-center card-hover">
                  <div className={`w-12 h-12 mx-auto rounded-2xl flex items-center justify-center text-2xl mb-3 ${f.color}`}>
                    {f.icon}
                  </div>
                  <div className="font-semibold text-sm mb-1">{f.title}</div>
                  <div className="text-xs text-muted leading-relaxed">{f.desc}</div>
                </div>
              ))}
            </div>

            {/* Example destinations showcase */}
            <div className="card p-6 md:p-8">
              <div className="flex items-center justify-between mb-5">
                <div>
                  <h3 className="text-lg font-semibold">Popular destinations</h3>
                  <p className="text-xs text-muted mt-0.5">Click one to pre-fill your trip.</p>
                </div>
              </div>
              <div className="grid grid-cols-2 md:grid-cols-3 gap-3">
                {EXAMPLES.map((e) => (
                  <button
                    key={e.name}
                    onClick={() => setSeed(e.name)}
                    className={`flex items-center gap-3 p-4 rounded-2xl border border-border hover:border-accent hover:shadow-md transition text-left bg-gradient-to-br ${e.gradient}`}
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