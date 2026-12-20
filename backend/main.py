from fastapi import FastAPI
from advisor import router as advisor_router
from calculator import router as calculator_router
from comparison import router as comparison_router
from fastapi.middleware.cors import CORSMiddleware
import os

app = FastAPI(
    title="CloudWise API",
    description="Cloud Service Model and Cost Advisor",
    version="1.0.0"
)

app.include_router(advisor_router)
app.include_router(calculator_router)
app.include_router(comparison_router)


app.add_middleware(
    CORSMiddleware,
    allow_origins=[
    "http://localhost:5173",
    "http://localhost:5174",
    "http://localhost:5175"
],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"]
)


@app.get("/")
def home():
    return {
        "message": "Welcome to CloudWise API",
        "status": "running",
        "version": "1.0.0"
    }


@app.get("/health")
def health():
    return {
        "status": "healthy",
        "roll_no": "2500321530028",
        "problem": "CloudWise",
        "commit": os.getenv("RENDER_GIT_COMMIT", "local-development")
    }
