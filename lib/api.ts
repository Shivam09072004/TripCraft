import { TripInput, Itinerary } from "./types";

export async function planTrip(
  input: TripInput,
  onProgress: (msg: string) => void
): Promise<Itinerary> {
  const res = await fetch("/api/plan", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(input),
  });
  if (!res.ok) {
    const text = await res.text();
    throw new Error(text || `Request failed (${res.status})`);
  }
  const reader = res.body?.getReader();
  if (!reader) throw new Error("No response stream.");
  const r = reader;
  const decoder = new TextDecoder();
  let buffer = "";
  return new Promise<Itinerary>((resolve, reject) => {
    function pump() {
      r
        .read()
        .then(({ done, value }) => {
          if (done) {
            reject(new Error("Stream ended without result."));
            return;
          }
          buffer += decoder.decode(value, { stream: true });
          const parts = buffer.split("\n\n");
          buffer = parts.pop() || "";
          for (const part of parts) {
            const lines = part.split("\n");
            let event = "message";
            let data = "";
            for (const line of lines) {
              if (line.startsWith("event:")) event = line.slice(6).trim();
              else if (line.startsWith("data:")) data += line.slice(5).trim();
            }
            if (!data) continue;
            try {
              const json = JSON.parse(data);
              if (event === "progress") onProgress(json.message);
              else if (event === "result") resolve(json as Itinerary);
              else if (event === "error") reject(new Error(json.message));
            } catch {
              // ignore parse errors
            }
          }
          pump();
        })
        .catch(reject);
    }
    pump();
  });
}

export async function recalcDay(stops: any[], mode = "driving") {
  const res = await fetch("/api/recalc", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ stops, mode }),
  });
  if (!res.ok) throw new Error(await res.text());
  return res.json();
}

export async function searchPlaces(query: string, location?: string) {
  const res = await fetch("/api/search-places", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ query, location }),
  });
  if (!res.ok) throw new Error(await res.text());
  return res.json();
}
