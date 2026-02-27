from fastapi import APIRouter, Depends, HTTPException, status, Request
from sqlalchemy.orm import Session
from typing import List
from app.database import get_db
from app.core.security import get_current_active_user
from app.models.user import User
from app.schemas import FieldMappingCreate, FieldMappingResponse
from app.services.field_mapping_service import (
    get_field_mappings,
    create_field_mapping
)
from app.models.integration import Platform

router = APIRouter(prefix="/field-mapping", tags=["Field Mapping"])


@router.get("", response_model=List[FieldMappingResponse])
async def get_field_mappings_endpoint(
    platform: Platform = None,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_active_user)
):
    """Get field mappings for current client"""
    mappings = get_field_mappings(db, current_user.client_id, platform)
    return mappings


@router.post("", response_model=FieldMappingResponse, status_code=status.HTTP_201_CREATED)
async def save_field_mapping(
    mapping_data: FieldMappingCreate,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_active_user),
    request: Request = None
):
    """Save field mapping"""
    mapping = create_field_mapping(db, current_user.client_id, mapping_data)
    return mapping
