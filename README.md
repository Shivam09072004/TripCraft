# TripCraft

AI travel planner. Builds a day-by-day itinerary using real places and real travel times from Google Maps.

## Stack

- Frontend: Next.js (App Router), TypeScript, Tailwind CSS
- Backend: Python, FastAPI, Pydantic
- LLM: OpenAI-compatible (tool calling). Defaults to the free flm.stonech.at service when no key is set.
- Maps: Google Maps (Places + Distance Matrix + Maps JavaScript)
- Hosting: Vercel (frontend + serverless Python backend)

## Features

1. Trip form: destination, days (1-14), budget with currency, travellers, interests, travel pace.
2. LLM builds a day-by-day itinerary. It calls Google Maps tools to find real attractions and real travel times. It never invents places or times.
3. Itinerary editor: reorder, remove, add and replace stops. Travel time and cost are recalculated.
4. Daily and total cost, marked as estimates, with a warning when over budget. Totals are calculated in code, not by the LLM.
5. Map showing each day's stops.
6. Export to PDF (print) and calendar (.ics).
7. Form validation and clear messages for LLM or Maps errors, timeouts and rate limits.

## Setup

### Prerequisites

- Node.js 20+
- Python 3.11+
- An OpenAI API key (or any OpenAI-compatible endpoint)
- A Google Maps API key (server key + browser key)

### 1. Clone

```bash
git clone https://github.com/Shivam09072004/TripCraft.git
cd TripCraft
```

### 2. Environment variables

Copy `.env.example` to `.env` and fill in the keys:

```bash
cp .env.example .env
```

Variables:

- `OPENAI_API_KEY` — your LLM key
- `OPENAI_MODEL` — model name (default `gpt-4o-mini`)
- `OPENAI_BASE_URL` — optional, for an OpenAI-compatible endpoint (e.g. Ollama)
- `GOOGLE_MAPS_SERVER_KEY` — server key for Places + Distance Matrix
- `NEXT_PUBLIC_GOOGLE_MAPS_BROWSER_KEY` — browser key for the map (restrict by domain)
- `RATE_LIMIT_PER_MIN` — optional, default 10

### 3. Backend

```bash
cd api
pip install -r ../requirements.txt
uvicorn index:app --reload --port 8000
```

### 4. Frontend

```bash
npm install
npm run dev
```

Open http://localhost:3000.

### 5. Tests

```bash
cd api
python -m pytest -v
```

Frontend build check:

```bash
npm run build
```

## Deploy to Vercel

```bash
npm i -g vercel
vercel login
vercel
```

Set the environment variables in the Vercel project dashboard (or via `vercel env add`):

- `OPENAI_API_KEY`
- `OPENAI_MODEL`
- `GOOGLE_MAPS_SERVER_KEY`
- `NEXT_PUBLIC_GOOGLE_MAPS_BROWSER_KEY`
- `RATE_LIMIT_PER_MIN`

The FastAPI backend is deployed as a serverless function under `/api` via `vercel.json`.

## Screenshots

Add screenshots to `docs/` and reference them here:

- `docs/home.png` — home page with form
- `docs/itinerary.png` — day tabs and timeline
- `docs/map.png` — map view

## Limitations

- Costs are estimates, not exact prices.
- Travel times depend on Google Maps availability and may vary.
- LLM output quality depends on the configured model.
- Rate limiting is in-memory and resets per serverless instance.
- Google Maps key is required for real places (free tier available at Google Cloud Console).
- No user accounts or saved trips yet.
- PDF export uses the browser print dialog.
