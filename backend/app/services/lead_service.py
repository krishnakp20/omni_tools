from sqlalchemy.orm import Session
from sqlalchemy import and_, or_
from typing import Optional, List
from datetime import datetime
from app.models.lead import Lead, LeadStatus
from app.models.integration import Platform
from app.schemas import LeadCreate, LeadUpdate, LeadFilter


def create_lead(db: Session, client_id: int, lead_data: LeadCreate) -> Lead:
    """Create a new lead"""
    lead = Lead(
        client_id=client_id,
        integration_id=lead_data.integration_id,
        campaign_id=lead_data.campaign_id,
        platform=lead_data.platform,
        platform_lead_id=lead_data.platform_lead_id,
        name=lead_data.name,
        email=lead_data.email,
        phone=lead_data.phone,
        source=lead_data.source,
        campaign_name=lead_data.campaign_name,
        ad_set=lead_data.ad_set,
        keyword=lead_data.keyword,
        raw_data=lead_data.raw_data,
        lead_created_time=lead_data.lead_created_time
    )
    db.add(lead)
    db.commit()
    db.refresh(lead)
    return lead


def get_leads(
    db: Session,
    client_id: int,
    filters: LeadFilter
) -> tuple[List[Lead], int]:
    """Get leads with filters and pagination"""
    query = db.query(Lead).filter(Lead.client_id == client_id)
    
    # Apply filters
    if filters.platform:
        query = query.filter(Lead.platform == filters.platform)
    
    if filters.campaign_id:
        query = query.filter(Lead.campaign_id == filters.campaign_id)
    
    if filters.status:
        query = query.filter(Lead.status == filters.status)
    
    if filters.date_from:
        query = query.filter(Lead.lead_created_time >= filters.date_from)
    
    if filters.date_to:
        query = query.filter(Lead.lead_created_time <= filters.date_to)
    
    if filters.search:
        search_term = f"%{filters.search}%"
        query = query.filter(
            or_(
                Lead.name.like(search_term),
                Lead.email.like(search_term),
                Lead.phone.like(search_term)
            )
        )
    
    # Get total count
    total = query.count()
    
    # Apply pagination
    offset = (filters.page - 1) * filters.page_size
    leads = query.order_by(Lead.lead_created_time.desc()).offset(offset).limit(filters.page_size).all()
    
    return leads, total


def get_lead_by_id(db: Session, client_id: int, lead_id: int) -> Optional[Lead]:
    """Get lead by ID"""
    return db.query(Lead).filter(
        and_(Lead.id == lead_id, Lead.client_id == client_id)
    ).first()


def update_lead(
    db: Session,
    client_id: int,
    lead_id: int,
    lead_update: LeadUpdate
) -> Optional[Lead]:
    """Update lead"""
    lead = get_lead_by_id(db, client_id, lead_id)
    if not lead:
        return None
    
    if lead_update.status:
        lead.status = lead_update.status
    if lead_update.notes is not None:
        lead.notes = lead_update.notes
    
    db.commit()
    db.refresh(lead)
    return lead


def delete_lead(db: Session, client_id: int, lead_id: int) -> bool:
    """Delete lead"""
    lead = get_lead_by_id(db, client_id, lead_id)
    if not lead:
        return False
    
    db.delete(lead)
    db.commit()
    return True
