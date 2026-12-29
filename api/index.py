import os
import sys
import json
import time
import asyncio
from collections import defaultdict, deque
from fastapi import FastAPI, Request, HTTPException
from fastapi.middleware.cors import CORSMiddleware
from fastapi.responses import StreamingResponse, JSONResponse
from pydantic import ValidationError

# ensure local imports work on Vercel
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))

from models import TripRequest, Itinerary, RecalcRequest, SearchPlacesRequest, Stop
from services.llm import plan_trip
from services.maps import search_places, get_travel_time
from services.cost import compute_itinerary, compute_day_cost

app = FastAPI(title="TripCraft API")

app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# simple in-memory rate limiter per IP
_rate_buckets: dict = defaultdict(deque)
RATE_LIMIT = int(os.getenv("RATE_LIMIT_PER_MIN", "10"))
RATE_WINDOW = 60.0


def _check_rate(ip: str):
    now = time.time()
    q = _rate_buckets[ip]
    while q and now - q[0] > RATE_WINDOW:
        q.popleft()
    if len(q) >= RATE_LIMIT:
        raise HTTPException(status_code=429, detail="Too many requests. Please slow down.")
    q.append(now)


@app.middleware("http")
async def size_limit(request: Request, call_next):
    cl = request.headers.get("content-length")
    if cl and int(cl) > 1_000_000:
        return JSONResponse(status_code=413, content={"detail": "Request too large."})
    return await call_next(request)


@app.get("/api/health")
async def health():
    return {"status": "ok"}


@app.post("/api/plan")
async def plan(request: Request):
    ip = request.client.host if request.client else "unknown"
    _check_rate(ip)
    try:
        body = await request.json()
    except Exception:
        raise HTTPException(status_code=400, detail="Invalid JSON body.")
    try:
        trip = TripRequest(**body)
    except ValidationError as e:
        raise HTTPException(status_code=422, detail=e.errors())

    async def event_stream():
        queue: asyncio.Queue = asyncio.Queue()

        def progress(msg: str):
            queue.put_nowait(("progress", msg))

        async def worker():
            try:
                it = await plan_trip(trip, progress)
                await queue.put(("result", it.model_dump()))
            except Exception as e:
                await queue.put(("error", str(e)))

        task = asyncio.create_task(worker())
        try:
            while True:
                kind, payload = await queue.get()
                if kind == "progress":
                    yield f"event: progress\ndata: {json.dumps({'message': payload})}\n\n"
                elif kind == "result":
                    yield f"event: result\ndata: {json.dumps(payload)}\n\n"
                    break
                elif kind == "error":
                    yield f"event: error\ndata: {json.dumps({'message': payload})}\n\n"
                    break
        finally:
            if not task.done():
                task.cancel()

    return StreamingResponse(event_stream(), media_type="text/event-stream")


@app.post("/api/recalc")
async def recalc(request: Request):
    ip = request.client.host if request.client else "unknown"
    _check_rate(ip)
    try:
        body = await request.json()
    except Exception:
        raise HTTPException(status_code=400, detail="Invalid JSON body.")
    stops_raw = body.get("stops", [])
    mode = body.get("mode", "driving")
    stops = [Stop(**s) for s in stops_raw]
    # recompute travel times between consecutive stops
    for i in range(1, len(stops)):
        try:
            tt = await get_travel_time(stops[i-1].lat, stops[i-1].lng, stops[i].lat, stops[i].lng, mode)
            stops[i].travel_time_min = tt["duration_min"]
            stops[i].travel_distance_km = tt["distance_km"]
        except Exception as e:
            stops[i].travel_time_min = 0
            stops[i].travel_distance_km = 0.0
    # build a day and compute cost
    from models import Day
    day = Day(day=1, stops=stops)
    compute_day_cost(day)
    return {"stops": [s.model_dump() for s in day.stops], "daily_cost": day.daily_cost, "total_travel_time_min": day.total_travel_time_min}


@app.post("/api/search-places")
async def search_places_endpoint(request: Request):
    ip = request.client.host if request.client else "unknown"
    _check_rate(ip)
    try:
        body = await request.json()
    except Exception:
        raise HTTPException(status_code=400, detail="Invalid JSON body.")
    try:
        req = SearchPlacesRequest(**body)
    except ValidationError as e:
        raise HTTPException(status_code=422, detail=e.errors())
    try:
        res = await search_places(req.query, req.location)
    except Exception as e:
        raise HTTPException(status_code=502, detail=f"Maps error: {e}")
    return {"results": res}
