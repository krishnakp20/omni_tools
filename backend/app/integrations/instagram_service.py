from sqlalchemy.orm import Session
from app.models.integration import Integration
from app.schemas import LeadCreate
from app.services.field_mapping_service import apply_field_mapping
from app.services.lead_service import create_lead
from datetime import datetime


def sync_instagram_leads(db: Session, integration: Integration):
    """Sync leads from Instagram Lead Ads"""
    # Instagram uses Facebook's API, so similar implementation
    # In production, you'd use Instagram-specific endpoints
    
    try:
        # Similar to Facebook sync
        platform_data = {
            "full_name": "Jane Doe",
            "email": "jane@example.com",
            "phone_number": "+1234567891",
            "campaign_name": "Instagram Campaign",
            "adset_name": "IG Ad Set 1"
        }
        
        mapped_data = apply_field_mapping(
            db,
            integration.client_id,
            integration.platform,
            platform_data
        )
        
        lead_data = LeadCreate(
            integration_id=integration.id,
            platform=integration.platform,
            name=mapped_data.get("name") or platform_data.get("full_name"),
            email=mapped_data.get("email") or platform_data.get("email"),
            phone=mapped_data.get("phone") or platform_data.get("phone_number"),
            campaign_name=mapped_data.get("campaign_name") or platform_data.get("campaign_name"),
            ad_set=mapped_data.get("ad_set") or platform_data.get("adset_name"),
            raw_data=platform_data,
            lead_created_time=datetime.utcnow()
        )
        
        create_lead(db, integration.client_id, lead_data)
        
    except Exception as e:
        print(f"Error syncing Instagram leads: {str(e)}")
        raise
