from sqlalchemy import Column, Integer, String, Boolean, Enum, Text, ForeignKey, DateTime, TIMESTAMP
from sqlalchemy.orm import relationship
from sqlalchemy.sql import func
from app.database import Base
import enum


class Platform(str, enum.Enum):
    FACEBOOK = "facebook"
    INSTAGRAM = "instagram"
    GOOGLE_ADS = "google_ads"


class Integration(Base):
    __tablename__ = "integrations"

    id = Column(Integer, primary_key=True, index=True)
    client_id = Column(Integer, ForeignKey("clients.id"), nullable=False, index=True)
    platform = Column(Enum(Platform, native_enum=False), nullable=False, index=True)
    account_id = Column(String(255), nullable=False)
    account_name = Column(String(255))
    access_token = Column(Text, nullable=False)
    refresh_token = Column(Text)
    token_expires_at = Column(TIMESTAMP, nullable=True)
    is_active = Column(Boolean, default=True, index=True)
    last_sync_at = Column(TIMESTAMP, nullable=True)
    sync_frequency_minutes = Column(Integer, default=60)
    created_at = Column(DateTime(timezone=True), server_default=func.now())
    updated_at = Column(DateTime(timezone=True), onupdate=func.now())

    # Relationships
    client = relationship("Client", back_populates="integrations")
    campaigns = relationship("Campaign", back_populates="integration")
    leads = relationship("Lead", back_populates="integration")
