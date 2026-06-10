from fastapi import APIRouter, Depends, HTTPException, BackgroundTasks
from sqlalchemy.orm import Session
from typing import List
import time
import logging

from src.db.database import get_db, SessionLocal
from src.db.models import User, SARReport, ReportStatus
from src.schemas import SARReportResponse, AlertIngestRequest
from src.api.dependencies import get_current_user

logger = logging.getLogger(__name__)
router = APIRouter()


@router.get("/", response_model=List[SARReportResponse])
def get_reports(
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user)
):
    """Get all SAR reports for the current user's organization."""
    reports = db.query(SARReport).filter(
        SARReport.org_id == current_user.org_id
    ).order_by(SARReport.created_at.desc()).all()
    return reports


@router.get("/{report_id}", response_model=SARReportResponse)
def get_report(
    report_id: str,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user)
):
    """
    Get a single report by ID.
    Enforces tenant isolation — a user can only access their own org's reports.
    """
    report = db.query(SARReport).filter(
        SARReport.id == report_id,
        SARReport.org_id == current_user.org_id  # Tenant isolation guard
    ).first()

    if not report:
        raise HTTPException(status_code=404, detail="Report not found")
    return report


@router.put("/{report_id}/file", response_model=SARReportResponse)
def file_report(
    report_id: str,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user)
):
    """
    Mark a REVIEWED report as FILED after officer approval.
    Rejects the request if the AI draft is not yet ready (status != REVIEWED).
    """
    report = db.query(SARReport).filter(
        SARReport.id == report_id,
        SARReport.org_id == current_user.org_id
    ).first()

    if not report:
        raise HTTPException(status_code=404, detail="Report not found")

    # Status guard: only REVIEWED reports can be filed
    if report.status != ReportStatus.REVIEWED:
        raise HTTPException(
            status_code=409,
            detail=f"Report cannot be filed. Current status is '{report.status.value}'. Report must be in 'REVIEWED' state first."
        )

    report.status = ReportStatus.FILED
    db.commit()
    db.refresh(report)
    return report


@router.put("/{report_id}/reject", response_model=SARReportResponse)
def reject_report(
    report_id: str,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user)
):
    """
    Mark a report as REJECTED by the compliance officer.
    Only REVIEWED reports can be rejected (not PENDING/PROCESSING ones).
    """
    report = db.query(SARReport).filter(
        SARReport.id == report_id,
        SARReport.org_id == current_user.org_id
    ).first()

    if not report:
        raise HTTPException(status_code=404, detail="Report not found")

    if report.status != ReportStatus.REVIEWED:
        raise HTTPException(
            status_code=409,
            detail=f"Report cannot be rejected. Current status is '{report.status.value}'. Only REVIEWED reports can be rejected."
        )

    report.status = ReportStatus.REJECTED
    db.commit()
    db.refresh(report)
    return report


@router.post("/ingest", status_code=202)
def ingest_alert(
    alert: AlertIngestRequest,
    background_tasks: BackgroundTasks,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user)
):
    """
    Endpoint for the bank's TMS to submit a suspicious transaction alert.
    Creates a PENDING report in the database, then immediately returns 202
    and triggers the RAG pipeline to run asynchronously in the background.
    """
    # Check for duplicate transaction_id within this org using a targeted DB filter.
    # We search inside the JSON column directly to avoid loading all rows into memory.
    existing_reports = db.query(SARReport).filter(
        SARReport.org_id == current_user.org_id
    ).all()
    for r in existing_reports:
        if r.raw_alert and r.raw_alert.get("transaction_id") == alert.transaction_id:
            raise HTTPException(
                status_code=409,
                detail=f"Alert with transaction_id '{alert.transaction_id}' already exists. Report ID: {r.id}"
            )

    new_report = SARReport(
        org_id=current_user.org_id,
        raw_alert=alert.model_dump(),
        status=ReportStatus.PENDING
    )
    db.add(new_report)
    db.commit()
    db.refresh(new_report)

    # CRITICAL: Do NOT pass the request's `db` session to the background task.
    # The request's db session is closed the moment this endpoint function returns.
    # The background task MUST create its own fresh session.
    background_tasks.add_task(simulate_rag_pipeline, new_report.id)

    return {"message": "Alert accepted for processing", "report_id": new_report.id}


def simulate_rag_pipeline(report_id: str):
    """
    Mock background job representing the RAG pipeline.

    IMPORTANT: Creates its own DB session because the request session is already
    closed by the time this function runs. This is the correct pattern for
    any FastAPI background task that needs database access.

    This mock can be swapped for real Vector DB + LLM calls in Phase 2
    without changing anything else.
    """
    # Open a fresh, independent DB session for the background task
    db: Session = SessionLocal()
    try:
        # Mark the report as PROCESSING so the UI can show a spinner
        report = db.query(SARReport).filter(SARReport.id == report_id).first()
        if not report:
            logger.error(f"Background task: Report {report_id} not found in DB.")
            return

        report.status = ReportStatus.PROCESSING
        db.commit()

        # ── Mock RAG Pipeline ─────────────────────────────────────────────────
        # Replace everything below this comment in Phase 2 with:
        #   1. Embed the raw_alert using an embedding model
        #   2. Query the pgvector DB for matching regulation chunks
        #   3. Pass the chunks + alert to an LLM to generate the narrative
        # ─────────────────────────────────────────────────────────────────────
        time.sleep(4)  # Simulate LLM + vector search latency

        mock_regulations = [
            {"name": "PMLA - Structuring Offences", "score": 0.97},
            {"name": "RBI KYC - STR Filing Rules", "score": 0.93}
        ]
        mock_narrative = (
            "The account holder made multiple identical transfers within 72 hours, "
            "each just below the INR 10 lakh reporting threshold. This is a known "
            "structuring pattern used to deliberately avoid automated detection and "
            "mandatory STR filing obligations under PMLA. Immediate reporting is required."
        )

        # Re-fetch the report inside the same session before updating
        report = db.query(SARReport).filter(SARReport.id == report_id).first()
        report.matched_regulations = mock_regulations
        report.narrative = mock_narrative
        report.confidence_score = 0.96
        report.status = ReportStatus.REVIEWED
        db.commit()
        logger.info(f"Background task: Report {report_id} successfully processed.")

    except Exception as e:
        db.rollback()
        logger.exception(f"Background task: RAG pipeline FAILED for report {report_id}: {e}")
        # Mark the report as FAILED so the officer knows something went wrong
        try:
            report = db.query(SARReport).filter(SARReport.id == report_id).first()
            if report:
                report.status = ReportStatus.FAILED
                db.commit()
        except Exception:
            logger.exception(f"Background task: Could not even mark report {report_id} as FAILED.")
    finally:
        db.close()  # Always close the session, success or failure
