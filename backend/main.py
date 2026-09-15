import os
from pathlib import Path
from typing import Optional

from fastapi import Depends, FastAPI, Header, HTTPException
from fastapi.middleware.cors import CORSMiddleware
from pydantic import BaseModel, Field
from supabase import Client, create_client
from dotenv import load_dotenv

load_dotenv(dotenv_path=Path(__file__).resolve().parents[1] / ".env.local")

SUPABASE_URL = os.environ.get("NEXT_PUBLIC_SUPABASE_URL")
SUPABASE_SERVICE_ROLE_KEY = os.environ.get("SUPABASE_SERVICE_ROLE_KEY")
CORS_ORIGINS = [
    origin.strip()
    for origin in os.environ.get("BACKEND_CORS_ORIGINS", "http://localhost:3000").split(",")
    if origin.strip()
]
WEBHOOK_SECRET = os.environ.get("NPCI_WEBHOOK_SECRET", "")

if not SUPABASE_URL or not SUPABASE_SERVICE_ROLE_KEY:
    print("WARNING: NEXT_PUBLIC_SUPABASE_URL or SUPABASE_SERVICE_ROLE_KEY missing.")

supabase: Optional[Client] = (
    create_client(SUPABASE_URL, SUPABASE_SERVICE_ROLE_KEY)
    if SUPABASE_URL and SUPABASE_SERVICE_ROLE_KEY
    else None
)

app = FastAPI(title="Orbitus Python Core", version="1.0.0")

app.add_middleware(
    CORSMiddleware,
    allow_origins=CORS_ORIGINS,
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)


class TelemetryUpdate(BaseModel):
    bus_id: str = Field(min_length=1, max_length=64)
    lat: float = Field(ge=-90, le=90)
    lng: float = Field(ge=-180, le=180)
    speed: int = Field(ge=0, le=200)
    heading: int = Field(ge=0, lt=360)
    delay_minutes: int = Field(ge=-180, le=180)
    is_offline: bool


class WebhookPayload(BaseModel):
    student_id: str = Field(min_length=1, max_length=64)
    amount: int = Field(gt=0)
    utr: str = Field(min_length=4, max_length=64)


def require_bearer(authorization: Optional[str] = Header(default=None)) -> str:
    if not authorization or not authorization.lower().startswith("bearer "):
        raise HTTPException(status_code=401, detail="Unauthorized")
    token = authorization.split(" ", 1)[1].strip()
    if not token:
        raise HTTPException(status_code=401, detail="Unauthorized")
    return token


def require_user(token: str = Depends(require_bearer)) -> dict:
    if not supabase:
        raise HTTPException(status_code=503, detail="Database not configured")
    try:
        result = supabase.auth.get_user(token)
        user = result.user
        if not user:
            raise HTTPException(status_code=401, detail="Unauthorized")
        role = user.app_metadata.get("role") if user.app_metadata else None
        school_id = user.app_metadata.get("school_id") if user.app_metadata else None
        if role not in {"admin", "driver", "teacher", "parent", "student"} or not school_id:
            raise HTTPException(status_code=403, detail="Forbidden")
        return {"id": user.id, "email": user.email, "role": role, "school_id": school_id}
    except HTTPException:
        raise
    except Exception:
        raise HTTPException(status_code=401, detail="Unauthorized")


@app.get("/")
def health_check():
    return {
        "status": "online",
        "service": "Orbitus Backend",
        "db": "Supabase Connected" if supabase else "Offline",
    }


@app.post("/api/v1/telemetry/ingest")
def ingest_telemetry(data: TelemetryUpdate, user: dict = Depends(require_user)):
    if not supabase:
        raise HTTPException(status_code=503, detail="Database not configured")

    try:
        bus = (
            supabase.table("buses")
            .select("id, school_id, bus_code, drivers!inner(user_id)")
            .eq("bus_code", data.bus_id)
            .eq("school_id", user["school_id"])
            .limit(1)
            .execute()
        )
        if not bus.data:
            raise HTTPException(status_code=404, detail="Bus not found")
        row = bus.data[0]
        driver = row.get("drivers") or {}
        if user["role"] != "admin" and driver.get("user_id") != user["id"]:
            raise HTTPException(status_code=403, detail="Forbidden")
        response = (
            supabase.table("bus_telemetry")
            .upsert(
                {
                    "bus_id": row["id"],
                    "school_id": row["school_id"],
                    "bus_code": row["bus_code"],
                    "lat": data.lat,
                    "lng": data.lng,
                    "speed": data.speed,
                    "heading": data.heading,
                    "delay_minutes": data.delay_minutes,
                    "is_offline": data.is_offline,
                },
                on_conflict="bus_id",
            )
            .execute()
        )
        return {"success": True, "data": response.data}
    except HTTPException:
        raise
    except Exception:
        raise HTTPException(status_code=500, detail="Telemetry ingest failed")


@app.post("/api/v1/webhooks/npci")
def npci_webhook_listener(
    payload: WebhookPayload,
    x_webhook_secret: Optional[str] = Header(default=None),
):
    if not WEBHOOK_SECRET or x_webhook_secret != WEBHOOK_SECRET:
        raise HTTPException(status_code=401, detail="Unauthorized")
    if not supabase:
        raise HTTPException(status_code=503, detail="Database not configured")

    try:
        existing_payment = (
            supabase.table("payments")
            .select("id, invoice_id")
            .eq("utr", payload.utr)
            .limit(1)
            .execute()
        )
        if existing_payment.data:
            return {"success": True, "status": "SETTLED", "utr_verified": True, "idempotent": True}

        invoice = (
            supabase.table("invoices")
            .select("id, school_id")
            .eq("student_id", payload.student_id)
            .eq("status", "pending_verification")
            .limit(1)
            .execute()
        )
        if not invoice.data:
            raise HTTPException(status_code=404, detail="Invoice not found")

        invoice_row = invoice.data[0]
        supabase.table("payments").insert(
            {
                "school_id": invoice_row["school_id"],
                "invoice_id": invoice_row["id"],
                "amount": payload.amount,
                "utr": payload.utr,
                "status": "verified",
            }
        ).execute()
        supabase.table("invoices").update({"status": "settled"}).eq("id", invoice_row["id"]).execute()
        return {"success": True, "status": "SETTLED", "utr_verified": True}
    except HTTPException:
        raise
    except Exception:
        raise HTTPException(status_code=500, detail="Webhook processing failed")


if __name__ == "__main__":
    import uvicorn

    uvicorn.run("main:app", host="0.0.0.0", port=8000, reload=True)
