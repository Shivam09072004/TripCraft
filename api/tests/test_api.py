"""API tests with mocked LLM and Maps."""
import os
import sys
import json
import pytest
from unittest.mock import AsyncMock, patch

os.environ.setdefault("OPENAI_API_KEY", "test-key")
os.environ.setdefault("GOOGLE_MAPS_SERVER_KEY", "test-key")

sys.path.insert(0, os.path.dirname(os.path.dirname(os.path.abspath(__file__))))

from fastapi.testclient import TestClient
import index

client = TestClient(index.app)


def test_health():
    r = client.get("/api/health")
    assert r.status_code == 200
    assert r.json()["status"] == "ok"


def test_plan_validation_error():
    r = client.post("/api/plan", json={"destination": "P", "days": 0, "budget": -1})
    assert r.status_code == 422


@pytest.mark.asyncio
async def test_plan_stream_mocked(monkeypatch):
    from models import Itinerary, Day, Stop
    from services import llm

    fake_it = Itinerary(
        destination="Paris",
        days=2,
        budget=500,
        currency="USD",
        travelers=1,
        days_plan=[
            Day(day=1, stops=[Stop(id="a", name="Louvre", cost=20.0, lat=48.86, lng=2.34)]),
            Day(day=2, stops=[Stop(id="b", name="Eiffel", cost=30.0, lat=48.85, lng=2.29)]),
        ],
        total_cost=50.0,
        over_budget=False,
        budget_warning="",
    )

    async def fake_plan_trip(trip, progress=None):
        if progress:
            progress("mock progress")
        return fake_it

    monkeypatch.setattr(llm, "plan_trip", fake_plan_trip)
    # also patch in index module namespace
    monkeypatch.setattr(index, "plan_trip", fake_plan_trip, raising=False)

    r = client.post("/api/plan", json={
        "destination": "Paris", "days": 2, "budget": 500, "currency": "USD",
        "travelers": 1, "interests": [], "pace": "moderate",
    })
    assert r.status_code == 200
    text = r.text
    assert "event: result" in text or "result" in text
    assert "Louvre" in text


def test_recalc_endpoint():
    payload = {
        "stops": [
            {"id": "1", "name": "A", "type": "attraction", "address": "", "lat": 48.85, "lng": 2.35, "duration_min": 60, "cost": 10, "notes": "", "travel_time_min": 0, "travel_distance_km": 0},
            {"id": "2", "name": "B", "type": "food", "address": "", "lat": 48.86, "lng": 2.34, "duration_min": 45, "cost": 20, "notes": "", "travel_time_min": 0, "travel_distance_km": 0},
        ],
        "mode": "driving",
    }
    # mock maps get_travel_time
    with patch("index.get_travel_time", new=AsyncMock(return_value={"duration_min": 12, "distance_km": 1.2, "mode": "driving"})):
        r = client.post("/api/recalc", json=payload)
    assert r.status_code == 200
    data = r.json()
    assert data["stops"][1]["travel_time_min"] == 12
    assert data["daily_cost"] == 30


def test_search_places_endpoint():
    with patch("index.search_places", new=AsyncMock(return_value=[{"name": "X", "address": "Y", "lat": 1.0, "lng": 2.0}])):
        r = client.post("/api/search-places", json={"query": "museum", "location": "Paris"})
    assert r.status_code == 200
    assert r.json()["results"][0]["name"] == "X"


def test_rate_limit():
    # hit many times
    for _ in range(12):
        client.post("/api/health") if False else None
    # just ensure 429 possible: send 15 plan-ish small requests to search-places
    codes = []
    for _ in range(15):
        rr = client.post("/api/search-places", json={"query": "museum"})
        codes.append(rr.status_code)
    assert 429 in codes
