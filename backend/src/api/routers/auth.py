from fastapi import APIRouter, Depends, HTTPException, status
from sqlalchemy.orm import Session
from src.db.database import get_db
from src.db.models import User, Organization, UserRole, OrgStatus
from src.schemas import UserCreate, LoginRequest, Token, MeResponse, UserResponse, OrganizationResponse
from src.core.security import hash_password, verify_password, create_access_token
from src.api.dependencies import get_current_user

router = APIRouter()


@router.post("/register", response_model=Token, status_code=201)
def register(user_in: UserCreate, db: Session = Depends(get_db)):
    """
    Register a new bank organization and its first admin user.
    Both the org and user are created in a single atomic transaction —
    if either fails, the entire thing is rolled back (no partial data).
    """
    # Check if user already exists
    if db.query(User).filter(User.email == user_in.email).first():
        raise HTTPException(status_code=400, detail="Email already registered")

    # Check if an org with the same name already exists
    if db.query(Organization).filter(Organization.name == user_in.org_name).first():
        raise HTTPException(status_code=400, detail="An organization with this name already exists")

    try:
        # Create Organization first
        org = Organization(
            name=user_in.org_name,
            email=user_in.email,
            status=OrgStatus.PENDING_VERIFICATION
        )
        db.add(org)
        db.flush()  # Get the org ID without committing the full transaction

        # Create the Admin User linked to that org
        user = User(
            email=user_in.email,
            full_name=user_in.full_name,
            password_hash=hash_password(user_in.password),
            org_id=org.id,
            role=UserRole.ORG_ADMIN
        )
        db.add(user)
        db.commit()
        db.refresh(user)

    except Exception:
        db.rollback()  # Atomically undo both the org and user if anything fails
        raise HTTPException(
            status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
            detail="Failed to create account. Please try again."
        )

    access_token = create_access_token(data={"sub": user.id, "org_id": org.id, "role": user.role.value})
    return {
        "access_token": access_token,
        "token_type": "bearer",
        "user_id": user.id,
        "org_id": org.id,
        "role": user.role
    }


@router.post("/login", response_model=Token)
def login(credentials: LoginRequest, db: Session = Depends(get_db)):
    """
    Log in with email and password. Returns a JWT Bearer token.
    Uses a constant-time password check to prevent timing attacks.
    """
    user = db.query(User).filter(User.email == credentials.email).first()

    # Intentionally give the SAME error for both "user not found" and "wrong password"
    # This prevents attackers from knowing which emails are registered (enumeration attack)
    if not user or not verify_password(credentials.password, user.password_hash):
        raise HTTPException(
            status_code=status.HTTP_401_UNAUTHORIZED,
            detail="Incorrect email or password",
            headers={"WWW-Authenticate": "Bearer"},
        )

    if not user.is_active:
        raise HTTPException(
            status_code=status.HTTP_403_FORBIDDEN,
            detail="Your account has been deactivated. Please contact support."
        )

    access_token = create_access_token(data={"sub": user.id, "org_id": user.org_id, "role": user.role.value})
    return {
        "access_token": access_token,
        "token_type": "bearer",
        "user_id": user.id,
        "org_id": user.org_id,
        "role": user.role
    }


@router.get("/me", response_model=MeResponse)
def get_me(current_user: User = Depends(get_current_user), db: Session = Depends(get_db)):
    """
    Returns the currently authenticated user and their organization details.
    Used by the Settings page and PortalLayout to display real credentials and status.
    """
    org = db.query(Organization).filter(Organization.id == current_user.org_id).first()
    if not org:
        raise HTTPException(status_code=404, detail="Organization not found")

    return {
        "user": UserResponse.model_validate(current_user),
        "org": OrganizationResponse.model_validate(org),
    }
