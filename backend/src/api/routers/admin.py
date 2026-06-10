from fastapi import APIRouter, Depends, HTTPException, status
from sqlalchemy.orm import Session
from typing import List
import secrets

from src.db.database import get_db
from src.db.models import User, Organization, OrgStatus
from src.schemas import OrganizationResponse
from src.api.dependencies import require_super_admin

router = APIRouter()

# All endpoints in this router require the user to be a SUPER_ADMIN.
# The Depends(require_super_admin) guard enforces this at the route level.


@router.get("/organizations", response_model=List[OrganizationResponse])
def get_all_organizations(
    db: Session = Depends(get_db),
    admin_user: User = Depends(require_super_admin)
):
    """
    Get all organizations (banks).
    Used by the Tenant Directory and Verification Queue.
    """
    return db.query(Organization).order_by(Organization.created_at.desc()).all()


@router.put("/organizations/{org_id}/approve", response_model=OrganizationResponse)
def approve_organization(
    org_id: str,
    db: Session = Depends(get_db),
    admin_user: User = Depends(require_super_admin)
):
    """
    Approve a pending organization. Generates API key and sets status to ACTIVE.
    """
    org = db.query(Organization).filter(Organization.id == org_id).first()
    if not org:
        raise HTTPException(status_code=404, detail="Organization not found")
    if org.status != OrgStatus.PENDING_VERIFICATION:
        raise HTTPException(status_code=409, detail=f"Organization is already '{org.status.value}', cannot approve.")

    org.status = OrgStatus.ACTIVE
    org.api_key = f"sk_live_{secrets.token_hex(16)}"
    db.commit()
    db.refresh(org)
    return org


@router.put("/organizations/{org_id}/reject", response_model=OrganizationResponse)
def reject_organization(
    org_id: str,
    db: Session = Depends(get_db),
    admin_user: User = Depends(require_super_admin)
):
    """
    Reject a pending organization registration.
    """
    org = db.query(Organization).filter(Organization.id == org_id).first()
    if not org:
        raise HTTPException(status_code=404, detail="Organization not found")
    if org.status != OrgStatus.PENDING_VERIFICATION:
        raise HTTPException(status_code=409, detail=f"Organization is already '{org.status.value}', cannot reject.")

    org.status = OrgStatus.REJECTED
    db.commit()
    db.refresh(org)
    return org


@router.put("/organizations/{org_id}/suspend", response_model=OrganizationResponse)
def toggle_suspend_organization(
    org_id: str,
    db: Session = Depends(get_db),
    admin_user: User = Depends(require_super_admin)
):
    """
    Toggle an organization between ACTIVE and SUSPENDED.
    Suspending an org immediately invalidates their API key usage.
    """
    org = db.query(Organization).filter(Organization.id == org_id).first()
    if not org:
        raise HTTPException(status_code=404, detail="Organization not found")

    if org.status == OrgStatus.ACTIVE:
        org.status = OrgStatus.SUSPENDED
    elif org.status == OrgStatus.SUSPENDED:
        org.status = OrgStatus.ACTIVE
    else:
        raise HTTPException(
            status_code=409,
            detail=f"Cannot suspend/unsuspend an org with status '{org.status.value}'. Only ACTIVE or SUSPENDED orgs can be toggled."
        )

    db.commit()
    db.refresh(org)
    return org


@router.delete("/organizations/{org_id}", status_code=204)
def delete_organization(
    org_id: str,
    db: Session = Depends(get_db),
    admin_user: User = Depends(require_super_admin)
):
    """
    Permanently delete an organization and all associated data (users, reports).
    Cascade delete is handled by the FK relationships defined in the ORM models.
    """
    org = db.query(Organization).filter(Organization.id == org_id).first()
    if not org:
        raise HTTPException(status_code=404, detail="Organization not found")

    db.delete(org)
    db.commit()
    # 204 No Content — return nothing
