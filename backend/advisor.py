from fastapi import APIRouter
from pydantic import BaseModel, Field
from typing import Literal

router = APIRouter()


class AdvisorRequest(BaseModel):
    project: Literal["web", "enterprise", "business", "analytics"]
    expertise: Literal["beginner", "intermediate", "advanced"]
    control: Literal["low", "medium", "high"]
    traffic: Literal["low", "medium", "high"]
    budget: float = Field(ge=0)


@router.post("/api/recommend")
def recommend(data: AdvisorRequest):

    scores = {
        "IaaS": 0,
        "PaaS": 0,
        "SaaS": 0
    }

    # Project type
    if data.project == "web":
        scores["PaaS"] += 3
    elif data.project == "enterprise":
        scores["IaaS"] += 3
    elif data.project == "business":
        scores["SaaS"] += 4
    elif data.project == "analytics":
        scores["IaaS"] += 3

    # Technical expertise
    if data.expertise == "beginner":
        scores["SaaS"] += 3
    elif data.expertise == "intermediate":
        scores["PaaS"] += 3
    else:
        scores["IaaS"] += 3

    # Infrastructure control
    if data.control == "low":
        scores["SaaS"] += 4
    elif data.control == "medium":
        scores["PaaS"] += 4
    else:
        scores["IaaS"] += 4

    # Expected traffic
    if data.traffic == "low":
        scores["SaaS"] += 1
    elif data.traffic == "medium":
        scores["PaaS"] += 2
    else:
        scores["IaaS"] += 2
        scores["PaaS"] += 2

    # Monthly budget
    if data.budget < 50:
        scores["SaaS"] += 2
    elif data.budget < 200:
        scores["PaaS"] += 2
    else:
        scores["IaaS"] += 2

    recommended = max(scores, key=scores.get)

    suitability = round(
        scores[recommended] / sum(scores.values()) * 100,
        2
    )

    models = {
        "IaaS": {
            "full_form": "Infrastructure as a Service",
            "description": "Maximum control over virtual infrastructure.",
            "examples": [
                "Amazon EC2",
                "Azure Virtual Machines",
                "Google Compute Engine"
            ]
        },
        "PaaS": {
            "full_form": "Platform as a Service",
            "description": "Build and deploy applications without managing servers directly.",
            "examples": [
                "Azure App Service",
                "Google App Engine",
                "AWS Elastic Beanstalk"
            ]
        },
        "SaaS": {
            "full_form": "Software as a Service",
            "description": "Use ready-made cloud applications with minimal management.",
            "examples": [
                "Google Workspace",
                "Microsoft 365",
                "Salesforce"
            ]
        }
    }

    return {
        "recommended_model": recommended,
        "suitability_score": suitability,
        "scores": scores,
        "details": models[recommended]
    }