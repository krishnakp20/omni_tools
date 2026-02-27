from fastapi import APIRouter, Depends, HTTPException, status, Request, Query
from sqlalchemy.orm import Session
from typing import List, Optional
from app.database import get_db
from app.core.security import get_current_active_user
from app.models.user import User
from app.models.integration import Integration, Platform
from app.schemas import IntegrationResponse, IntegrationCreate, ClientOAuthUpdate, ClientResponse
from app.services.integration_service import (
    create_integration,
    get_integrations,
    get_integration_by_id,
    delete_integration
)
from app.core.audit import create_audit_log
from app.integrations.facebook_service import (
    get_facebook_oauth_url,
    exchange_facebook_code_for_token,
    get_facebook_user_info
)
from app.config import settings
import secrets

router = APIRouter(prefix="/integrations", tags=["Integrations"])


@router.get("/facebook/oauth-url")
async def get_facebook_oauth_url_endpoint(
    current_user: User = Depends(get_current_active_user),
    db: Session = Depends(get_db)
):
    """Get Facebook OAuth URL - uses client-specific credentials if available"""
    try:
        from jose import jwt
        from datetime import datetime, timedelta
        from app.models.client import Client
        
        # Get client to check for client-specific OAuth credentials
        client = db.query(Client).filter(Client.id == current_user.client_id).first()
        if not client:
            raise HTTPException(
                status_code=status.HTTP_404_NOT_FOUND,
                detail="Client not found"
            )
        
        # Use client-specific App ID if available, otherwise fall back to global
        app_id = client.facebook_app_id or settings.FACEBOOK_APP_ID
        
        # Encode user info in state token (JWT) so callback can identify user
        state_payload = {
            "user_id": current_user.id,
            "client_id": current_user.client_id,
            "exp": datetime.utcnow() + timedelta(minutes=10)  # 10 minute expiry
        }
        state = jwt.encode(state_payload, settings.SECRET_KEY, algorithm=settings.ALGORITHM)
        
        # Build redirect URI
        redirect_uri = settings.FACEBOOK_REDIRECT_URI or f"{settings.CORS_ORIGINS[0] if isinstance(settings.CORS_ORIGINS, list) else settings.CORS_ORIGINS}/oauth/facebook/callback"
        
        oauth_url = get_facebook_oauth_url(redirect_uri=redirect_uri, state=state, app_id=app_id)
        
        return {
            "oauth_url": oauth_url,
            "state": state
        }
    except ValueError as e:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail=str(e)
        )
    except Exception as e:
        raise HTTPException(
            status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
            detail=f"Failed to generate OAuth URL: {str(e)}"
        )


