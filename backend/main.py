import os
from contextlib import asynccontextmanager
from fastapi import FastAPI, HTTPException, Depends, Header
from fastapi.middleware.cors import CORSMiddleware
from pydantic import BaseModel, Field
from supabase import create_client, Client
from dotenv import load_dotenv
import logging

# Configure structured logging
logging.basicConfig(level=logging.INFO, format="%(asctime)s [%(levelname)s] %(message)s")
logger = logging.getLogger("orbitus")

# Load environment variables
load_dotenv(dotenv_path="../.env.local")

SUPABASE_URL = os.environ.get("NEXT_PUBLIC_SUPABASE_URL")
SUPABASE_SERVICE_KEY = os.environ.get("SUPABASE_SERVICE_ROLE_KEY")

if not SUPABASE_URL or not SUPABASE_SERVICE_KEY:
    logger.warning("Missing SUPABASE_URL or SUPABASE_SERVICE_ROLE_KEY. Database operations will fail.")

# Initialize Supabase with service_role key (bypasses RLS for backend operations)
supabase: Client | None = None
if SUPABASE_URL and SUPABASE_SERVICE_KEY:
    supabase = create_client(SUPABASE_URL, SUPABASE_SERVICE_KEY)

ALLOWED_ORIGINS = os.environ.get("ALLOWED_ORIGINS", "http://localhost:3000").split(",")

# --- LIFESPAN ---
@asynccontextmanager
async def lifespan(app: FastAPI):
    logger.info("Orbitus Python Backend starting...")
    logger.info(f"Supabase: {'Connected' if supabase else 'NOT CONFIGURED'}")
    logger.info(f"CORS origins: {ALLOWED_ORIGINS}")
    yield
    logger.info("Orbitus Python Backend shutting down.")

app = FastAPI(
    title="Orbitus Backend",
    description="Python compute layer for the Orbitus School Operating System",
    version="2.0.0",
    lifespan=lifespan,
)

# CORS — environment-driven
app.add_middleware(
    CORSMiddleware,
    allow_origins=ALLOWED_ORIGINS,
    allow_credentials=True,
    allow_methods=["GET", "POST", "PUT", "PATCH", "DELETE"],
    allow_headers=["Authorization", "Content-Type"],
)

# --- MODELS (with validation constraints) ---
class TelemetryUpdate(BaseModel):
    route_id: str
    lat: float = Field(ge=-90, le=90)
    lng: float = Field(ge=-180, le=180)
    speed: int = Field(ge=0, le=200)
    heading: int = Field(ge=0, le=360)
    accuracy: float | None = None
    is_offline: bool = False
    delay_minutes: int = Field(ge=0, le=120, default=0)
    is_simulated: bool = False

class WebhookPayload(BaseModel):
    invoice_id: str
    amount: int = Field(gt=0)
    utr: str = Field(min_length=10, max_length=30)
    provider_ref: str | None = None

class DelayReport(BaseModel):
    route_id: str
    delay_minutes: int = Field(ge=1, le=120)
    reason: str | None = None

# --- AUTH DEPENDENCY ---
async def verify_token(authorization: str = Header(None)):
    """
    Verifies the Bearer token from the Authorization header.
    Returns the authenticated user's auth_id.
    """
    if not authorization or not authorization.startswith("Bearer "):
        raise HTTPException(status_code=401, detail="Missing or invalid Authorization header")
    
    if not supabase:
        raise HTTPException(status_code=500, detail="Database not configured")
    
    token = authorization.replace("Bearer ", "")
    
    try:
        user_response = supabase.auth.get_user(token)
        if not user_response or not user_response.user:
            raise HTTPException(status_code=401, detail="Invalid or expired token")
        return user_response.user.id
    except Exception:
        raise HTTPException(status_code=401, detail="Invalid or expired token")

# --- ROUTES ---

@app.get("/")
def health_check():
    """Liveness check — returns backend status."""
    return {
        "status": "online",
        "service": "Orbitus Backend",
        "version": "2.0.0",
        "database": "connected" if supabase else "not_configured",
    }

@app.get("/api/v1/health")
def detailed_health():
    """Detailed health check with database ping."""
    db_ok = False
    if supabase:
        try:
            supabase.table("schools").select("id").limit(1).execute()
            db_ok = True
        except Exception:
            pass
    
    return {
        "backend": "online",
        "database": "connected" if db_ok else "unreachable",
        "supabase_configured": supabase is not None,
    }

