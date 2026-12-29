"""Model tests for TripCraft."""
import os
from models import TripRequest, Stop, Day, Itinerary, PlaceResult, TravelTimeResult
from services.cost import compute_day_cost, compute_itinerary
import json


def test_trip_request_valid():
    t = TripRequest(
        destination="Paris",
        days=3,
        budget=500,
        currency="USD",
        travelers=2,
        interests=["art", "food"],
        pace="moderate",
    )
    assert t.destination == "Paris"
    assert t.days == 3
    assert t.currency == "USD"
    assert t.travelers == 2
    assert "art" in t.interests
    assert "food" in t.interests


def test_trip_request_defaults():
    t = TripRequest(destination="Tokyo", days=7, budget=1000)
    assert t.days == 7
    assert t.budget == 1000
    assert t.currency == "USD"
    assert t.travelers == 1  # default
    assert t.interests == []


def test_stop_defaults():
    s = Stop(id="1", name="Test")
    assert s.name == "Test"
    assert s.lat == 0.0
    assert s.lng == 0.0
    assert s.duration_min == 60
    assert s.cost == 0.0


def test_day_compute_cost():
    day = Day(day=1, stops=[
        Stop(id="1", name="Museum", cost=15.0),
        Stop(id="2", name="Lunch", cost=25.0),
    ])
    compute_day_cost(day)
    assert day.daily_cost == 40.0


def test_itinerary_compute_budget_over():
    it = Itinerary(
        destination="Paris",
        days=2,
        budget=50,
        currency="EUR",
        travelers=2,
        days_plan=[
            Day(day=1, stops=[Stop(id="1", name="Stop 1", cost=30.0)]),
            Day(day=2, stops=[Stop(id="2", name="Stop 2", cost=30.0)]),
        ],
        total_cost=0.0,
        over_budget=False,
        budget_warning="",
    )
    compute_itinerary(it)
    assert it.over_budget is True
    assert "exceeds" in it.budget_warning


def test_itinerary_compute_under_budget():
    it = Itinerary(
        destination="Paris",
        days=2,
        budget=100,
        currency="EUR",
        travelers=2,
        days_plan=[
            Day(day=1, stops=[Stop(id="1", name="Stop 1", cost=20.0)]),
            Day(day=2, stops=[Stop(id="2", name="Stop 2", cost=20.0)]),
        ],
        total_cost=0.0,
        over_budget=False,
        budget_warning="",
    )
    compute_itinerary(it)
    assert it.over_budget is False
    assert it.budget_warning == ""

def test_place_result():
    p = PlaceResult(name="Eiffel Tower", lat=48.8584, lng=2.2945)
    assert p.name == "Eiffel Tower"
    assert p.lat == 48.8584

def test_travel_time_result():
    t = TravelTimeResult(duration_min=30, distance_km=5.0)
    assert t.duration_min == 30
    assert t.distance_km == 5.0
