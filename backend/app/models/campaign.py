from sqlalchemy import Column, Integer, String, Enum, ForeignKey, Date, DateTime, Numeric
from sqlalchemy.orm import relationship
from sqlalchemy.sql import func
from app.database import Base
from app.models.integration import Platform


class Campaign(Base):
    __tablename__ = "campaigns"

    id = Column(Integer, primary_key=True, index=True)
    client_id = Column(Integer, ForeignKey("clients.id"), nullable=False, index=True)
    integration_id = Column(Integer, ForeignKey("integrations.id"), nullable=False, index=True)
    platform_campaign_id = Column(String(255), nullable=False, index=True)
    name = Column(String(255), nullable=False)
    platform = Column(Enum(Platform, native_enum=False), nullable=False, index=True)
    status = Column(String(50))
    start_date = Column(Date)
    end_date = Column(Date)
    budget = Column(Numeric(15, 2))
    created_at = Column(DateTime(timezone=True), server_default=func.now())
    updated_at = Column(DateTime(timezone=True), onupdate=func.now())

    # Relationships
    client = relationship("Client", back_populates="campaigns")
    integration = relationship("Integration", back_populates="campaigns")
    leads = relationship("Lead", back_populates="campaign")
