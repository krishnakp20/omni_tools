from sqlalchemy.orm import Session
from typing import Optional
from app.models.client import Client
from app.models.user import User, UserRole
from app.schemas import UserSignup
from app.core.security import get_password_hash


def create_client(db: Session, name: str, domain: Optional[str] = None) -> Client:
    """Create a new client"""
    client = Client(name=name, domain=domain)
    db.add(client)
    db.commit()
    db.refresh(client)
    return client


def create_user_with_client(db: Session, user_data: UserSignup) -> tuple[User, Client]:
    """Create a new client and user"""
    # Validate and sanitize password before hashing
    password = user_data.password
    
    # Ensure it's a string
    if not isinstance(password, str):
        raise ValueError(f"Password must be a string, got {type(password)}")
    
    # Check byte length
    try:
        password_bytes = password.encode('utf-8')
        password_length = len(password_bytes)
        
        if password_length > 72:
            # Truncate to 72 bytes
            password = password_bytes[:72].decode('utf-8', errors='ignore')
            # Double-check
            if len(password.encode('utf-8')) > 72:
                password = password.encode('utf-8')[:72].decode('utf-8', errors='ignore')
    except Exception as e:
        raise ValueError(f"Error processing password: {str(e)}")
    
    # Create client
    client = create_client(db, user_data.client_name)
    
    # Create user with sanitized password
    user = User(
        client_id=client.id,
        email=user_data.email,
        password_hash=get_password_hash(password),  # Use sanitized password
        full_name=user_data.full_name,
        role=UserRole.CLIENT_USER.value  # Use .value to get string
    )
    db.add(user)
    db.commit()
    db.refresh(user)
    
    return user, client


def get_client_by_id(db: Session, client_id: int) -> Optional[Client]:
    """Get client by ID"""
    return db.query(Client).filter(Client.id == client_id).first()