@router.post("/facebook/callback")
async def facebook_oauth_callback(
    code: str = Query(...),
    state: Optional[str] = Query(None),
    db: Session = Depends(get_db),
    request: Request = None
):
    """Handle Facebook OAuth callback - doesn't require auth, uses state token instead"""
    try:
        from jose import jwt, JWTError
        
        # Validate state token to get user info
        if not state:
            raise HTTPException(
                status_code=status.HTTP_400_BAD_REQUEST,
                detail="Missing state parameter"
            )
        
        try:
            state_payload = jwt.decode(state, settings.SECRET_KEY, algorithms=[settings.ALGORITHM])
            user_id = state_payload.get("user_id")
            client_id = state_payload.get("client_id")
            
            if not user_id or not client_id:
                raise HTTPException(
                    status_code=status.HTTP_400_BAD_REQUEST,
                    detail="Invalid state token"
                )
        except JWTError:
            raise HTTPException(
                status_code=status.HTTP_400_BAD_REQUEST,
                detail="Invalid or expired state token"
            )
        
        # Get user and client from database
        user = db.query(User).filter(User.id == user_id, User.client_id == client_id).first()
        if not user or not user.is_active:
            raise HTTPException(
                status_code=status.HTTP_401_UNAUTHORIZED,
                detail="User not found or inactive"
            )
        
        # Get client to check for client-specific OAuth credentials
        from app.models.client import Client
        client = db.query(Client).filter(Client.id == client_id).first()
        if not client:
            raise HTTPException(
                status_code=status.HTTP_404_NOT_FOUND,
                detail="Client not found"
            )
        
        # Exchange code for access token - use client-specific credentials if available
        redirect_uri = settings.FACEBOOK_REDIRECT_URI or f"{settings.CORS_ORIGINS[0] if isinstance(settings.CORS_ORIGINS, list) else settings.CORS_ORIGINS}/oauth/facebook/callback"
        
        app_id = client.facebook_app_id or settings.FACEBOOK_APP_ID
        app_secret = client.facebook_app_secret or settings.FACEBOOK_APP_SECRET
        
        token_data = exchange_facebook_code_for_token(code, redirect_uri, app_id=app_id, app_secret=app_secret)
        access_token = token_data.get("access_token")
        
        if not access_token:
            raise HTTPException(
                status_code=status.HTTP_400_BAD_REQUEST,
                detail="Failed to obtain access token"
            )
        
        # Get user/ad account info
        user_info = get_facebook_user_info(access_token)
        account_id = user_info.get("id")
        account_name = user_info.get("name", "Facebook Account")
        
        # Check if integration already exists
        existing = db.query(Integration).filter(
            Integration.client_id == user.client_id,
            Integration.platform == Platform.FACEBOOK,
            Integration.account_id == account_id
        ).first()
        
        if existing:
            # Update existing integration
            existing.access_token = access_token
            existing.is_active = True
            if "expires_in" in token_data:
                from datetime import datetime, timedelta
                existing.token_expires_at = datetime.utcnow() + timedelta(seconds=token_data["expires_in"])
            db.commit()
            db.refresh(existing)
            integration = existing
        else:
            # Create new integration
            integration_data = IntegrationCreate(
                platform=Platform.FACEBOOK,
                account_id=account_id,
                account_name=account_name,
                access_token=access_token,
                token_expires_at=None
            )
            if "expires_in" in token_data:
                from datetime import datetime, timedelta
                integration_data.token_expires_at = datetime.utcnow() + timedelta(seconds=token_data["expires_in"])
            
            integration = create_integration(
                db=db,
                client_id=user.client_id,
                integration_data=integration_data
            )
        
        create_audit_log(
            db=db,
            client_id=user.client_id,
            action="integration_connected",
            user_id=user.id,
            resource_type="integration",
            resource_id=integration.id,
            details={"platform": "facebook", "account_id": account_id},
            ip_address=request.client.host if request else None
        )
        
        return integration
        
    except HTTPException:
        raise
    except Exception as e:
        raise HTTPException(
            status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
            detail=f"Failed to complete OAuth flow: {str(e)}"
        )


@router.post("/facebook/connect", response_model=IntegrationResponse)
async def connect_facebook(
    integration_data: IntegrationCreate,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_active_user),
    request: Request = None
):
    """Connect Facebook account (manual - for testing)"""
    integration = create_integration(
        db=db,
        client_id=current_user.client_id,
        integration_data=integration_data
    )
    
    create_audit_log(
        db=db,
        client_id=current_user.client_id,
        action="integration_connected",
        user_id=current_user.id,
        resource_type="integration",
        resource_id=integration.id,
        details={"platform": "facebook"},
        ip_address=request.client.host if request else None
    )
    
    return integration


@router.post("/instagram/connect", response_model=IntegrationResponse)
async def connect_instagram(
    integration_data: IntegrationCreate,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_active_user),
    request: Request = None
):
    """Connect Instagram account"""
    integration = create_integration(
        db=db,
        client_id=current_user.client_id,
        integration_data=integration_data
    )
    
    create_audit_log(
        db=db,
        client_id=current_user.client_id,
        action="integration_connected",
        user_id=current_user.id,
        resource_type="integration",
        resource_id=integration.id,
        details={"platform": "instagram"},
        ip_address=request.client.host if request else None
    )
    
    return integration


