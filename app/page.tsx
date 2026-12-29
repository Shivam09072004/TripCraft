"use client";
import { useState, useRef, useEffect } from "react";
import TripForm from "@/components/TripForm";
import LoadingScreen from "@/components/LoadingScreen";
import ItineraryView from "@/components/ItineraryView";
import { planTrip } from "@/lib/api";
import { TripInput, Itinerary } from "@/lib/types";

interface RecentPlan {
  id: string;
  title: string;
  days: number;
  destination: string;
  style: string;
  image: string;
  input: TripInput;
}

const RECENT_PLANS: RecentPlan[] = [
  {
    id: "1",
    title: "6 Days Adventure in Chile",
    days: 6,
    destination: "Chile",
    style: "Adventure and Outdoor",
    image: "https://images.unsplash.com/photo-1519681393784-d120267933ba?auto=format&fit=crop&w=600&q=80",
    input: { destination: "Chile", days: 6, budget: 1500, currency: "USD", travelers: 2, interests: ["Adventure", "Nature"], pace: "moderate" },
  },
  {
    id: "2",
    title: "4-Day Family-Friendly Trip in South Africa 🌴",
    days: 4,
    destination: "South Africa",
    style: "Family-Friendly",
    image: "https://images.unsplash.com/photo-1580060839134-75a5edca2e99?auto=format&fit=crop&w=600&q=80",
    input: { destination: "South Africa", days: 4, budget: 1200, currency: "USD", travelers: 4, interests: ["Family", "Nature"], pace: "relaxed" },
  },
  {
    id: "3",
    title: "5-Day Family-Friendly Trip to Egypt",
    days: 5,
    destination: "Egypt",
    style: "Family-Friendly",
    image: "https://images.unsplash.com/photo-1503177119275-0aa32b3a9368?auto=format&fit=crop&w=600&q=80",
    input: { destination: "Egypt", days: 5, budget: 1300, currency: "USD", travelers: 3, interests: ["History", "Family"], pace: "moderate" },
  },
  {
    id: "4",
    title: "5-Day Romantic Getaway in Cusco",
    days: 5,
    destination: "Cusco",
    style: "Romantic for Couples",
    image: "https://images.unsplash.com/photo-1526392060635-9d6019884377?auto=format&fit=crop&w=600&q=80",
    input: { destination: "Cusco, Peru", days: 5, budget: 1400, currency: "USD", travelers: 2, interests: ["History", "Local culture"], pace: "moderate" },
  },
  {
    id: "5",
    title: "3-Day Relaxing Trip to Jaffa",
    days: 3,
    destination: "Jaffa",
    style: "Relaxation",
    image: "https://images.unsplash.com/photo-1544551763-46a013bb70d5?auto=format&fit=crop&w=600&q=80",
    input: { destination: "Jaffa, Israel", days: 3, budget: 800, currency: "USD", travelers: 2, interests: ["Relaxation", "Food"], pace: "relaxed" },
  },
  {
    id: "6",
    title: "4 Days in Family-Friendly Zimbabwe",
    days: 4,
    destination: "Zimbabwe",
    style: "Family-Friendly",
    image: "https://images.unsplash.com/photo-1516426122078-c23e76319801?auto=format&fit=crop&w=600&q=80",
    input: { destination: "Zimbabwe", days: 4, budget: 1100, currency: "USD", travelers: 4, interests: ["Nature", "Family"], pace: "moderate" },
  },
  {
    id: "7",
    title: "5-Day Relaxation Trip in Poland",
    days: 5,
    destination: "Poland",
    style: "Relaxation",
    image: "https://images.unsplash.com/photo-1519197924294-4ba991a11128?auto=format&fit=crop&w=600&q=80",
    input: { destination: "Poland", days: 5, budget: 900, currency: "USD", travelers: 2, interests: ["Relaxation", "History"], pace: "relaxed" },
  },
  {
    id: "8",
    title: "4-Day Relaxation Trip in Miami",
    days: 4,
    destination: "Miami",
    style: "Relaxation",
    image: "https://images.unsplash.com/photo-1506966953602-c20cc11f75e3?auto=format&fit=crop&w=600&q=80",
    input: { destination: "Miami, USA", days: 4, budget: 1200, currency: "USD", travelers: 2, interests: ["Relaxation", "Nightlife"], pace: "moderate" },
  },
  {
    id: "9",
    title: "Family-Friendly Bangalore Urban Itinerary for 3 Days",
    days: 3,
    destination: "Bangalore Urban",
    style: "Family-Friendly",
    image: "https://images.unsplash.com/photo-1596176530529-78163a4f7af2?auto=format&fit=crop&w=600&q=80",
    input: { destination: "Bangalore Urban, Karnataka, India", days: 3, budget: 600, currency: "INR", travelers: 3, interests: ["Family", "Food"], pace: "moderate" },
  },
  {
    id: "10",
    title: "2-Day Family-Friendly Trip in Bangalore Urban",
    days: 2,
    destination: "Bangalore Urban",
    style: "Family-Friendly",
    image: "https://images.unsplash.com/photo-1582510003544-4d00b7f74220?auto=format&fit=crop&w=600&q=80",
    input: { destination: "Bangalore Urban, Karnataka, India", days: 2, budget: 500, currency: "INR", travelers: 2, interests: ["Family", "Local culture"], pace: "relaxed" },
  },
  {
    id: "11",
    title: "1 Day Trip to Manilla with Family-Friendly Activities",
    days: 1,
    destination: "Manilla",
    style: "Family-Friendly",
    image: "https://images.unsplash.com/photo-1518509562904-e7ef99cdcc86?auto=format&fit=crop&w=600&q=80",
    input: { destination: "Manila, Philippines", days: 1, budget: 300, currency: "USD", travelers: 2, interests: ["Family", "History"], pace: "moderate" },
  },
  {
    id: "12",
    title: "2-Day Family-Friendly Trip to Manilla 🌴",
    days: 2,
    destination: "Manilla",
    style: "Family-Friendly",
    image: "https://images.unsplash.com/photo-1518509562904-e7ef99cdcc86?auto=format&fit=crop&w=600&q=80",
    input: { destination: "Manila, Philippines", days: 2, budget: 450, currency: "USD", travelers: 3, interests: ["Family", "Food"], pace: "moderate" },
  },
];

