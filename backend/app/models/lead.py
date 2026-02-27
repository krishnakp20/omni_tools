from sqlalchemy import Column, Integer, String, Enum, ForeignKey, Text, DateTime, TIMESTAMP, JSON
from sqlalchemy.orm import relationship
from sqlalchemy.sql import func
from app.database import Base
from app.models.integration import Platform
import enum


class LeadStatus(str, enum.Enum):
    NEW = "new"
    CONTACTED = "contacted"
    QUALIFIED = "qualified"
    CONVERTED = "converted"
    LOST = "lost"


class Lead(Base):
    __tablename__ = "leads"

    id = Column(Integer, primary_key=True, index=True)
    client_id = Column(Integer, ForeignKey("clients.id"), nullable=False, index=True)
    integration_id = Column(Integer, ForeignKey("integrations.id"), nullable=False, index=True)
    campaign_id = Column(Integer, ForeignKey("campaigns.id"), nullable=True, index=True)
    platform = Column(Enum(Platform, native_enum=False), nullable=False, index=True)
    platform_lead_id = Column(String(255), index=True)
    
    # Standardized fields
    name = Column(String(255))
    email = Column(String(255), index=True)
    phone = Column(String(50), index=True)
    source = Column(String(255))
    campaign_name = Column(String(255))
    ad_set = Column(String(255))
    keyword = Column(String(255))
    
    # Raw data from platform
    raw_data = Column(JSON)
    
    # Lead metadata
    lead_created_time = Column(TIMESTAMP, nullable=False, index=True)
    status = Column(Enum(LeadStatus, native_enum=False), default=LeadStatus.NEW, index=True)
    notes = Column(Text)
    created_at = Column(DateTime(timezone=True), server_default=func.now())
    updated_at = Column(DateTime(timezone=True), onupdate=func.now())

    # Relationships
    client = relationship("Client", back_populates="leads")
    integration = relationship("Integration", back_populates="leads")
    campaign = relationship("Campaign", back_populates="leads")
