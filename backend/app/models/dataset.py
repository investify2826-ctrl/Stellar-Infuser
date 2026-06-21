import uuid
import enum
from datetime import datetime

from sqlalchemy import DateTime, ForeignKey, JSON, String, Enum
from sqlalchemy.orm import Mapped, mapped_column

from app.core.database import Base


class DatasetStatus(str, enum.Enum):
    pending = "pending"
    processing = "processing"
    enriched = "enriched"
    failed = "failed"


class Dataset(Base):
    __tablename__ = "datasets"

    id: Mapped[str] = mapped_column(String, primary_key=True, default=lambda: str(uuid.uuid4()))
    name: Mapped[str] = mapped_column(String, nullable=False)
    source_type: Mapped[str] = mapped_column(String, nullable=False)
    status: Mapped[DatasetStatus] = mapped_column(Enum(DatasetStatus), default=DatasetStatus.pending)
    raw_data: Mapped[dict] = mapped_column(JSON, nullable=True)
    enriched_data: Mapped[dict] = mapped_column(JSON, nullable=True)
    meta: Mapped[dict] = mapped_column(JSON, nullable=True)
    owner_id: Mapped[str] = mapped_column(String, ForeignKey("users.id"), nullable=False)
    created_at: Mapped[datetime] = mapped_column(DateTime, default=datetime.utcnow)
    updated_at: Mapped[datetime] = mapped_column(DateTime, default=datetime.utcnow, onupdate=datetime.utcnow)
