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
    if (scriptLoaded) { resolve(); return; }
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
        map.fitBounds(bounds);
      })
      .catch((e) => setError(e.message));
    return () => { cancelled = true; };
  }, [stops, apiKey]);

  if (error) {
    return <div className="rounded-lg border border-border p-4 text-sm text-muted">{error}</div>;
  }
  return <div ref={ref} className="w-full h-64 md:h-96 rounded-2xl border border-border shadow-md" aria-label={`Map for day ${day}`} />;
}
