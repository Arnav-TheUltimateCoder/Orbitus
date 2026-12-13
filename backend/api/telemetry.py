from fastapi import APIRouter, Depends, HTTPException
from backend.core.config import get_supabase, logger
from backend.core.security import require_tenant_context
from backend.models.schemas import TelemetryUpdate, DelayReport

router = APIRouter()

@router.post("/ingest")
def ingest_telemetry(data: TelemetryUpdate, context=Depends(require_tenant_context("admin","driver","teacher"))):
    try:
        supabase = get_supabase()
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))
    
    try:
        route = supabase.table("routes").select("id").eq("id", data.route_id).eq("school_id", context.school_id).limit(1).execute()
        if not route.data:
            raise HTTPException(status_code=403, detail="Route does not belong to this tenant")
        response = supabase.table("bus_telemetry").insert({
            "school_id": context.school_id,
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
        
        logger.info(f"Telemetry ingested for route {data.route_id} by user={context.user_id}")
        return {"success": True, "record_id": response.data[0]["id"] if response.data else None}
    except Exception as e:
        logger.error(f"Telemetry ingest failed: {e}")
        raise HTTPException(status_code=500, detail="Failed to store telemetry data")

@router.post("/delay")
def report_delay(data: DelayReport, context=Depends(require_tenant_context("admin","driver","teacher"))):
    try:
        supabase = get_supabase()
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))
    
    try:
        school_id = context.school_id
        user_id = context.user_id
        
        supabase.table("audit_logs").insert({
            "school_id": school_id,
            "user_id": user_id,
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

