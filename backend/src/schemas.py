from pydantic import BaseModel, EmailStr, Field, field_validator
from typing import Optional, List, Dict, Any
from datetime import datetime
from src.db.models import OrgStatus, UserRole, ReportStatus


# ─── Auth & User Schemas ──────────────────────────────────

class UserCreate(BaseModel):
    email: EmailStr
    password: str = Field(..., min_length=8, max_length=72)  # bcrypt silently truncates >72 chars
    full_name: str = Field(..., min_length=1, max_length=255)
    org_name: str = Field(..., min_length=2, max_length=255)

    @field_validator("password")
    @classmethod
    def password_strength(cls, v: str) -> str:
        if v.strip() == "":
            raise ValueError("Password cannot be blank or whitespace only")
        return v

# Login has its own schema — no need to send org_name/full_name during login
class LoginRequest(BaseModel):
    email: EmailStr
    password: str = Field(..., min_length=1)

class Token(BaseModel):
    access_token: str
    token_type: str = "bearer"
    user_id: str
    org_id: str
    role: UserRole

class UserResponse(BaseModel):
    id: str
    email: str
    full_name: str
    role: UserRole
    org_id: str

    class Config:
        from_attributes = True


# ─── Organization Schemas ─────────────────────────────────

class OrganizationResponse(BaseModel):
    id: str
    name: str
    email: str
    status: OrgStatus
    api_key: Optional[str] = None
    webhook_url: Optional[str] = None
    whitelisted_ip: Optional[str] = None
    schema_map: Optional[Dict[str, Any]] = None
    created_at: datetime

    class Config:
        from_attributes = True

# The response for GET /auth/me — returns the current user + their org details
class MeResponse(BaseModel):
    user: UserResponse
    org: OrganizationResponse

# Settings update schemas (used by PUT /api/v1/settings/*)
class WebhookUpdate(BaseModel):
    webhook_url: str = Field(..., min_length=5, max_length=512)

class IpUpdate(BaseModel):
    whitelisted_ip: str = Field(..., min_length=7, max_length=64)

class SchemaUpdate(BaseModel):
    schema_map: Dict[str, Any]


# ─── SAR Report Schemas ───────────────────────────────────

class RegulationMatch(BaseModel):
    name: str
    score: float

class ReportDraft(BaseModel):
    narrative: str
    matched_regulations: List[RegulationMatch]
    confidence_score: float

class SARReportResponse(BaseModel):
    id: str
    org_id: str
    status: ReportStatus
    raw_alert: Optional[Dict[str, Any]] = None
    narrative: Optional[str] = None
    matched_regulations: Optional[List[Dict[str, Any]]] = None
    confidence_score: Optional[float] = None
    created_at: datetime
    updated_at: datetime

    class Config:
        from_attributes = True

# Used by the TMS to POST an alert
class AlertIngestRequest(BaseModel):
    transaction_id: str = Field(..., min_length=1, max_length=255)
    amount: float = Field(..., gt=0)  # amount must be positive
    currency: str = Field(default="INR", min_length=3, max_length=3)
    alert_type: str = Field(..., min_length=1)
    customer_profile: Dict[str, Any]
    transaction_history: List[Dict[str, Any]]
