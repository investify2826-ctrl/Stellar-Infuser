from typing import Any, Optional
from pydantic import BaseModel
from app.models.dataset import DatasetStatus


class DatasetCreate(BaseModel):
    name: str
    source_type: str
    raw_data: Optional[Any] = None
    meta: Optional[dict] = None


class DatasetRead(BaseModel):
    id: str
    name: str
    source_type: str
    status: DatasetStatus
    enriched_data: Optional[Any] = None
    meta: Optional[dict] = None
    owner_id: str

    model_config = {"from_attributes": True}


class EnrichRequest(BaseModel):
    dataset_id: str
    instructions: Optional[str] = None
