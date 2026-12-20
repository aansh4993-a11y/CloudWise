from fastapi import APIRouter
from pydantic import BaseModel, Field
from typing import Literal
from calculator import CostRequest, calculate

router = APIRouter()


class ComparisonRequest(BaseModel):
    region: Literal[
        "India", "US East", "Europe", "Asia Pacific"
    ] = "US East"

    cpu: int = Field(ge=1, le=32)
    ram: int = Field(ge=1, le=128)
    storage: int = Field(ge=10, le=1000)
    bandwidth: int = Field(ge=0, le=2000)
    hours: int = Field(default=730, ge=0, le=744)


@router.post("/api/compare")
def compare(data: ComparisonRequest):

    providers = ["AWS", "Azure", "GCP"]

    results = []

    for provider in providers:

        request = CostRequest(
            provider=provider,
            region=data.region,
            cpu=data.cpu,
            ram=data.ram,
            storage=data.storage,
            bandwidth=data.bandwidth,
            hours=data.hours
        )

        result = calculate(request)

        results.append(result)

    results.sort(key=lambda item: item["monthly_cost"])

    cheapest = results[0]
    expensive = results[-1]

    savings = round(
        expensive["monthly_cost"] -
        cheapest["monthly_cost"],
        2
    )

    return {
        "recommended_provider": cheapest["provider"],
        "lowest_monthly_cost": cheapest["monthly_cost"],
        "potential_monthly_savings": savings,
        "potential_yearly_savings": round(savings * 12, 2),
        "currency": "USD",
        "comparison": results,
        "pricing_type": "Illustrative estimate"
    }