import os
from dotenv import load_dotenv

load_dotenv()

DATABASE_URL: str = os.getenv("DATABASE_URL", "")
SECRET_KEY: str = os.getenv("SECRET_KEY", "")
ACCESS_TOKEN_EXPIRE_MINUTES: int = int(os.getenv("ACCESS_TOKEN_EXPIRE_MINUTES", "480"))
ALGORITHM: str = "HS256"

# ─── Hard fail at startup if critical config is missing ──────────────────────
# This prevents the server from silently running with broken security settings.
# Think of this as Spring Boot's @Value + @PostConstruct validation.
_missing = []
if not DATABASE_URL:
    _missing.append("DATABASE_URL")
if not SECRET_KEY:
    _missing.append("SECRET_KEY")

if _missing:
    raise EnvironmentError(
        f"FATAL: Missing required environment variables: {', '.join(_missing)}. "
        f"Please copy backend/.env.example to backend/.env and fill in the values."
    )
