from sqlalchemy.orm import Session
from typing import Optional, Dict
from app.models.field_mapping import FieldMapping
from app.models.integration import Platform
from app.schemas import FieldMappingCreate


def get_field_mappings(
    db: Session,
    client_id: int,
    platform: Optional[Platform] = None
) -> list[FieldMapping]:
    """Get field mappings for a client"""
    query = db.query(FieldMapping).filter(
        FieldMapping.client_id == client_id,
        FieldMapping.is_active == True
    )
    
    if platform:
        query = query.filter(FieldMapping.platform == platform)
    
    return query.all()


def create_field_mapping(
    db: Session,
    client_id: int,
    mapping_data: FieldMappingCreate
) -> FieldMapping:
    """Create or update field mapping"""
    # Check if mapping exists
    existing = db.query(FieldMapping).filter(
        FieldMapping.client_id == client_id,
        FieldMapping.platform == mapping_data.platform,
        FieldMapping.platform_field == mapping_data.platform_field
    ).first()
    
    if existing:
        existing.system_field = mapping_data.system_field
        existing.is_active = mapping_data.is_active
        db.commit()
        db.refresh(existing)
        return existing
    
    mapping = FieldMapping(
        client_id=client_id,
        platform=mapping_data.platform,
        platform_field=mapping_data.platform_field,
        system_field=mapping_data.system_field,
        is_active=mapping_data.is_active
    )
    db.add(mapping)
    db.commit()
    db.refresh(mapping)
    return mapping


def apply_field_mapping(
    db: Session,
    client_id: int,
    platform: Platform,
    platform_data: Dict
) -> Dict:
    """Apply field mappings to platform data"""
    mappings = get_field_mappings(db, client_id, platform)
    
    # Create mapping dictionary
    mapping_dict = {m.platform_field: m.system_field for m in mappings}
    
    # Apply mappings
    mapped_data = {}
    for platform_field, value in platform_data.items():
        system_field = mapping_dict.get(platform_field, platform_field)
        mapped_data[system_field] = value
    
    return mapped_data
