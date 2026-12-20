from fastapi import APIRouter
from pydantic import BaseModel, Field
from typing import Literal

router = APIRouter()

PRICING = {
    "AWS": {
        "cpu": 0.025,
        "ram": 0.005,
        "storage": 0.10,
        "bandwidth": 0.09
    },
    "Azure": {
        "cpu": 0.027,
        "ram": 0.006,
        "storage": 0.11,
        "bandwidth": 0.087
    },
    "GCP": {
        "cpu": 0.023,
        "ram": 0.004,
        "storage": 0.08,
        "bandwidth": 0.085
    }
}

REGIONS = {
    "US East": 1,
    "Europe": 1.12,
    "Asia Pacific": 1.18,
    "India": 1.10
}


class CostRequest(BaseModel):
    provider: Literal["AWS", "Azure", "GCP"]
    region: Literal["India", "US East", "Europe", "Asia Pacific"]
    cpu: int = Field(ge=1, le=32)
    ram: int = Field(ge=1, le=128)
    storage: int = Field(ge=10, le=1000)
    bandwidth: int = Field(ge=0, le=2000)
    hours: int = Field(ge=0, le=744)


@router.post("/api/calculate")
def calculate(data: CostRequest):

    rates = PRICING[data.provider]
    multiplier = REGIONS[data.region]

    cpu_cost = data.cpu * rates["cpu"] * data.hours * multiplier

    ram_cost = data.ram * rates["ram"] * data.hours * multiplier

    storage_cost = data.storage * rates["storage"] * multiplier

    bandwidth_cost = data.bandwidth * rates["bandwidth"] * multiplier

    monthly_cost = (
        cpu_cost +
        ram_cost +
        storage_cost +
        bandwidth_cost
    )

    return {
        "provider": data.provider,
        "region": data.region,
        "currency": "USD",
        "monthly_cost": round(monthly_cost, 2),
        "yearly_cost": round(monthly_cost * 12, 2),
        "breakdown": {
            "cpu": round(cpu_cost, 2),
            "ram": round(ram_cost, 2),
            "storage": round(storage_cost, 2),
            "bandwidth": round(bandwidth_cost, 2)
        },
        "pricing_type": "Illustrative estimate"
    }
