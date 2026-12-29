import os
import json
import uuid
from typing import Callable, Optional
from openai import OpenAI, APIError, RateLimitError, APITimeoutError
from models import TripRequest, Itinerary, Day, Stop
from services.maps import search_places, get_travel_time
import asyncio

OPENAI_API_KEY = os.getenv("OPENAI_API_KEY", "")
OPENAI_BASE_URL = os.getenv("OPENAI_BASE_URL", "")
# Free fallback: flm.stonech.at (no key needed, OpenAI-compatible, supports tools)
if not OPENAI_API_KEY:
    OPENAI_API_KEY = "flm_anonymous"
    if not OPENAI_BASE_URL:
        OPENAI_BASE_URL = "https://flm.stonech.at/v1"
    OPENAI_MODEL = os.getenv("OPENAI_MODEL", "auto")
else:
    OPENAI_MODEL = os.getenv("OPENAI_MODEL", "gpt-4o-mini")
# Keep planning responsive. Tool calls returned in one model response run in
# parallel below, so these limits mainly protect against runaway retries.
MAX_TOOL_CALLS = 40
MAX_ITERATIONS = 16

if OPENAI_API_KEY:
    kwargs = {"api_key": OPENAI_API_KEY}
    if OPENAI_BASE_URL:
        kwargs["base_url"] = OPENAI_BASE_URL
    client = OpenAI(**kwargs)
else:
    client = None

TOOLS = [
    {
        "type": "function",
        "function": {
            "name": "search_places",
            "description": "Search Google Maps for real places/attractions/restaurants in a location. Returns real names, addresses, lat, lng.",
            "parameters": {
                "type": "object",
                "properties": {
                    "query": {"type": "string", "description": "What to search, e.g. 'museums' or 'ramen restaurants'"},
                    "location": {"type": "string", "description": "City or area, e.g. 'Paris, France'"},
                },
                "required": ["query"],
            },
        },
    },
    {
        "type": "function",
        "function": {
            "name": "get_travel_time",
            "description": "Get real travel time and distance between two coordinates.",
            "parameters": {
                "type": "object",
                "properties": {
                    "origin_lat": {"type": "number"},
                    "origin_lng": {"type": "number"},
                    "dest_lat": {"type": "number"},
                    "dest_lng": {"type": "number"},
                    "mode": {"type": "string", "enum": ["driving", "walking", "transit"]},
                },
                "required": ["origin_lat", "origin_lng", "dest_lat", "dest_lng"],
            },
        },
    },
]


def _system_prompt(trip: TripRequest) -> str:
    return (
        "You are TripCraft, an expert travel planner. Build a realistic day-by-day itinerary.\n"
        "RULES:\n"
        "- Use the provided tools to find REAL places and REAL travel times. Never invent places or travel times.\n"
        "- You MUST only use places returned by search_places. Copy their exact name, address, lat, lng into the itinerary.\n"
        "- You MUST only use travel times returned by get_travel_time.\n"
        "- Every stop must come from a search_places result. Use its real name, address, lat, lng.\n"
        "- For travel between consecutive stops, call get_travel_time with their coordinates.\n"
        "- After you have real places and travel times from the tools, STOP calling tools and output ONLY a valid JSON object (no markdown, no extra text).\n"
        "- Output ONLY a valid JSON object at the end (no markdown fences) with this schema:\n"
        "{ \"days\": [ { \"day\": 1, \"title\": \"...\", \"stops\": [ "
        "{ \"name\":..., \"type\":\"attraction|food|hotel|transport|other\", \"address\":..., "
        "\"lat\":number, \"lng\":number, \"duration_min\":number, \"cost\":number (estimated cost per person in trip currency), "
        "\"notes\":..., \"travel_time_min\":number, \"travel_distance_km\":number } ] } ] }\n"
        "- travel_time_min/distance for a stop = travel from previous stop to this stop (0 for first stop of day).\n"
        "- Cost estimates should be reasonable per-person estimates. Mark as estimates in UI; do not fabricate reviews/ratings.\n"
        "- Keep number of stops per day appropriate to the pace.\n"
        f"- You MUST produce EXACTLY {trip.days} days in the JSON, numbered 1 through {trip.days}, each day with 2-3 realistic stops.\n"
        f"- Each day must have a distinct title and a different set of places (do not repeat the same stops across days).\n"
        "- Keep notes under 10 words. Keep the JSON compact.\n"
        "- Use the user's interests and pace.\n"
        f"- Destination: {trip.destination}. Days: {trip.days}. Travelers: {trip.travelers}. "
        f"Budget: {trip.budget} {trip.currency}. Pace: {trip.pace}. Interests: {', '.join(trip.interests) or 'general'}."
    )


async def _run_tool(name: str, args: dict) -> str:
    try:
        if name == "search_places":
            res = await search_places(args.get("query", ""), args.get("location"))
            return json.dumps({"results": res})
        if name == "get_travel_time":
            res = await get_travel_time(
                float(args["origin_lat"]), float(args["origin_lng"]),
                float(args["dest_lat"]), float(args["dest_lng"]),
                args.get("mode", "driving"),
            )
            return json.dumps(res)
        return json.dumps({"error": "unknown tool"})
    except Exception as e:
        return json.dumps({"error": str(e)})


