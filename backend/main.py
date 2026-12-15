from fastapi import FastAPI, Request
from fastapi.responses import JSONResponse
from fastapi.exceptions import RequestValidationError
from starlette.exceptions import HTTPException as StarletteHTTPException
import uuid
import traceback
import os
from fastapi.middleware.cors import CORSMiddleware
from contextlib import asynccontextmanager
from backend.core.config import ALLOWED_ORIGINS, logger, get_supabase, validate_production_config
from backend.api import telemetry, finance, reports, hr, library, operations, communications, academics, cms, platform, admin, sync, reception, tenants

@asynccontextmanager
async def lifespan(app: FastAPI):
    validate_production_config()
    logger.info("Orbitus Python Backend Modular initialized.")
    yield
    logger.info("Orbitus Python Backend shutting down.")

app = FastAPI(
    title="Orbitus Backend API",
    description="Python compute layer for Orbitus School OS",
    version="2.0.1",
    lifespan=lifespan,
)

app.add_middleware(
    CORSMiddleware,
    allow_origins=ALLOWED_ORIGINS,
    allow_credentials=True,
    allow_methods=["GET", "POST", "PUT", "PATCH", "DELETE"],
    allow_headers=["Authorization", "Content-Type", "X-School-ID", "X-Tenant-Slug", "X-Device-Fingerprint"],
)

app.include_router(telemetry.router, prefix="/api/v1/telemetry", tags=["Telemetry"])
app.include_router(finance.router, prefix="/api/v1", tags=["Finance"])
app.include_router(reports.router, prefix="/api/v1", tags=["Reports"])
app.include_router(hr.router, prefix="/api/v1/hr", tags=["HR & Payroll"])
app.include_router(library.router, prefix="/api/v1/library", tags=["Library"])
app.include_router(operations.router, prefix="/api/v1/operations", tags=["Operations"])
app.include_router(communications.router, prefix="/api/v1/comms", tags=["Communications"])
app.include_router(academics.router, prefix="/api/v1/academics", tags=["Academics"])
app.include_router(cms.router, prefix="/api/v1/cms", tags=["School CMS"])
app.include_router(platform.router, prefix="/api/v1/platform", tags=["Platform SuperAdmin"])
app.include_router(admin.router, prefix="/api/v1/admin", tags=["Admin"])
app.include_router(sync.router, prefix="/api/v1/sync", tags=["Offline Sync"])
app.include_router(reception.router, prefix="/api/v1/reception", tags=["Reception"])
app.include_router(reception.router, prefix="/api/reception", tags=["Reception"])
app.include_router(tenants.public_router, prefix="/api/public", tags=["Public Tenant"])
app.include_router(tenants.policy_router, prefix="/api/v1/admin", tags=["Tenant Policy"])
app.include_router(tenants.policy_router, prefix="/api/admin", tags=["Tenant Policy"])
app.include_router(tenants.superadmin_router, prefix="/api/superadmin", tags=["SuperAdmin Schools"])

try:
    from backend.mcp_server.server import mcp as orbitus_mcp
    app.mount("/mcp", orbitus_mcp.streamable_http_app())
except Exception as exc:
    logger.warning("Orbitus MCP HTTP mount skipped: %s", exc)

@app.middleware("http")
async def add_security_headers(request: Request, call_next):
    response = await call_next(request)
    response.headers["Cache-Control"] = "no-store, no-cache, must-revalidate, private"
    response.headers["Pragma"] = "no-cache"
    response.headers["X-Content-Type-Options"] = "nosniff"
    response.headers["X-Frame-Options"] = "DENY"
    response.headers["Strict-Transport-Security"] = "max-age=31536000; includeSubDomains"
    return response

@app.exception_handler(RequestValidationError)
async def validation_exception_handler(request: Request, exc: RequestValidationError):
    request_id = uuid.uuid4().hex
    logger.warning("Validation error request_id=%s path=%s", request_id, request.url.path)
    return JSONResponse(
        status_code=422,
        content={"detail": "Invalid request", "request_id": request_id},
    )

@app.exception_handler(StarletteHTTPException)
async def http_exception_handler(request: Request, exc: StarletteHTTPException):
    request_id = uuid.uuid4().hex
    if exc.status_code >= 500:
        logger.error("HTTP error request_id=%s path=%s status=%s", request_id, request.url.path, exc.status_code)
    detail = exc.detail
    if os.environ.get("ENV", "").lower() == "production" and exc.status_code >= 500:
        detail = "Internal server error"
    return JSONResponse(
        status_code=exc.status_code,
        content={"detail": detail, "request_id": request_id},
    )

@app.exception_handler(Exception)
async def unhandled_exception_handler(request: Request, exc: Exception):
    request_id = uuid.uuid4().hex
    logger.error(
        "Unhandled exception request_id=%s path=%s traceback=%s",
        request_id,
        request.url.path,
        traceback.format_exc(),
    )
    return JSONResponse(
        status_code=500,
        content={
            "detail": "Internal server error",
            "request_id": request_id,
        },
    )

@app.get("/")
def health_check():
    try:
        sb = get_supabase()
        db_status = "connected"
    except:
        db_status = "not_configured"
        
    return {
        "status": "online",
        "service": "Orbitus Modular Backend",
        "version": "2.0.1",
        "database": db_status,
    }

@app.get("/api/health")
def api_health_check():
    try:
        get_supabase()
        database = "connected"
    except Exception:
        database = "not_configured"
    return {
        "status": "online",
        "database": database,
        "service": "orbitus-fastapi",
    }

if __name__ == "__main__":
    import uvicorn
    uvicorn.run("main:app", host="0.0.0.0", port=8000, reload=True)

