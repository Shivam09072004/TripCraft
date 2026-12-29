import os
import httpx
from typing import List, Optional

GOOGLE_MAPS_SERVER_KEY = os.getenv("GOOGLE_MAPS_SERVER_KEY", "")
PLACES_URL = "https://maps.googleapis.com/maps/api/place/textsearch/json"
DISTANCE_URL = "https://maps.googleapis.com/maps/api/distancematrix/json"

TIMEOUT = 15.0


def _check_key():
    if not GOOGLE_MAPS_SERVER_KEY:
        raise RuntimeError("GOOGLE_MAPS_SERVER_KEY is not set")


async def search_places(query: str, location: Optional[str] = None) -> List[dict]:
    _check_key()
    q = query
    if location:
        q = f"{query} in {location}"
    params = {"query": q, "key": GOOGLE_MAPS_SERVER_KEY}
    async with httpx.AsyncClient(timeout=TIMEOUT) as client:
        r = await client.get(PLACES_URL, params=params)
    if r.status_code != 200:
        raise RuntimeError(f"Places API error: {r.status_code}")
    data = r.json()
    if data.get("status") not in ("OK", "ZERO_RESULTS"):
        raise RuntimeError(f"Places API status: {data.get('status')} {data.get('error_message','')}")
    results = []
    for item in (data.get("results") or [])[:6]:
        loc = (item.get("geometry") or {}).get("location") or {}
        results.append({
            "name": item.get("name", ""),
            "address": item.get("formatted_address", ""),
            "lat": float(loc.get("lat", 0.0)),
            "lng": float(loc.get("lng", 0.0)),
        })
    return results


async def get_travel_time(origin_lat: float, origin_lng: float,
                          dest_lat: float, dest_lng: float,
                          mode: str = "driving") -> dict:
    _check_key()
    params = {
        "origins": f"{origin_lat},{origin_lng}",
        "destinations": f"{dest_lat},{dest_lng}",
        "mode": mode,
        "key": GOOGLE_MAPS_SERVER_KEY,
    }
    async with httpx.AsyncClient(timeout=TIMEOUT) as client:
        r = await client.get(DISTANCE_URL, params=params)
    if r.status_code != 200:
        raise RuntimeError(f"Distance Matrix error: {r.status_code}")
    data = r.json()
    if data.get("status") != "OK":
        raise RuntimeError(f"Distance Matrix status: {data.get('status')}")
    rows = data.get("rows") or []
    if not rows or not rows[0].get("elements"):
        raise RuntimeError("No travel time result")
    el = rows[0]["elements"][0]
    if el.get("status") != "OK":
        raise RuntimeError(f"Travel time element status: {el.get('status')}")
    dur = el.get("duration", {}).get("value", 0)
    dist = el.get("distance", {}).get("value", 0)
    return {"duration_min": int(round(dur / 60)), "distance_km": round(dist / 1000, 2), "mode": mode}
