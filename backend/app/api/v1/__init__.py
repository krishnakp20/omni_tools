from fastapi import APIRouter
from app.api.v1 import auth, integrations, leads, field_mapping

api_router = APIRouter()

api_router.include_router(auth.router)
api_router.include_router(integrations.router)
api_router.include_router(leads.router)
api_router.include_router(field_mapping.router)
