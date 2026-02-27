from sqlalchemy.orm import Session
from app.models.integration import Integration
from app.integrations.facebook_service import sync_facebook_leads
from app.integrations.instagram_service import sync_instagram_leads
from app.integrations.google_ads_service import sync_google_ads_leads
from datetime import datetime


def trigger_sync(db: Session, client_id: int, integration_id: int):
    """Trigger lead sync for an integration"""
    integration = db.query(Integration).filter(
        Integration.id == integration_id,
        Integration.client_id == client_id
    ).first()
    
    if not integration or not integration.is_active:
        return
    
    # Sync based on platform
    if integration.platform.value == "facebook":
        sync_facebook_leads(db, integration)
    elif integration.platform.value == "instagram":
        sync_instagram_leads(db, integration)
    elif integration.platform.value == "google_ads":
        sync_google_ads_leads(db, integration)
    
    # Update last sync time
    integration.last_sync_at = datetime.utcnow()
    db.commit()
