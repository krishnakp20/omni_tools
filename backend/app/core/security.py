from datetime import datetime, timedelta
from typing import Optional
from jose import JWTError, jwt
from passlib.context import CryptContext
import bcrypt
from fastapi import Depends, HTTPException, status
from fastapi.security import OAuth2PasswordBearer
from sqlalchemy.orm import Session
from app.config import settings
from app.database import get_db
from app.models.user import User
from app.schemas import TokenData

pwd_context = CryptContext(schemes=["bcrypt"], deprecated="auto")
oauth2_scheme = OAuth2PasswordBearer(tokenUrl="api/v1/auth/login")


def verify_password(plain_password: str, hashed_password: str) -> bool:
    """Verify a password against a hash using bcrypt directly"""
    try:
        # Ensure password is a string
        if isinstance(plain_password, bytes):
            plain_password = plain_password.decode('utf-8', errors='ignore')
        elif not isinstance(plain_password, str):
            return False
        
        # Strip whitespace
        plain_password = plain_password.strip()
        
        # Convert to bytes and truncate if necessary (bcrypt 72 byte limit)
        password_bytes = plain_password.encode('utf-8')
        if len(password_bytes) > 72:
            password_bytes = password_bytes[:72]
        
        # Convert hashed_password to bytes if it's a string
        # Bcrypt hashes are ASCII-safe, so UTF-8 encoding should work
        if isinstance(hashed_password, str):
            hashed_bytes = hashed_password.encode('utf-8')
        else:
            hashed_bytes = hashed_password
        
        # Use bcrypt directly for verification (avoids passlib's internal handling)
        return bcrypt.checkpw(password_bytes, hashed_bytes)
    except Exception as e:
        # If bcrypt fails, try passlib as fallback (for compatibility with old hashes)
        # But ensure password is properly truncated first
        try:
            if isinstance(plain_password, bytes):
                plain_password = plain_password.decode('utf-8', errors='ignore')
            plain_password = plain_password.strip()
            password_bytes = plain_password.encode('utf-8')
            if len(password_bytes) > 72:
                plain_password = password_bytes[:72].decode('utf-8', errors='ignore')
            return pwd_context.verify(plain_password, hashed_password)
        except:
            return False


def get_password_hash(password: str) -> str:
    """Hash a password using bcrypt directly"""
    # Ensure password is a string
    if isinstance(password, bytes):
        password = password.decode('utf-8', errors='ignore')
    elif not isinstance(password, str):
        raise ValueError(f"Password must be a string, got {type(password)}")
    
    # Strip whitespace
    password = password.strip()
    
    # Convert to bytes for bcrypt (bcrypt requires bytes)
    password_bytes = password.encode('utf-8')
    
    # Bcrypt has a strict 72 byte limit - truncate if necessary
    if len(password_bytes) > 72:
        password_bytes = password_bytes[:72]
    
    # Hash using bcrypt directly
    salt = bcrypt.gensalt(rounds=12)
    hashed = bcrypt.hashpw(password_bytes, salt)
    
    # Return as string (passlib format)
    return hashed.decode('utf-8')


def create_access_token(data: dict, expires_delta: Optional[timedelta] = None):
    """Create JWT access token"""
    to_encode = data.copy()
    if expires_delta:
        expire = datetime.utcnow() + expires_delta
    else:
        expire = datetime.utcnow() + timedelta(minutes=settings.ACCESS_TOKEN_EXPIRE_MINUTES)
    to_encode.update({"exp": expire, "type": "access"})
    encoded_jwt = jwt.encode(to_encode, settings.SECRET_KEY, algorithm=settings.ALGORITHM)
    return encoded_jwt


def create_refresh_token(data: dict):
    """Create JWT refresh token"""
    to_encode = data.copy()
    expire = datetime.utcnow() + timedelta(days=settings.REFRESH_TOKEN_EXPIRE_DAYS)
    to_encode.update({"exp": expire, "type": "refresh"})
    encoded_jwt = jwt.encode(to_encode, settings.SECRET_KEY, algorithm=settings.ALGORITHM)
    return encoded_jwt


def verify_token(token: str, token_type: str = "access") -> TokenData:
    """Verify and decode JWT token"""
    credentials_exception = HTTPException(
        status_code=status.HTTP_401_UNAUTHORIZED,
        detail="Could not validate credentials",
        headers={"WWW-Authenticate": "Bearer"},
    )
    try:
        payload = jwt.decode(token, settings.SECRET_KEY, algorithms=[settings.ALGORITHM])
        email: str = payload.get("sub")
        user_id: int = payload.get("user_id")
        client_id: int = payload.get("client_id")
        token_type_check: str = payload.get("type")
        
        if email is None or token_type_check != token_type:
            raise credentials_exception
            
        token_data = TokenData(email=email, user_id=user_id, client_id=client_id)
    except JWTError:
        raise credentials_exception
    return token_data


async def get_current_user(
    token: str = Depends(oauth2_scheme),
    db: Session = Depends(get_db)
) -> User:
    """Get current authenticated user"""
    token_data = verify_token(token)
    user = db.query(User).filter(User.email == token_data.email).first()
    if user is None:
        raise HTTPException(
            status_code=status.HTTP_401_UNAUTHORIZED,
            detail="User not found"
        )
    if not user.is_active:
        raise HTTPException(
            status_code=status.HTTP_403_FORBIDDEN,
            detail="Inactive user"
        )
    return user


async def get_current_active_user(
    current_user: User = Depends(get_current_user)
) -> User:
    """Get current active user"""
    if not current_user.is_active:
        raise HTTPException(
            status_code=status.HTTP_403_FORBIDDEN,
            detail="Inactive user"
        )
    return current_user


def require_role(allowed_roles: list):
    """Dependency to check user role"""
    async def role_checker(current_user: User = Depends(get_current_active_user)):
        # role is now a string, not an enum
        if current_user.role not in allowed_roles:
            raise HTTPException(
                status_code=status.HTTP_403_FORBIDDEN,
                detail="Not enough permissions"
            )
        return current_user
    return role_checker