@app.post("/api/v1/telemetry/ingest")
def ingest_telemetry(data: TelemetryUpdate, auth_id: str = Depends(verify_token)):
    """
    Ingests live GPS coordinates from the Driver's phone.
    Writes to Supabase bus_telemetry table, which triggers Realtime WebSockets.
    Requires authenticated driver session.
    """
    if not supabase:
        raise HTTPException(status_code=500, detail="Database not configured")
    
    try:
        response = supabase.table("bus_telemetry").insert({
            "route_id": data.route_id,
            "lat": data.lat,
            "lng": data.lng,
            "speed": data.speed,
            "heading": data.heading,
            "accuracy": data.accuracy,
            "is_offline": data.is_offline,
            "delay_minutes": data.delay_minutes,
            "is_simulated": data.is_simulated,
        }).execute()
        
        logger.info(f"Telemetry ingested for route {data.route_id} by auth_id={auth_id}")
        return {"success": True, "record_id": response.data[0]["id"] if response.data else None}
    except Exception as e:
        logger.error(f"Telemetry ingest failed: {e}")
        raise HTTPException(status_code=500, detail="Failed to store telemetry data")

@app.post("/api/v1/telemetry/delay")
def report_delay(data: DelayReport, auth_id: str = Depends(verify_token)):
    """
    Driver reports a delay on their route.
    Creates an audit log entry and can trigger parent notifications.
    """
    if not supabase:
        raise HTTPException(status_code=500, detail="Database not configured")
    
    try:
        # Log the delay event
        supabase.table("audit_logs").insert({
            "school_id": _get_school_id(auth_id),
            "user_id": _get_user_id(auth_id),
            "action": "transport.delay_reported",
            "resource": "routes",
            "details": {
                "route_id": data.route_id,
                "delay_minutes": data.delay_minutes,
                "reason": data.reason,
            },
        }).execute()
        
        logger.info(f"Delay reported: route={data.route_id}, minutes={data.delay_minutes}")
        return {"success": True, "delay_minutes": data.delay_minutes}
    except Exception as e:
        logger.error(f"Delay report failed: {e}")
        raise HTTPException(status_code=500, detail="Failed to record delay")

@app.post("/api/v1/webhooks/npci")
def npci_webhook(payload: WebhookPayload):
    """
    Receives payment verification from NPCI/bank gateway.
    In production: verify HMAC signature before processing.
    Updates invoice status and creates a verified payment record.
    
    TODO: Add HMAC signature verification for production.
    """
    if not supabase:
        raise HTTPException(status_code=500, detail="Database not configured")
    
    try:
        # Verify the invoice exists and amount matches
        invoice = supabase.table("invoices").select("*").eq("id", payload.invoice_id).single().execute()
        
        if not invoice.data:
            raise HTTPException(status_code=404, detail="Invoice not found")
        
        if invoice.data["total_amount"] != payload.amount:
            logger.warning(f"Payment amount mismatch: expected={invoice.data['total_amount']}, received={payload.amount}")
            raise HTTPException(status_code=400, detail="Amount mismatch")
        
        # Update payment record to verified
        supabase.table("payments").update({
            "status": "verified",
            "utr": payload.utr,
            "provider_ref": payload.provider_ref,
            "verified_at": "now()",
        }).eq("invoice_id", payload.invoice_id).eq("status", "pending").execute()
        
        # Update invoice status
        supabase.table("invoices").update({
            "status": "paid",
        }).eq("id", payload.invoice_id).execute()
        
        logger.info(f"Payment verified: invoice={payload.invoice_id}, utr={payload.utr}")
        return {"success": True, "status": "verified", "utr": payload.utr}
    except HTTPException:
        raise
    except Exception as e:
        logger.error(f"Webhook processing failed: {e}")
        raise HTTPException(status_code=500, detail="Payment verification failed")

# --- INTERNAL HELPERS ---

def _get_user_id(auth_id: str) -> str | None:
    """Get Orbitus user ID from auth_id."""
    if not supabase:
        return None
    try:
        result = supabase.table("users").select("id").eq("auth_id", auth_id).single().execute()
        return result.data["id"] if result.data else None
    except Exception:
        return None

def _get_school_id(auth_id: str) -> str | None:
    """Get school_id from auth_id."""
    if not supabase:
        return None
    try:
        result = supabase.table("users").select("school_id").eq("auth_id", auth_id).single().execute()
        return result.data["school_id"] if result.data else None
    except Exception:
        return None

if __name__ == "__main__":
    import uvicorn
    uvicorn.run("main:app", host="0.0.0.0", port=8000, reload=True)
