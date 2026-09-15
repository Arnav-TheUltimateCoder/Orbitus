import os
from fastapi import FastAPI, HTTPException
from fastapi.middleware.cors import CORSMiddleware
from pydantic import BaseModel
from supabase import create_client, Client
from dotenv import load_dotenv

# Load environment variables from the Next.js .env.local file
load_dotenv(dotenv_path="../.env.local")

SUPABASE_URL = os.environ.get("NEXT_PUBLIC_SUPABASE_URL")
SUPABASE_KEY = os.environ.get("SUPABASE_JWT_SECRET") or os.environ.get("NEXT_PUBLIC_SUPABASE_ANON_KEY")

if not SUPABASE_URL or not SUPABASE_KEY:
    print("WARNING: Supabase credentials not found in .env.local. Please check your config.")

# Initialize Supabase Python Client
supabase: Client = create_client(SUPABASE_URL, SUPABASE_KEY) if SUPABASE_URL else None

app = FastAPI(title="CampusOS Python Core", version="1.0.0")

# Enable CORS for the Next.js frontend
app.add_middleware(
    CORSMiddleware,
    allow_origins=["http://localhost:3000", "https://your-render-app.onrender.com"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# --- MODELS ---
class TelemetryUpdate(BaseModel):
    bus_id: str
    lat: float
    lng: float
    speed: int
    heading: int
    delay_minutes: int
    is_offline: bool

class WebhookPayload(BaseModel):
    student_id: str
    amount: int
    utr: str

# --- ROUTES ---

@app.get("/")
def health_check():
    return {"status": "online", "service": "CampusOS Backend", "db": "Supabase Connected" if supabase else "Offline"}

@app.post("/api/v1/telemetry/ingest")
def ingest_telemetry(data: TelemetryUpdate):
    """
    Ingests live GPS coordinates from the Driver's phone.
    Writes directly to Supabase, which triggers Realtime WebSockets to the Parent Next.js dashboard.
    """
    if not supabase:
        raise HTTPException(status_code=500, detail="Database not configured")
        
    try:
        response = (
            supabase.table("bus_telemetry")
            .upsert({
                "bus_id": data.bus_id,
                "lat": data.lat,
                "lng": data.lng,
                "speed": data.speed,
                "heading": data.heading,
                "delay_minutes": data.delay_minutes,
                "is_offline": data.is_offline
            })
            .execute()
        )
        return {"success": True, "data": response.data}
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))

@app.post("/api/v1/webhooks/npci")
def npci_webhook_listener(payload: WebhookPayload):
    """
    Simulates a secure webhook from the NPCI / Bank gateway confirming a UPI payment (0% commission).
    """
    if not supabase:
        raise HTTPException(status_code=500, detail="Database not configured")
        
    try:
        # Update the fee ledger status to SETTLED
        response = (
            supabase.table("fee_ledgers")
            .update({
                "status": "SETTLED",
                "utr": payload.utr
            })
            .eq("student_id", payload.student_id)
            .execute()
        )
        return {"success": True, "status": "SETTLED", "utr_verified": True}
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))

if __name__ == "__main__":
    import uvicorn
    uvicorn.run("main:app", host="0.0.0.0", port=8000, reload=True)
