from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy.orm import Session

from src.db.database import get_db
from src.db.models import User, Organization
from src.schemas import OrganizationResponse, WebhookUpdate, IpUpdate, SchemaUpdate
from src.api.dependencies import get_current_user

router = APIRouter()


def _get_active_org(current_user: User, db: Session) -> Organization:
    """
    Helper: fetch the current user's org and verify it is ACTIVE.
    Settings can only be modified by active organizations.
    """
    org = db.query(Organization).filter(Organization.id == current_user.org_id).first()
    if not org:
        raise HTTPException(status_code=404, detail="Organization not found")
    from src.db.models import OrgStatus
    if org.status != OrgStatus.ACTIVE:
        raise HTTPException(
            status_code=403,
            detail="Settings can only be modified once your organization is ACTIVE."
        )
    return org


@router.get("/", response_model=OrganizationResponse)
def get_settings(
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db)
):
    """Return the current org's settings (same as /auth/me org, for convenience)."""
    org = db.query(Organization).filter(Organization.id == current_user.org_id).first()
    if not org:
        raise HTTPException(status_code=404, detail="Organization not found")
    return org


@router.put("/webhook", response_model=OrganizationResponse)
def update_webhook(
    body: WebhookUpdate,
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db)
):
    """Update the webhook callback URL for this organization."""
    org = _get_active_org(current_user, db)
    org.webhook_url = body.webhook_url
    db.commit()
    db.refresh(org)
    return org


@router.put("/ip", response_model=OrganizationResponse)
def update_whitelisted_ip(
    body: IpUpdate,
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db)
):
    """
    Update the whitelisted IP address for inbound requests.
    Only requests from this IP will be accepted on the ingest endpoint.
    """
    org = _get_active_org(current_user, db)
    org.whitelisted_ip = body.whitelisted_ip
    db.commit()
    db.refresh(org)
    return org


@router.put("/schema", response_model=OrganizationResponse)
def update_schema_map(
    body: SchemaUpdate,
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db)
):
    """
    Save the dynamic JSON schema mapping for this organization.
    Maps the bank's internal payload keys to the standard Aegis fields.
    """
    org = _get_active_org(current_user, db)
    org.schema_map = body.schema_map
    db.commit()
    db.refresh(org)
    return org
