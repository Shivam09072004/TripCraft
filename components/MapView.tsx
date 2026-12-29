"use client";
import { useEffect, useRef, useState } from "react";
import { Stop } from "@/lib/types";

declare global {
  interface Window {
    google?: any;
  }
}

let scriptLoaded = false;
let scriptLoading = false;
const callbacks: (() => void)[] = [];

function loadMapsScript(apiKey: string): Promise<void> {
  return new Promise((resolve, reject) => {
    if (window.google && window.google.maps) {
      resolve();
      return;
    }
    if (scriptLoaded) {
      resolve();
      return;
    }
    callbacks.push(resolve);
    if (scriptLoading) return;
    scriptLoading = true;
    const s = document.createElement("script");
    s.src = `https://maps.googleapis.com/maps/api/js?key=${apiKey}`;
    s.async = true;
    s.defer = true;
    s.onload = () => {
      scriptLoaded = true;
      callbacks.forEach((cb) => cb());
      callbacks.length = 0;
    };
    s.onerror = () => reject(new Error("Failed to load Google Maps."));
    document.head.appendChild(s);
  });
}

export default function MapView({ stops, day }: { stops: Stop[]; day: number }) {
  const ref = useRef<HTMLDivElement>(null);
  const [error, setError] = useState<string | null>(null);
  const [ready, setReady] = useState(false);
  const apiKey = process.env.NEXT_PUBLIC_GOOGLE_MAPS_BROWSER_KEY || "";

  useEffect(() => {
    if (!apiKey) {
      setError("Map key missing. Add NEXT_PUBLIC_GOOGLE_MAPS_BROWSER_KEY.");
      return;
    }
    let cancelled = false;
    loadMapsScript(apiKey)
      .then(() => {
        if (cancelled || !ref.current || !window.google) return;
        const g = window.google.maps;
        const valid = stops.filter((s) => s.lat && s.lng);
        if (valid.length === 0) {
          setError("No coordinates to show.");
          return;
        }

        const map = new g.Map(ref.current, {
          zoom: 12,
          center: { lat: valid[0].lat, lng: valid[0].lng },
          mapTypeControl: false,
          streetViewControl: false,
          fullscreenControl: true,
          styles: [
            { featureType: "poi", elementType: "labels", stylers: [{ visibility: "off" }] },
          ],
        });

        const bounds = new g.LatLngBounds();

        valid.forEach((s, i) => {
          const marker = new g.Marker({
            position: { lat: s.lat, lng: s.lng },
            map,
            label: String(i + 1),
            title: s.name,
          });
          bounds.extend(marker.getPosition());
        });

        // Draw a subtle path between stops
        if (valid.length > 1) {
          const path = new g.Polyline({
            path: valid.map((s) => ({ lat: s.lat, lng: s.lng })),
            geodesic: true,
            strokeColor: "#e86a3a",
            strokeOpacity: 0.7,
            strokeWeight: 3,
            map,
          });
          // keep reference alive implicitly via closure
          void path;
        }

        map.fitBounds(bounds);
        setReady(true);
      })
      .catch((e) => setError(e.message));

    return () => {
      cancelled = true;
    };
  }, [stops, apiKey]);

  if (error) {
    return (
      <div className="rounded-2xl border border-border p-5 text-sm text-muted bg-white">
        🗺️ {error}
      </div>
    );
  }

  return (
    <div className="relative">
      <div
        ref={ref}
        className="w-full h-64 md:h-96 rounded-2xl border border-border shadow-md overflow-hidden bg-bg"
        aria-label={`Map for day ${day}`}
      />
      {!ready && (
        <div className="absolute inset-0 rounded-2xl bg-white/70 backdrop-blur-sm flex items-center justify-center text-sm text-muted">
          Loading map...
        </div>
      )}
    </div>
  );
}