@router.post("/google/connect", response_model=IntegrationResponse)
async def connect_google(
    integration_data: IntegrationCreate,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_active_user),
    request: Request = None
):
    """Connect Google Ads account"""
    integration = create_integration(
        db=db,
        client_id=current_user.client_id,
        integration_data=integration_data
    )
    
    create_audit_log(
        db=db,
        client_id=current_user.client_id,
        action="integration_connected",
        user_id=current_user.id,
        resource_type="integration",
        resource_id=integration.id,
        details={"platform": "google_ads"},
        ip_address=request.client.host if request else None
    )
    
    return integration


@router.get("", response_model=List[IntegrationResponse])
async def list_integrations(
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_active_user)
):
    """List all integrations for current client"""
    integrations = get_integrations(db, current_user.client_id)
    return integrations


@router.get("/oauth-credentials", response_model=ClientOAuthUpdate)
async def get_oauth_credentials(
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_active_user)
):
    """Get OAuth credentials for current client (secrets are masked)"""
    from app.models.client import Client
    
    if not current_user.client_id:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="User is not associated with a client"
        )
    
    client = db.query(Client).filter(Client.id == current_user.client_id).first()
    if not client:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Client not found"
        )
    
    # Helper function to convert empty strings to None
    def clean_value(value):
        if value is None:
            return None
        value_str = str(value).strip()
        return value_str if value_str else None
    
    # Build response data
    response_data = {
        "facebook_app_id": clean_value(client.facebook_app_id),
        "facebook_app_secret": "***" if client.facebook_app_secret and str(client.facebook_app_secret).strip() else None,
        "instagram_app_id": clean_value(client.instagram_app_id),
        "instagram_app_secret": "***" if client.instagram_app_secret and str(client.instagram_app_secret).strip() else None,
        "google_client_id": clean_value(client.google_client_id),
        "google_client_secret": "***" if client.google_client_secret and str(client.google_client_secret).strip() else None,
        "google_developer_token": "***" if client.google_developer_token and str(client.google_developer_token).strip() else None
    }
    
    return ClientOAuthUpdate(**response_data)


@router.put("/oauth-credentials", response_model=ClientResponse)
async def update_oauth_credentials(
    credentials: ClientOAuthUpdate,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_active_user),
    request: Request = None
):
    """Update OAuth credentials for current client"""
    from app.models.client import Client
    
    client = db.query(Client).filter(Client.id == current_user.client_id).first()
    if not client:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Client not found"
        )
    
    # Update only provided fields
    if credentials.facebook_app_id is not None:
        client.facebook_app_id = credentials.facebook_app_id
    if credentials.facebook_app_secret is not None:
        client.facebook_app_secret = credentials.facebook_app_secret
    if credentials.instagram_app_id is not None:
        client.instagram_app_id = credentials.instagram_app_id
    if credentials.instagram_app_secret is not None:
        client.instagram_app_secret = credentials.instagram_app_secret
    if credentials.google_client_id is not None:
        client.google_client_id = credentials.google_client_id
    if credentials.google_client_secret is not None:
        client.google_client_secret = credentials.google_client_secret
    if credentials.google_developer_token is not None:
        client.google_developer_token = credentials.google_developer_token
    
    db.commit()
    db.refresh(client)
    
    create_audit_log(
        db=db,
        client_id=current_user.client_id,
        action="oauth_credentials_updated",
        user_id=current_user.id,
        resource_type="client",
        resource_id=client.id,
        details={"platforms": ["facebook", "instagram", "google_ads"]},
        ip_address=request.client.host if request else None
    )
    
    return client


@router.get("/{integration_id}", response_model=IntegrationResponse)
async def get_integration(
    integration_id: int,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_active_user)
):
    """Get integration by ID"""
    integration = get_integration_by_id(db, current_user.client_id, integration_id)
    if not integration:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Integration not found"
        )
    return integration


@router.delete("/{integration_id}", status_code=status.HTTP_204_NO_CONTENT)
async def disconnect_integration(
    integration_id: int,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_active_user),
    request: Request = None
):
    """Disconnect integration"""
    success = delete_integration(db, current_user.client_id, integration_id)
    if not success:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Integration not found"
        )
    
    create_audit_log(
        db=db,
        client_id=current_user.client_id,
        action="integration_disconnected",
        user_id=current_user.id,
        resource_type="integration",
        resource_id=integration_id,
        ip_address=request.client.host if request else None
    )