export default function Home() {
  const [loading, setLoading] = useState(false);
  const [progress, setProgress] = useState("");
  const [error, setError] = useState("");
  const [itinerary, setItinerary] = useState<Itinerary | null>(null);
  const [seedInput, setSeedInput] = useState<Partial<TripInput> | undefined>();

  async function handleSubmit(input: TripInput) {
    setLoading(true);
    setError("");
    setProgress("Starting...");
    try {
      const it = await planTrip(input, (m) => setProgress(m));
      setItinerary(it);
      window.scrollTo({ top: 0, behavior: "smooth" });
    } catch (e: any) {
      setError(e.message || "Something went wrong. Please retry.");
    } finally {
      setLoading(false);
    }
  }

  function reset() {
    setItinerary(null);
    setError("");
    setSeedInput(undefined);
  }

  function handleSelectRecent(plan: RecentPlan) {
    setSeedInput(plan.input);
    setItinerary(null);
    setError("");
    window.scrollTo({ top: 0, behavior: "smooth" });
  }

  return (
    <main className="min-h-screen bg-white text-text">
      {/* Top centered container */}
      <div className="max-w-3xl mx-auto px-4 pt-10 pb-20">
        {/* Header */}
        <div className="text-center mb-8">
          <h1 className="text-3xl md:text-4xl font-bold tracking-tight text-gray-900">
            AI Trip Planner <span className="inline-block">🌴</span>
          </h1>
          <p className="text-sm md:text-base text-purple-700 mt-1.5 font-medium">
            Plan your dream trip with personalized itineraries.
          </p>
        </div>

        {/* Error banner */}
        {error && (
          <div className="mb-6 p-4 rounded-xl border border-red-200 bg-red-50 text-red-700 flex items-center justify-between gap-3 text-sm">
            <span>⚠️ {error}</span>
            <button onClick={() => setError("")} className="underline font-medium">
              Dismiss
            </button>
          </div>
        )}

        {loading && (
          <div className="card p-8 mb-8">
            <LoadingScreen message={progress} />
          </div>
        )}

        {!loading && !itinerary && (
          <>
            {/* Search / Form bar */}
            <div className="mb-10">
              <TripForm
                onSubmit={handleSubmit}
                loading={loading}
                seedDestination={seedInput?.destination}
                seedDays={seedInput?.days}
                seedStyle={seedInput?.interests?.[0]}
              />
            </div>

            {/* Recently Created Trip Plans Card */}
            <div className="border border-gray-200 rounded-2xl bg-white shadow-sm p-5 md:p-7">
              <h2 className="text-xl md:text-2xl font-semibold text-center text-gray-900 mb-6">
                Recently Created Trip Plans
              </h2>

              <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 gap-4">
                {RECENT_PLANS.map((plan) => (
                  <button
                    key={plan.id}
                    onClick={() => handleSelectRecent(plan)}
                    className="group text-left border border-gray-200 rounded-xl overflow-hidden bg-white hover:shadow-md hover:border-purple-300 transition flex flex-col"
                  >
                    <div className="aspect-[4/3] w-full overflow-hidden bg-gray-100">
                      <img
                        src={plan.image}
                        alt={plan.title}
                        className="w-full h-full object-cover group-hover:scale-105 transition duration-300"
                        loading="lazy"
                      />
                    </div>
                    <div className="p-3 flex flex-col flex-1">
                      <h3 className="text-xs font-semibold text-gray-900 leading-snug line-clamp-2 mb-2">
                        {plan.title}
                      </h3>
                      <div className="mt-auto flex flex-wrap gap-1.5">
                        <span className="text-[11px] px-2 py-0.5 rounded-full bg-gray-100 text-gray-700 font-medium">
                          {plan.days} {plan.days === 1 ? "day" : "days"}
                        </span>
                        <span className="text-[11px] px-2 py-0.5 rounded-full bg-gray-100 text-gray-700 font-medium truncate max-w-[100px]">
                          {plan.destination}
                        </span>
                      </div>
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
    </main>
  );
}