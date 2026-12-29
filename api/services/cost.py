from typing import List
from models import Day, Itinerary, Stop


def compute_day_cost(day: Day) -> Day:
    total = 0.0
    travel = 0
    for s in day.stops:
        total += float(s.cost or 0)
        travel += int(s.travel_time_min or 0)
    day.daily_cost = round(total, 2)
    day.total_travel_time_min = travel
    return day


def compute_itinerary(it: Itinerary) -> Itinerary:
    total = 0.0
    for d in it.days_plan:
        compute_day_cost(d)
        total += d.daily_cost
    it.total_cost = round(total, 2)
    if it.budget and it.total_cost > it.budget:
        it.over_budget = True
        it.budget_warning = (
            f"Estimated total {it.total_cost:.2f} {it.currency} exceeds budget "
            f"{it.budget:.2f} {it.currency}."
        )
    else:
        it.over_budget = False
        it.budget_warning = ""
    return it
