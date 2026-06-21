from fastapi import APIRouter, Depends
from sqlalchemy.ext.asyncio import AsyncSession
from sqlalchemy import select, func

from app.core.database import get_db
from app.api.deps import get_current_user
from app.models.dataset import Dataset, DatasetStatus
from app.models.user import User

router = APIRouter(prefix="/analytics", tags=["analytics"])


@router.get("/summary")
async def get_summary(
    db: AsyncSession = Depends(get_db),
    current_user: User = Depends(get_current_user),
):
    total_q = await db.execute(select(func.count()).select_from(Dataset).where(Dataset.owner_id == current_user.id))
    enriched_q = await db.execute(
        select(func.count()).select_from(Dataset).where(
            Dataset.owner_id == current_user.id, Dataset.status == DatasetStatus.enriched
        )
    )
    pending_q = await db.execute(
        select(func.count()).select_from(Dataset).where(
            Dataset.owner_id == current_user.id, Dataset.status == DatasetStatus.pending
        )
    )

    total = total_q.scalar() or 0
    enriched = enriched_q.scalar() or 0
    pending = pending_q.scalar() or 0

    return {
        "total_datasets": total,
        "enriched": enriched,
        "pending": pending,
        "enrichment_rate": round(enriched / max(total, 1) * 100, 1),
    }
