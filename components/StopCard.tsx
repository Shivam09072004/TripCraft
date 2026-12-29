"use client";
import { Stop } from "@/lib/types";

const TYPE_LABEL: Record<string, string> = {
  attraction: "Attraction",
  food: "Food",
  hotel: "Hotel",
  transport: "Transport",
  other: "Stop",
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
  return (
    <div className="card p-4">
      <div className="flex items-start justify-between gap-3">
        <div className="flex-1">
          <div className="flex items-center gap-2">
            <span className="text-xs font-semibold text-muted">#{index + 1}</span>
            <span className="text-xs px-2 py-0.5 rounded-full bg-accent-soft text-accent">{TYPE_LABEL[stop.type] || "Stop"}</span>
          </div>
          <h4 className="font-semibold mt-1">{stop.name}</h4>
          {stop.address && <p className="text-sm text-muted">{stop.address}</p>}
          {stop.notes && <p className="text-sm mt-1">{stop.notes}</p>}
        </div>
        <div className="text-right text-sm">
          <div>{stop.duration_min} min</div>
          <div className="font-medium">{stop.cost.toFixed(2)}</div>
        </div>
      </div>
      <div className="flex flex-wrap items-center gap-2 mt-3 text-xs text-muted">
        {index > 0 && (
          <span className="px-2 py-1 bg-bg rounded">
            Travel: {stop.travel_time_min} min · {stop.travel_distance_km} km
          </span>
        )}
        <div className="ml-auto flex gap-1 no-print">
          <button onClick={onMoveUp} disabled={isFirst} className="px-2 py-1 rounded border border-border disabled:opacity-40" aria-label="Move up">↑</button>
          <button onClick={onMoveDown} disabled={isLast} className="px-2 py-1 rounded border border-border disabled:opacity-40" aria-label="Move down">↓</button>
          <button onClick={onRemove} className="px-2 py-1 rounded border border-red-200 text-red-600" aria-label="Remove">Remove</button>
          <button onClick={onReplace} className="px-2 py-1 rounded border border-border text-muted" aria-label="Replace">Replace</button>
        </div>
      </div>
    </div>
  );
}