async def plan_trip(trip: TripRequest, progress: Optional[Callable[[str], None]] = None) -> Itinerary:
    if client is None:
        raise RuntimeError("LLM is not configured.")
    import os as _os
    if not _os.getenv("GOOGLE_MAPS_SERVER_KEY"):
        raise RuntimeError("GOOGLE_MAPS_SERVER_KEY is not set. Get a free key at https://console.cloud.google.com (Maps Platform).")

    def emit(msg: str):
        if progress:
            progress(msg)

    messages = [
        {"role": "system", "content": _system_prompt(trip)},
        {"role": "user", "content": f"Plan a {trip.days}-day trip to {trip.destination}."},
    ]

    tool_calls_used = 0
    emit("Contacting the language model...")

    for iteration in range(MAX_ITERATIONS):
        # keep tools available long enough for multi-day trips
        use_tools = tool_calls_used < 40
        try:
            kwargs = dict(model=OPENAI_MODEL, messages=messages, temperature=0.4)
            if use_tools:
                kwargs["tools"] = TOOLS
                kwargs["tool_choice"] = "auto"
            resp = await asyncio.to_thread(client.chat.completions.create, **kwargs)
        except RateLimitError as e:
            raise RuntimeError("LLM rate limit reached. Please try again later.")
        except APITimeoutError as e:
            raise RuntimeError("LLM request timed out. Please try again.")
        except APIError as e:
            raise RuntimeError(f"LLM error: {e}")

        choice = resp.choices[0]
        msg = choice.message

        if msg.tool_calls:
            messages.append({"role": "assistant", "content": msg.content or "", "tool_calls": [
                {"id": tc.id, "type": "function", "function": {"name": tc.function.name, "arguments": tc.function.arguments}}
                for tc in msg.tool_calls
            ]})
            remaining = MAX_TOOL_CALLS - tool_calls_used
            if len(msg.tool_calls) > remaining:
                raise RuntimeError("Tool call limit reached for this trip.")

            async def execute_tool_call(tc):
                name = tc.function.name
                try:
                    args = json.loads(tc.function.arguments or "{}")
                except Exception:
                    args = {}
                emit(f"Running {name}...")
                return tc, await _run_tool(name, args)

            # Place searches and route lookups in the same model response are
            # independent. Running them concurrently removes a full network
            # round-trip for every additional tool call.
            results = await asyncio.gather(*(execute_tool_call(tc) for tc in msg.tool_calls))
            tool_calls_used += len(results)
            for tc, result in results:
                messages.append({"role": "tool", "tool_call_id": tc.id, "content": result})
            continue

        # final text
        content = (msg.content or "").strip()
        # strip code fences if present
        if content.startswith("```"):
            content = content.strip("`")
            if content.startswith("json"):
                content = content[4:].strip()
        data = None
        try:
            data = json.loads(content)
        except Exception:
            start = content.find("{")
            end = content.rfind("}")
            if start != -1 and end != -1:
                try:
                    data = json.loads(content[start:end+1])
                except Exception:
                    data = None
        if data is None:
            for _retry in range(2):
                messages.append({"role": "assistant", "content": content})
                messages.append({"role": "user", "content": "Your previous response was not valid JSON. Output ONLY the JSON object matching the schema, no other text."})
                try:
                    resp2 = await asyncio.to_thread(client.chat.completions.create, model=OPENAI_MODEL, messages=messages, temperature=0.2)
                    c2 = (resp2.choices[0].message.content or "").strip()
                    if c2.startswith("```"):
                        c2 = c2.strip("`")
                        if c2.startswith("json"):
                            c2 = c2[4:].strip()
                    try:
                        data = json.loads(c2)
                    except Exception:
                        s = c2.find("{"); e = c2.rfind("}")
                        if s != -1 and e != -1:
                            data = json.loads(c2[s:e+1])
                except Exception:
                    data = None
                if data is not None:
                    break
        if data is None:
            raise RuntimeError("LLM returned invalid JSON. Please retry.")

        days = []
        for d in data.get("days", []):
            stops = []
            for s in d.get("stops", []):
                _t = s.get("type", "attraction")
                if _t not in ("attraction", "food", "hotel", "transport", "other"):
                    _t = "attraction"
                stops.append(Stop(
                    id=str(uuid.uuid4()),
                    name=s.get("name", "Stop"),
                    type=_t,
                    address=s.get("address", ""),
                    lat=float(s.get("lat", 0) or 0),
                    lng=float(s.get("lng", 0) or 0),
                    duration_min=int(s.get("duration_min", 60) or 60),
                    cost=float(s.get("cost", 0) or 0),
                    notes=s.get("notes", ""),
                    travel_time_min=int(s.get("travel_time_min", 0) or 0),
                    travel_distance_km=float(s.get("travel_distance_km", 0) or 0),
                ))
            days.append(Day(day=int(d.get("day", len(days)+1)), title=d.get("title", ""), stops=stops))

        # Ensure one entry per requested day
        if len(days) < trip.days:
            for i in range(len(days) + 1, trip.days + 1):
                days.append(Day(day=i, title=f"Day {i}", stops=[]))
        # Re-number sequentially
        for i, d in enumerate(days[:trip.days], start=1):
            d.day = i
        days = days[:trip.days]

        it = Itinerary(
            destination=trip.destination,
            days=trip.days,
            budget=trip.budget,
            currency=trip.currency,
            travelers=trip.travelers,
            days_plan=days,
        )
        from services.cost import compute_itinerary
        compute_itinerary(it)
        emit("Itinerary ready.")
        return it

    raise RuntimeError("LLM did not finish planning. Please retry.")
