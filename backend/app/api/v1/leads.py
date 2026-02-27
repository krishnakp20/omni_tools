from fastapi import APIRouter, Depends, HTTPException, status, Request, Query
from sqlalchemy.orm import Session
from typing import Optional
from app.database import get_db
from app.core.security import get_current_active_user
from app.models.user import User
from app.models.integration import Platform
from app.models.lead import LeadStatus
from app.schemas import (
    LeadResponse,
    LeadCreate,
    LeadUpdate,
    LeadFilter,
    LeadListResponse
)
from app.services.lead_service import (
    create_lead,
    get_leads,
    get_lead_by_id,
    update_lead,
    delete_lead
)
from app.core.audit import create_audit_log
from math import ceil
from datetime import datetime

router = APIRouter(prefix="/leads", tags=["Leads"])


@router.post("", response_model=LeadResponse, status_code=status.HTTP_201_CREATED)
async def create_lead_endpoint(
    lead_data: LeadCreate,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_active_user)
):
    """Create a new lead"""
    lead = create_lead(db, current_user.client_id, lead_data)
    return lead


@router.get("", response_model=LeadListResponse)
async def list_leads(
    platform: Optional[str] = Query(None),
    campaign_id: Optional[int] = Query(None),
    status_filter: Optional[str] = Query(None, alias="status"),
    date_from: Optional[datetime] = Query(None),
    date_to: Optional[datetime] = Query(None),
    search: Optional[str] = Query(None),
    page: int = Query(1, ge=1),
    page_size: int = Query(20, ge=1, le=100),
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_active_user)
):
    """List leads with filters and pagination"""
    # Convert empty strings to None and validate enum values
    platform_enum = None
    if platform and platform.strip():
        try:
            platform_enum = Platform(platform.strip().lower())
        except ValueError:
            raise HTTPException(
                status_code=status.HTTP_400_BAD_REQUEST,
                detail=f"Invalid platform value: {platform}. Must be one of: {[p.value for p in Platform]}"
            )
    
    status_enum = None
    if status_filter and status_filter.strip():
        try:
            status_enum = LeadStatus(status_filter.strip().lower())
        except ValueError:
            raise HTTPException(
                status_code=status.HTTP_400_BAD_REQUEST,
                detail=f"Invalid status value: {status_filter}. Must be one of: {[s.value for s in LeadStatus]}"
            )
    
    # Convert empty search string to None
    search_value = search.strip() if search and search.strip() else None
    
    filters = LeadFilter(
        platform=platform_enum,
        campaign_id=campaign_id,
        status=status_enum,
        date_from=date_from,
        date_to=date_to,
        search=search_value,
        page=page,
        page_size=page_size
    )
    leads, total = get_leads(db, current_user.client_id, filters)
    
    total_pages = ceil(total / filters.page_size) if filters.page_size > 0 else 0
    
    return LeadListResponse(
        leads=[LeadResponse.model_validate(lead) for lead in leads],
        total=total,
        page=filters.page,
        page_size=filters.page_size,
        total_pages=total_pages
    )


@router.get("/{lead_id}", response_model=LeadResponse)
async def get_lead(
    lead_id: int,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_active_user)
):
    """Get lead by ID"""
    lead = get_lead_by_id(db, current_user.client_id, lead_id)
    if not lead:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Lead not found"
        )
    return lead


@router.patch("/{lead_id}", response_model=LeadResponse)
async def update_lead_endpoint(
    lead_id: int,
    lead_update: LeadUpdate,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_active_user),
    request: Request = None
):
    """Update lead"""
    lead = update_lead(db, current_user.client_id, lead_id, lead_update)
    if not lead:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Lead not found"
        )
    
    create_audit_log(
        db=db,
        client_id=current_user.client_id,
        action="lead_updated",
        user_id=current_user.id,
        resource_type="lead",
        resource_id=lead_id,
        details=lead_update.model_dump(exclude_unset=True),
        ip_address=request.client.host if request else None
    )
    
    return lead


@router.delete("/{lead_id}", status_code=status.HTTP_204_NO_CONTENT)
async def delete_lead_endpoint(
    lead_id: int,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_active_user),
    request: Request = None
):
    """Delete lead"""
    success = delete_lead(db, current_user.client_id, lead_id)
    if not success:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Lead not found"
        )
    
    create_audit_log(
        db=db,
        client_id=current_user.client_id,
        action="lead_deleted",
        user_id=current_user.id,
        resource_type="lead",
        resource_id=lead_id,
        ip_address=request.client.host if request else None
    )


@router.post("/sync", status_code=status.HTTP_202_ACCEPTED)
async def sync_leads(
    integration_id: int,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_active_user)
):
    """Trigger lead sync for an integration"""
    # This will be handled by background tasks
    from app.services.sync_service import trigger_sync
    trigger_sync(db, current_user.client_id, integration_id)
    return {"message": "Lead sync initiated"}
