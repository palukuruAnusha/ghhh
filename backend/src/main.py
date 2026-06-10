import time
import os
import logging
from fastapi import FastAPI, Request
from fastapi.middleware.cors import CORSMiddleware
from sqlalchemy.orm import Session
from src.api.routers import auth, reports, admin, settings
from src.db.database import SessionLocal
from src.db.models import ApiUsageLog

logger = logging.getLogger(__name__)

app = FastAPI(
    title="Aegis API",
    description="Backend API for the Aegis SAR Generation Platform",
    version="1.0.0"
)

# ─── CORS ─────────────────────────────────────────────────────────────────────
# In production, set ALLOWED_ORIGINS env var to your frontend's exact URL.
# Example: ALLOWED_ORIGINS=https://aegis.yourcompany.com
# During local development, it defaults to allowing all origins.
_raw_origins = os.getenv("ALLOWED_ORIGINS", "*")
allowed_origins = [o.strip() for o in _raw_origins.split(",")] if _raw_origins != "*" else ["*"]

app.add_middleware(
    CORSMiddleware,
    allow_origins=allowed_origins,
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)


# ─── API Usage Logging Middleware ─────────────────────────────────────────────
# Writes every request + response time to the api_usage_logs table.
# This is what populates the Telemetry dashboard.
@app.middleware("http")
async def log_api_usage(request: Request, call_next):
    start_time = time.time()
    response = await call_next(request)
    elapsed_ms = int((time.time() - start_time) * 1000)

    # Skip logging for health checks and docs to avoid noise
    path = request.url.path
    if path in ("/", "/docs", "/openapi.json", "/redoc"):
        return response

    # Write log asynchronously — if this fails, we don't want to crash the request
    db: Session = SessionLocal()
    try:
        # Extract org_id from path if available (best-effort)
        log = ApiUsageLog(
            org_id=None,  # Will be enriched in Phase 2 via token decode
            endpoint=path,
            method=request.method,
            status_code=response.status_code,
            response_time_ms=elapsed_ms,
        )
        db.add(log)
        db.commit()
    except Exception:
        logger.exception("Failed to write API usage log")
        db.rollback()
    finally:
        db.close()

    return response


# ─── Routers ──────────────────────────────────────────────────────────────────
app.include_router(auth.router,     prefix="/api/v1/auth",     tags=["Authentication"])
app.include_router(reports.router,  prefix="/api/v1/reports",  tags=["Reports"])
app.include_router(admin.router,    prefix="/api/v1/admin",    tags=["Admin Portal"])
app.include_router(settings.router, prefix="/api/v1/settings", tags=["Settings"])


@app.get("/")
def health_check():
    return {"status": "ok", "message": "Aegis API is running"}
