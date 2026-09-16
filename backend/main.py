from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
from contextlib import asynccontextmanager
from backend.core.config import ALLOWED_ORIGINS, logger, get_supabase
from backend.api import telemetry, finance, reports, hr, library, operations, communications, academics, cms, platform

@asynccontextmanager
async def lifespan(app: FastAPI):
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
    allow_headers=["Authorization", "Content-Type"],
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

if __name__ == "__main__":
    import uvicorn
    uvicorn.run("main:app", host="0.0.0.0", port=8000, reload=True)

