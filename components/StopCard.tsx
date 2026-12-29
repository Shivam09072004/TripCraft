"use client";
import { Stop } from "@/lib/types";

const TYPE_META: Record<string, { label: string; icon: string; color: string }> = {
  attraction: { label: "Attraction", icon: "🏛️", color: "bg-blue-50 text-blue-700" },
  food: { label: "Food", icon: "🍽️", color: "bg-orange-50 text-orange-700" },
  hotel: { label: "Hotel", icon: "🏨", color: "bg-purple-50 text-purple-700" },
  transport: { label: "Transport", icon: "🚆", color: "bg-gray-100 text-gray-700" },
  shopping: { label: "Shopping", icon: "🛍️", color: "bg-pink-50 text-pink-700" },
  other: { label: "Stop", icon: "📍", color: "bg-gray-100 text-gray-700" },
};

export default function StopCard({
  stop,
  index,
  onMoveUp,
  onMoveDown,
  onRemove,
  onReplace,
  isFirst,
  isLast,
}: {
  stop: Stop;
  index: number;
  onMoveUp: () => void;
  onMoveDown: () => void;
  onRemove: () => void;
  onReplace: () => void;
  isFirst: boolean;
  isLast: boolean;
}) {
  const meta = TYPE_META[stop.type] || TYPE_META.other;

  return (
    <div className="card p-4 hover:shadow-md transition group relative">
      <div className="flex items-start gap-3">
        <div className="flex flex-col items-center">
          <div className="w-9 h-9 rounded-full bg-accent text-white flex items-center justify-center font-bold text-sm shadow-md ring-4 ring-accent-soft/60">
            {index + 1}
          </div>
          {!isLast && <div className="w-0.5 h-6 bg-border mt-1" />}
        </div>

        <div className="flex-1 min-w-0">
          <div className="flex items-center gap-2 flex-wrap">
            <span className={`text-xs px-2 py-0.5 rounded-full font-medium ${meta.color}`}>
              {meta.icon} {meta.label}
            </span>
          </div>
          <h4 className="font-semibold mt-1.5 truncate">{stop.name}</h4>
          {stop.address && (
            <p className="text-xs text-muted mt-0.5 truncate">📍 {stop.address}</p>
          )}
          {stop.notes && (
            <p className="text-sm mt-2 text-text/80 leading-relaxed">{stop.notes}</p>
          )}
        </div>

        <div className="text-right text-sm shrink-0">
          <div className="text-muted text-xs flex items-center justify-end gap-1">
            <span>⏱</span>
            <span>{stop.duration_min} min</span>
          </div>
          <div className="font-bold mt-1">{stop.cost.toFixed(2)}</div>
        </div>
      </div>

      <div className="flex flex-wrap items-center gap-2 mt-3 text-xs text-muted pl-12">
        {index > 0 && (
          <span className="px-2.5 py-1 bg-bg rounded-full border border-border/60">
            🚗 {stop.travel_time_min} min · {stop.travel_distance_km} km
          </span>
        )}

        <div className="ml-auto flex gap-1 no-print opacity-70 group-hover:opacity-100 transition">
          <button
            onClick={onMoveUp}
            disabled={isFirst}
            className="px-2 py-1 rounded-lg border border-border disabled:opacity-30 hover:border-accent hover:text-accent transition"
            aria-label="Move up"
          >
            ↑
          </button>
          <button
            onClick={onMoveDown}
            disabled={isLast}
            className="px-2 py-1 rounded-lg border border-border disabled:opacity-30 hover:border-accent hover:text-accent transition"
            aria-label="Move down"
          >
            ↓
          </button>
          <button
            onClick={onReplace}
            className="px-2 py-1 rounded-lg border border-border text-muted hover:border-accent hover:text-accent transition"
            aria-label="Replace"
          >
            Replace
          </button>
          <button
            onClick={onRemove}
            className="px-2 py-1 rounded-lg border border-red-200 text-red-600 hover:bg-red-50 transition"
            aria-label="Remove"
          >
            Remove
          </button>
        </div>
      </div>
    </div>
  );
}