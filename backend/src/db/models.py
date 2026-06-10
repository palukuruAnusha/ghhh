import uuid
import secrets
from datetime import datetime, timezone
from sqlalchemy import String, Enum, DateTime, ForeignKey, JSON, Float, Text, Integer, Boolean, event
from sqlalchemy.orm import Mapped, mapped_column, relationship
from src.db.database import Base
import enum


# ─── Enums ────────────────────────────────────────────────

class OrgStatus(str, enum.Enum):
    PENDING_VERIFICATION = "PENDING_VERIFICATION"
    ACTIVE = "ACTIVE"
    SUSPENDED = "SUSPENDED"
    REJECTED = "REJECTED"

class UserRole(str, enum.Enum):
    SUPER_ADMIN = "SUPER_ADMIN"
    ORG_ADMIN = "ORG_ADMIN"
    OFFICER = "OFFICER"

class ReportStatus(str, enum.Enum):
    PENDING = "PENDING"
    PROCESSING = "PROCESSING"  # Background RAG task has started
    REVIEWED = "REVIEWED"
    FILED = "FILED"
    REJECTED = "REJECTED"
    FAILED = "FAILED"  # Background RAG task crashed


# ─── Organization (Tenant) ─────────────────────────────────

class Organization(Base):
    __tablename__ = "organizations"

    id: Mapped[str] = mapped_column(String, primary_key=True, default=lambda: f"org_{uuid.uuid4().hex[:8]}")
    name: Mapped[str] = mapped_column(String(255), nullable=False)
    email: Mapped[str] = mapped_column(String(255), unique=True, nullable=False)
    status: Mapped[OrgStatus] = mapped_column(Enum(OrgStatus), default=OrgStatus.PENDING_VERIFICATION)

    # API credentials (generated on approval)
    api_key: Mapped[str | None] = mapped_column(String(64), unique=True, nullable=True)
    webhook_url: Mapped[str | None] = mapped_column(String(512), nullable=True)
    whitelisted_ip: Mapped[str | None] = mapped_column(String(64), nullable=True)

    # Schema mapping — stored as JSON (the Dynamic Schema Mapper data)
    schema_map: Mapped[dict | None] = mapped_column(JSON, nullable=True)

    created_at: Mapped[datetime] = mapped_column(DateTime(timezone=True), default=lambda: datetime.now(timezone.utc))

    # Relationships
    users: Mapped[list["User"]] = relationship("User", back_populates="org", cascade="all, delete-orphan")
    reports: Mapped[list["SARReport"]] = relationship("SARReport", back_populates="org", cascade="all, delete-orphan")


# ─── User ─────────────────────────────────────────────────

class User(Base):
    __tablename__ = "users"

    id: Mapped[str] = mapped_column(String, primary_key=True, default=lambda: str(uuid.uuid4()))
    org_id: Mapped[str] = mapped_column(String, ForeignKey("organizations.id"), nullable=False)
    email: Mapped[str] = mapped_column(String(255), unique=True, nullable=False)
    password_hash: Mapped[str] = mapped_column(String(255), nullable=False)
    full_name: Mapped[str] = mapped_column(String(255), nullable=False)
    role: Mapped[UserRole] = mapped_column(Enum(UserRole), default=UserRole.OFFICER)
    is_active: Mapped[bool] = mapped_column(Boolean, default=True)

    created_at: Mapped[datetime] = mapped_column(DateTime(timezone=True), default=lambda: datetime.now(timezone.utc))

    # Relationships
    org: Mapped["Organization"] = relationship("Organization", back_populates="users")


# ─── SAR Report ───────────────────────────────────────────

class SARReport(Base):
    __tablename__ = "sar_reports"

    # Use a full UUID for the SAR ID to prevent primary key collisions at scale
    id: Mapped[str] = mapped_column(String, primary_key=True, default=lambda: f"SAR-{uuid.uuid4().hex[:12].upper()}")
    org_id: Mapped[str] = mapped_column(String, ForeignKey("organizations.id"), nullable=False)

    # Raw transaction data received from the bank's TMS (PII already masked)
    raw_alert: Mapped[dict] = mapped_column(JSON, nullable=False)

    # The re-hydrated PII mapping (stored temporarily, cleared after filing)
    pii_map: Mapped[dict | None] = mapped_column(JSON, nullable=True)

    # RAG output — easily swapped out when real RAG is implemented
    matched_regulations: Mapped[dict | None] = mapped_column(JSON, nullable=True)
    narrative: Mapped[str | None] = mapped_column(Text, nullable=True)
    confidence_score: Mapped[float | None] = mapped_column(Float, nullable=True)

    status: Mapped[ReportStatus] = mapped_column(Enum(ReportStatus), default=ReportStatus.PENDING)

    created_at: Mapped[datetime] = mapped_column(DateTime(timezone=True), default=lambda: datetime.now(timezone.utc))
    updated_at: Mapped[datetime] = mapped_column(DateTime(timezone=True), default=lambda: datetime.now(timezone.utc), onupdate=lambda: datetime.now(timezone.utc))

    # Relationships
    org: Mapped["Organization"] = relationship("Organization", back_populates="reports")


# ─── API Usage Log ────────────────────────────────────────

class ApiUsageLog(Base):
    __tablename__ = "api_usage_logs"

    id: Mapped[int] = mapped_column(Integer, primary_key=True, autoincrement=True)
    org_id: Mapped[str | None] = mapped_column(String, nullable=True)
    endpoint: Mapped[str] = mapped_column(String(255), nullable=False)
    method: Mapped[str] = mapped_column(String(10), nullable=False)
    status_code: Mapped[int] = mapped_column(Integer, nullable=False)
    response_time_ms: Mapped[int] = mapped_column(Integer, nullable=False)
    timestamp: Mapped[datetime] = mapped_column(DateTime(timezone=True), default=lambda: datetime.now(timezone.utc))


# ─── Auto-update 'updated_at' on ORM-level changes ────────────────────────────
# SQLAlchemy's column onupdate only fires on raw SQL UPDATE statements.
# This event listener handles ORM-level attribute changes (e.g., report.status = X).
@event.listens_for(SARReport, "before_update")
def receive_before_update(mapper, connection, target):
    target.updated_at = datetime.now(timezone.utc)
