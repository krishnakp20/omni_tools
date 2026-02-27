from sqlalchemy.orm import Session
from typing import Optional, Dict, List
from app.models.integration import Integration
from app.models.lead import Lead
from app.models.campaign import Campaign
from app.schemas import LeadCreate
from app.services.field_mapping_service import apply_field_mapping
from app.services.lead_service import create_lead
from datetime import datetime
import requests
import json
from requests.exceptions import HTTPError


def sync_facebook_leads(db: Session, integration: Integration):
    """Sync leads from Facebook Lead Ads"""
    try:
        access_token = integration.access_token
        if not access_token:
            raise ValueError("Facebook integration has no access token")

        # 1) Get pages the user manages
        pages_url = "https://graph.facebook.com/v18.0/me/accounts"
        pages_resp = requests.get(pages_url, params={"access_token": access_token, "fields": "id,name"})
        pages_resp.raise_for_status()
        pages_data = pages_resp.json().get("data", [])

        if not pages_data:
            print("No Facebook pages found for this user; cannot fetch leads.")
            return

        # For now, just use the first page and its page access token
        first_page = pages_data[0]
        page_id = first_page["id"]
        page_access_token = first_page.get("access_token") or access_token

        # 2) Try to get leadgen forms for the page (Lead Ads)
        try:
            forms_url = f"https://graph.facebook.com/v18.0/{page_id}/leadgen_forms"
            forms_resp = requests.get(forms_url, params={"access_token": page_access_token, "fields": "id,name"})
            forms_resp.raise_for_status()
            forms_data = forms_resp.json().get("data", [])
        except HTTPError as e:
            print(f"Facebook API error while fetching leadgen forms: {e}")
            forms_data = []

        # 3) For each form, fetch leads (if any forms exist)
        for form in forms_data:
            form_id = form["id"]
            try:
                leads_url = f"https://graph.facebook.com/v18.0/{form_id}/leads"
                leads_resp = requests.get(
                    leads_url,
                    params={
                        "access_token": page_access_token,
                        "fields": "created_time,field_data"
                    }
                )
                leads_resp.raise_for_status()
                leads = leads_resp.json().get("data", [])
            except HTTPError as e:
                print(f"Facebook API error while fetching leads for form {form_id}: {e}")
                leads = []

            for fb_lead in leads:
                field_data = fb_lead.get("field_data", [])
                created_time_str = fb_lead.get("created_time")

                # Convert field_data list into a simple dict
                values = {}
                for item in field_data:
                    name = item.get("name")
                    vals = item.get("values") or []
                    if name and vals:
                        values[name] = vals[0]

                platform_data = {
                    "full_name": values.get("full_name") or values.get("name"),
                    "email": values.get("email"),
                    "phone_number": values.get("phone_number") or values.get("phone"),
                    "campaign_name": values.get("campaign_name"),
                    "adset_name": values.get("adset_name"),
                    "facebook_lead_id": fb_lead.get("id"),
                    "source_type": "lead_form"
                }

                mapped_data = apply_field_mapping(
                    db,
                    integration.client_id,
                    integration.platform,
                    platform_data
                )

                # Parse created_time if present
                lead_created_time = datetime.utcnow()
                if created_time_str:
                    try:
                        # Facebook returns ISO 8601, e.g. 2024-02-25T10:15:30+0000
                        lead_created_time = datetime.strptime(created_time_str, "%Y-%m-%dT%H:%M:%S%z").astimezone(
                            tz=None
                        ).replace(tzinfo=None)
                    except Exception:
                        pass

                lead_data = LeadCreate(
                    integration_id=integration.id,
                    platform=integration.platform,
                    name=mapped_data.get("name") or platform_data.get("full_name"),
                    email=mapped_data.get("email") or platform_data.get("email"),
                    phone=mapped_data.get("phone") or platform_data.get("phone_number"),
                    campaign_name=mapped_data.get("campaign_name") or platform_data.get("campaign_name"),
                    ad_set=mapped_data.get("ad_set") or platform_data.get("adset_name"),
                    raw_data=platform_data,
                    lead_created_time=lead_created_time
                )

                create_lead(db, integration.client_id, lead_data)

        # 4) Additionally, treat recent post comments as leads
        try:
            posts_url = f"https://graph.facebook.com/v18.0/{page_id}/posts"
            posts_resp = requests.get(
                posts_url,
                params={
                    "access_token": page_access_token,
                    "fields": "id,message,created_time,comments.limit(50){id,from,message,created_time}"
                }
            )
            posts_resp.raise_for_status()
            posts = posts_resp.json().get("data", [])
        except HTTPError as e:
            print(f"Facebook API error while fetching posts/comments: {e}")
            posts = []

        for post in posts:
            post_id = post.get("id")
            post_message = post.get("message")
            comments = (post.get("comments") or {}).get("data", [])

            for comment in comments:
                commenter = comment.get("from") or {}
                created_time_str = comment.get("created_time")

                platform_data = {
                    "full_name": commenter.get("name"),
                    "email": None,
                    "phone_number": None,
                    "campaign_name": "Page Post Comment",
                    "adset_name": None,
                    "facebook_comment_id": comment.get("id"),
                    "facebook_post_id": post_id,
                    "post_message": post_message,
                    "comment_message": comment.get("message"),
                    "source_type": "post_comment"
                }

                mapped_data = apply_field_mapping(
                    db,
                    integration.client_id,
                    integration.platform,
                    platform_data
                )

                # Parse created_time if present
                lead_created_time = datetime.utcnow()
                if created_time_str:
                    try:
                        lead_created_time = datetime.strptime(created_time_str, "%Y-%m-%dT%H:%M:%S%z").astimezone(
                            tz=None
                        ).replace(tzinfo=None)
                    except Exception:
                        pass

                lead_data = LeadCreate(
                    integration_id=integration.id,
                    platform=integration.platform,
                    name=mapped_data.get("name") or platform_data.get("full_name"),
                    email=mapped_data.get("email") or platform_data.get("email"),
                    phone=mapped_data.get("phone") or platform_data.get("phone_number"),
                    campaign_name=mapped_data.get("campaign_name") or platform_data.get("campaign_name"),
                    ad_set=mapped_data.get("ad_set") or platform_data.get("adset_name"),
                    raw_data=platform_data,
                    lead_created_time=lead_created_time
                )

                create_lead(db, integration.client_id, lead_data)
        
    except Exception as e:
        # Log error
        print(f"Error syncing Facebook leads: {str(e)}")
        raise


