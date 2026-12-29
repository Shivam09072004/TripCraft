"use client";
export default function LoadingScreen({ message }: { message: string }) {
  return (
    <div className="flex flex-col items-center justify-center py-20 text-center">
      <div className="relative w-16 h-16 mb-6">
        <div className="absolute inset-0 border-4 border-accent-soft rounded-full" />
        <div className="absolute inset-0 border-4 border-transparent border-t-accent rounded-full animate-spin" />
        <div className="absolute inset-0 flex items-center justify-center text-2xl">✈️</div>
      </div>
      <p className="text-lg font-semibold">{message || "Planning your trip..."}</p>
      <p className="text-sm text-muted mt-2 max-w-sm">
        Finding real places and travel times. This can take up to a minute.
      </p>
      <div className="mt-6 w-64 h-1.5 bg-border rounded-full overflow-hidden">
        <div className="h-full bg-accent rounded-full animate-pulse" style={{ width: "60%" }} />
      </div>
    </div>
  );
}
