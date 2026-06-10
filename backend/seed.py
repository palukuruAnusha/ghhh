from sqlalchemy.orm import Session
from src.db.database import SessionLocal
from src.db.models import Organization, User, OrgStatus, UserRole
from src.core.security import hash_password
import uuid

def seed():
    db: Session = SessionLocal()
    try:
        # Check if Aegis org already exists
        org = db.query(Organization).filter(Organization.name == "Aegis Security Platform").first()
        if not org:
            org = Organization(
                id=f"org_{uuid.uuid4().hex[:8]}",
                name="Aegis Security Platform",
                email="platform@aegis.com",
                status=OrgStatus.ACTIVE
            )
            db.add(org)
            db.flush()
            print("Created Aegis Organization.")
        else:
            print("Aegis Organization already exists.")

        # Check if admin user already exists
        admin = db.query(User).filter(User.email == "admin@aegis.com").first()
        if not admin:
            admin = User(
                id=str(uuid.uuid4()),
                org_id=org.id,
                email="admin@aegis.com",
                full_name="System Administrator",
                password_hash=hash_password("admin123"),
                role=UserRole.SUPER_ADMIN,
                is_active=True
            )
            db.add(admin)
            print("Created admin@aegis.com user.")
        else:
            print("Admin user already exists.")

        db.commit()
        print("Seed complete.")
    except Exception as e:
        db.rollback()
        print(f"Error seeding database: {e}")
    finally:
        db.close()

if __name__ == "__main__":
    seed()
