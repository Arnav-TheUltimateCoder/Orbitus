import os
import logging
from pathlib import Path
from dotenv import load_dotenv
from supabase import create_client, Client

_PROJECT_ROOT = Path(__file__).resolve().parents[2]
for _env_file in (".env.local", ".env"):
    _env_path = _PROJECT_ROOT / _env_file
    if _env_path.is_file():
        load_dotenv(_env_path)

logging.basicConfig(level=logging.INFO, format="%(asctime)s - %(name)s - %(levelname)s - %(message)s")
logger = logging.getLogger("orbitus.core")

ALLOWED_ORIGINS = [
    "http://localhost:3000",
    "https://orbitus.onrender.com",
    "http://localhost:8000",
    "https://orbitus.study",
    "https://www.orbitus.study",
]

SUPABASE_URL = os.environ.get("NEXT_PUBLIC_SUPABASE_URL")
SUPABASE_KEY = os.environ.get("SUPABASE_SERVICE_ROLE_KEY")

supabase: Client | None = None
if SUPABASE_URL and SUPABASE_KEY:
    try:
        supabase = create_client(SUPABASE_URL, SUPABASE_KEY)
        logger.info("Supabase client initialized with Service Role.")
    except Exception as e:
        logger.error(f"Failed to initialize Supabase client: {e}")
else:
    logger.warning("Supabase credentials missing. Backend operating in disconnected mode.")

def get_supabase() -> Client:
    if not supabase:
        raise Exception("Supabase is not configured.")
    return supabase

def validate_production_config() -> None:
    if os.environ.get("ENV", "").lower() != "production":
        return

    required = (
        "NEXT_PUBLIC_SUPABASE_URL",
        "NEXT_PUBLIC_SUPABASE_ANON_KEY",
        "SUPABASE_SERVICE_ROLE_KEY",
    )
    missing = [name for name in required if not os.environ.get(name)]
    if missing:
        raise RuntimeError(
            "Production startup blocked; missing required environment variables: "
            + ", ".join(missing)
        )

