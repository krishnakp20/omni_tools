from sqlalchemy.orm import Session
from typing import Optional
from app.models.integration import Integration, Platform
from app.schemas import IntegrationCreate


def create_integration(
    db: Session,
    client_id: int,
    integration_data: IntegrationCreate
) -> Integration:
    """Create or update integration"""
    # Check if integration exists
    existing = db.query(Integration).filter(
        Integration.client_id == client_id,
        Integration.platform == integration_data.platform,
        Integration.account_id == integration_data.account_id
    ).first()
    
    if existing:
        existing.access_token = integration_data.access_token
        existing.refresh_token = integration_data.refresh_token
        existing.token_expires_at = integration_data.token_expires_at
        existing.account_name = integration_data.account_name
        existing.is_active = True
        db.commit()
        db.refresh(existing)
        return existing
    
    integration = Integration(
        client_id=client_id,
        platform=integration_data.platform,
        account_id=integration_data.account_id,
        account_name=integration_data.account_name,
        access_token=integration_data.access_token,
        refresh_token=integration_data.refresh_token,
        token_expires_at=integration_data.token_expires_at
    )
    db.add(integration)
    db.commit()
    db.refresh(integration)
    return integration


def get_integrations(db: Session, client_id: int) -> list[Integration]:
    """Get all integrations for a client"""
    return db.query(Integration).filter(
        Integration.client_id == client_id,
        Integration.is_active == True
    ).all()


def get_integration_by_id(
    db: Session,
    client_id: int,
    integration_id: int
) -> Optional[Integration]:
    """Get integration by ID"""
    return db.query(Integration).filter(
        Integration.id == integration_id,
        Integration.client_id == client_id
    ).first()


def delete_integration(
    db: Session,
    client_id: int,
    integration_id: int
) -> bool:
    """Delete integration (soft delete)"""
    integration = get_integration_by_id(db, client_id, integration_id)
    if not integration:
        return False
    
    integration.is_active = False
    db.commit()
    return True
