from sqlalchemy.orm import Session
from app.models.integration import Integration
from app.schemas import LeadCreate
from app.services.field_mapping_service import apply_field_mapping
from app.services.lead_service import create_lead
from datetime import datetime


def sync_google_ads_leads(db: Session, integration: Integration):
    """Sync leads/conversions from Google Ads"""
    try:
        # Google Ads API integration
        # In production, use google-ads library
        
        # Mock data for now
        platform_data = {
            "name": "Bob Smith",
            "email": "bob@example.com",
            "phone": "+1234567892",
            "campaign": "Google Search Campaign",
            "keyword": "best product",
            "source": "google_ads"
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
            name=mapped_data.get("name") or platform_data.get("name"),
            email=mapped_data.get("email") or platform_data.get("email"),
            phone=mapped_data.get("phone") or platform_data.get("phone"),
            campaign_name=mapped_data.get("campaign_name") or platform_data.get("campaign"),
            keyword=mapped_data.get("keyword") or platform_data.get("keyword"),
            source=mapped_data.get("source") or platform_data.get("source"),
            raw_data=platform_data,
            lead_created_time=datetime.utcnow()
        )
        
        create_lead(db, integration.client_id, lead_data)
        
    except Exception as e:
        print(f"Error syncing Google Ads leads: {str(e)}")
        raise


def get_google_oauth_url(redirect_uri: str) -> str:
    """Generate Google OAuth URL"""
    from app.config import settings
    from urllib.parse import urlencode
    
    base_url = "https://accounts.google.com/o/oauth2/v2/auth"
    params = {
        "client_id": settings.GOOGLE_CLIENT_ID,
        "redirect_uri": redirect_uri,
        "response_type": "code",
        "scope": "https://www.googleapis.com/auth/adwords",
        "access_type": "offline",
        "prompt": "consent"
    }
    return f"{base_url}?{urlencode(params)}"
