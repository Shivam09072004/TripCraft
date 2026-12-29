from pydantic import BaseModel, Field, field_validator
from typing import List, Optional, Literal

Currency = str

class TripRequest(BaseModel):
    destination: str = Field(..., min_length=2, max_length=120)
    days: int = Field(..., ge=1, le=14)
    start_date: Optional[str] = None
    budget: float = Field(..., ge=0)
    currency: str = Field(default="USD", min_length=3, max_length=3)
    travelers: int = Field(default=1, ge=1, le=20)
    interests: List[str] = Field(default_factory=list)
    pace: Literal["relaxed", "moderate", "packed"] = "moderate"

    @field_validator("interests")
    @classmethod
    def clean_interests(cls, v):
        return [i.strip() for i in v if i.strip()][:12]

class Stop(BaseModel):
    id: str
    name: str
    type: Literal["attraction", "food", "hotel", "transport", "shopping", "other"] = "attraction"
    address: str = ""
    lat: float = 0.0
    lng: float = 0.0
    duration_min: int = 60
    cost: float = 0.0
    notes: str = ""
    travel_time_min: int = 0
    travel_distance_km: float = 0.0

class Day(BaseModel):
    day: int
    title: str = ""
    stops: List[Stop] = Field(default_factory=list)
    daily_cost: float = 0.0
    total_travel_time_min: int = 0

class Itinerary(BaseModel):
    destination: str
    days: int
    budget: float
    currency: str
    travelers: int
    days_plan: List[Day] = Field(default_factory=list)
    total_cost: float = 0.0
    over_budget: bool = False
    budget_warning: str = ""

class PlaceResult(BaseModel):
    name: str
    address: str = ""
    lat: float = 0.0
    lng: float = 0.0

class TravelTimeResult(BaseModel):
    duration_min: int
    distance_km: float
    mode: str = "driving"

class RecalcRequest(BaseModel):
    stops: List[Stop]
    mode: str = "driving"

class SearchPlacesRequest(BaseModel):
    query: str = Field(..., min_length=2, max_length=200)
    location: Optional[str] = None
