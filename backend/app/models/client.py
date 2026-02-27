from sqlalchemy import Column, Integer, String, Boolean, Enum, DateTime
from sqlalchemy.orm import relationship
from sqlalchemy.sql import func
from app.database import Base
import enum


class SubscriptionTier(str, enum.Enum):
    FREE = "free"
    BASIC = "basic"
    PREMIUM = "premium"
    ENTERPRISE = "enterprise"


class Client(Base):
    __tablename__ = "clients"

    id = Column(Integer, primary_key=True, index=True)
    name = Column(String(255), nullable=False)
    domain = Column(String(255), unique=True, index=True)
    subscription_tier = Column(String(50), default=SubscriptionTier.FREE.value)
    is_active = Column(Boolean, default=True, index=True)
    
    # OAuth Credentials (client-specific, optional - falls back to global .env if not set)
    facebook_app_id = Column(String(255), nullable=True, index=True)
    facebook_app_secret = Column(String(500), nullable=True)  # Encrypted in production
    instagram_app_id = Column(String(255), nullable=True)
    instagram_app_secret = Column(String(500), nullable=True)
    google_client_id = Column(String(255), nullable=True)
    google_client_secret = Column(String(500), nullable=True)
    google_developer_token = Column(String(500), nullable=True)
    
    created_at = Column(DateTime(timezone=True), server_default=func.now())
    updated_at = Column(DateTime(timezone=True), onupdate=func.now())

    # Relationships
    users = relationship("User", back_populates="client")
    integrations = relationship("Integration", back_populates="client")
    campaigns = relationship("Campaign", back_populates="client")
    leads = relationship("Lead", back_populates="client")
    field_mappings = relationship("FieldMapping", back_populates="client")
    audit_logs = relationship("AuditLog", back_populates="client")
