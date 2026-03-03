from fastapi import FastAPI, Query
from fastapi.middleware.cors import CORSMiddleware
import pandas as pd

app = FastAPI()

app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# If using CSV
#df = pd.read_csv("pole_dashboard_data.csv")

# If using Parquet instead, comment above and use:
df = pd.read_parquet("pole_dashboard_data.parquet")

@app.get("/")
def home():
    return {"message": "Pole Risk API Running"}

@app.get("/poles")
def get_poles(
    risk_threshold: float = Query(0.75, ge=0.0, le=1.0),
    limit: int = Query(200, ge=1, le=2000),
    offset: int = Query(0, ge=0),
):
    cols = [
        "Pole_ID",
        "latitude",
        "longitude",
        "risk_score_80",
        "risk_percentile_80",
        "risk_level",
        "state",
        "county",
    ]

    filtered = df.loc[df["risk_percentile_80"] >= risk_threshold, cols]
    page = filtered.iloc[offset : offset + limit]
    return page.to_dict(orient="records")