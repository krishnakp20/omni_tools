from pydantic import BaseModel, EmailStr, field_validator
from typing import Optional
from datetime import datetime
from app.models.user import UserRole
from app.models.integration import Platform
from app.models.lead import LeadStatus


# Auth Schemas
class Token(BaseModel):
    access_token: str
    refresh_token: str
    token_type: str = "bearer"


class TokenData(BaseModel):
    email: Optional[str] = None
    user_id: Optional[int] = None
    client_id: Optional[int] = None


class UserSignup(BaseModel):
    email: EmailStr
    password: str
    full_name: str
    client_name: str
    
    @field_validator('password')
    @classmethod
    def validate_password(cls, v):
        if len(v.encode('utf-8')) > 72:
            raise ValueError('Password cannot be longer than 72 bytes')
        if len(v) < 6:
            raise ValueError('Password must be at least 6 characters long')
        return v


class UserLogin(BaseModel):
    email: EmailStr
    password: str


class UserResponse(BaseModel):
    id: int
    email: str
    full_name: str
    role: str  # Changed to str since model uses String column
    client_id: int
    is_active: bool

    class Config:
        from_attributes = True


# Client Schemas
class ClientOAuthCredentials(BaseModel):
    """OAuth credentials for client"""
    facebook_app_id: Optional[str] = None
    facebook_app_secret: Optional[str] = None
    instagram_app_id: Optional[str] = None
    instagram_app_secret: Optional[str] = None
    google_client_id: Optional[str] = None
    google_client_secret: Optional[str] = None
    google_developer_token: Optional[str] = None


class ClientResponse(BaseModel):
    id: int
    name: str
    domain: Optional[str]
    subscription_tier: str
    is_active: bool
    # OAuth credentials (exclude secrets from response for security)
    facebook_app_id: Optional[str] = None
    instagram_app_id: Optional[str] = None
    google_client_id: Optional[str] = None

    class Config:
        from_attributes = True


class ClientOAuthUpdate(BaseModel):
    """Update OAuth credentials"""
    facebook_app_id: Optional[str] = None
    facebook_app_secret: Optional[str] = None
    instagram_app_id: Optional[str] = None
    instagram_app_secret: Optional[str] = None
    google_client_id: Optional[str] = None
    google_client_secret: Optional[str] = None
    google_developer_token: Optional[str] = None


# Integration Schemas
class IntegrationCreate(BaseModel):
    platform: Platform
    account_id: str
    account_name: Optional[str] = None
    access_token: str
    refresh_token: Optional[str] = None
    token_expires_at: Optional[datetime] = None


class IntegrationResponse(BaseModel):
    id: int
    client_id: int
    platform: Platform
    account_id: str
    account_name: Optional[str]
    is_active: bool
    last_sync_at: Optional[datetime]
    created_at: datetime

    class Config:
        from_attributes = True


# Campaign Schemas
class CampaignResponse(BaseModel):
    id: int
    client_id: int
    integration_id: int
    platform_campaign_id: str
    name: str
    platform: Platform
    status: Optional[str]
    start_date: Optional[datetime]
    end_date: Optional[datetime]
    budget: Optional[float]

    class Config:
        from_attributes = True


# Lead Schemas
class LeadCreate(BaseModel):
    integration_id: int
    campaign_id: Optional[int] = None
    platform: Platform
    platform_lead_id: Optional[str] = None
    name: Optional[str] = None
    email: Optional[str] = None
    phone: Optional[str] = None
    source: Optional[str] = None
    campaign_name: Optional[str] = None
    ad_set: Optional[str] = None
    keyword: Optional[str] = None
    raw_data: Optional[dict] = None
    lead_created_time: datetime


class LeadUpdate(BaseModel):
    status: Optional[LeadStatus] = None
    notes: Optional[str] = None


class LeadResponse(BaseModel):
    id: int
    client_id: int
    integration_id: int
    campaign_id: Optional[int]
    platform: Platform
    platform_lead_id: Optional[str]
    name: Optional[str]
    email: Optional[str]
    phone: Optional[str]
    source: Optional[str]
    campaign_name: Optional[str]
    ad_set: Optional[str]
    keyword: Optional[str]
    lead_created_time: datetime
    status: LeadStatus
    notes: Optional[str]
    created_at: datetime

    class Config:
        from_attributes = True


class LeadListResponse(BaseModel):
    leads: list[LeadResponse]
    total: int
    page: int
    page_size: int
    total_pages: int


# Field Mapping Schemas
class FieldMappingCreate(BaseModel):
    platform: Platform
    platform_field: str
    system_field: str
    is_active: bool = True


class FieldMappingResponse(BaseModel):
    id: int
    client_id: int
    platform: Platform
    platform_field: str
    system_field: str
    is_active: bool

    class Config:
        from_attributes = True


# Filter Schemas
class LeadFilter(BaseModel):
    platform: Optional[Platform] = None
    campaign_id: Optional[int] = None
    status: Optional[LeadStatus] = None
    date_from: Optional[datetime] = None
    date_to: Optional[datetime] = None
    search: Optional[str] = None
    page: int = 1
    page_size: int = 20