def get_facebook_oauth_url(redirect_uri: str, state: str = None, app_id: str = None) -> str:
    """Generate Facebook OAuth URL
    
    Args:
        redirect_uri: OAuth redirect URI
        state: OAuth state parameter
        app_id: Facebook App ID (if None, uses global settings)
    """
    from app.config import settings
    from urllib.parse import urlencode
    
    client_id = app_id or settings.FACEBOOK_APP_ID
    if not client_id:
        raise ValueError("FACEBOOK_APP_ID not configured. Please configure in client settings or .env file.")
    
    base_url = "https://www.facebook.com/v18.0/dialog/oauth"
    # Request permissions required to read leads from Facebook Lead Ads.
    params = {
        "client_id": client_id,
        "redirect_uri": redirect_uri,
        "scope": "leads_retrieval,ads_read,business_management",
        "response_type": "code",
        "state": state or ""
    }
    return f"{base_url}?{urlencode(params)}"


def exchange_facebook_code_for_token(code: str, redirect_uri: str, app_id: str = None, app_secret: str = None) -> Dict:
    """Exchange Facebook authorization code for access token
    
    Args:
        code: Authorization code from Facebook
        redirect_uri: OAuth redirect URI
        app_id: Facebook App ID (if None, uses global settings)
        app_secret: Facebook App Secret (if None, uses global settings)
    """
    from app.config import settings
    import requests
    
    client_id = app_id or settings.FACEBOOK_APP_ID
    client_secret = app_secret or settings.FACEBOOK_APP_SECRET
    
    if not client_id or not client_secret:
        raise ValueError("Facebook OAuth credentials not configured. Please configure in client settings or .env file.")
    
    token_url = "https://graph.facebook.com/v18.0/oauth/access_token"
    params = {
        "client_id": client_id,
        "client_secret": client_secret,
        "redirect_uri": redirect_uri,
        "code": code
    }
    
    response = requests.get(token_url, params=params)
    response.raise_for_status()
    return response.json()


def get_facebook_user_info(access_token: str) -> Dict:
    """Get Facebook user/ad account information"""
    import requests
    
    # Get user info
    user_url = "https://graph.facebook.com/v18.0/me"
    params = {"access_token": access_token, "fields": "id,name"}
    response = requests.get(user_url, params=params)
    response.raise_for_status()
    return response.json()
