"use client";
export default function LoadingScreen({ message }: { message: string }) {
  return (
    <div className="flex flex-col items-center justify-center py-16 text-center">
      <div className="w-12 h-12 border-4 border-accent-soft border-t-accent rounded-full animate-spin mb-6" />
      <p className="text-lg font-medium">{message || "Planning your trip..."}</p>
      <p className="text-sm text-muted mt-2">This can take up to a minute.</p>
    </div>
  );
}
