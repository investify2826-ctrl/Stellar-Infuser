"""
Stellar Infusion Engine
Handles AI-powered data enrichment and knowledge fusion.
"""
import json
from typing import Any

from sqlalchemy.ext.asyncio import AsyncSession
from sqlalchemy import select

from app.core.config import settings
from app.models.dataset import Dataset, DatasetStatus


async def enrich_dataset(db: AsyncSession, dataset_id: str, instructions: str | None = None) -> Dataset:
    result = await db.execute(select(Dataset).where(Dataset.id == dataset_id))
    dataset = result.scalar_one_or_none()
    if not dataset:
        raise ValueError("Dataset not found")

    dataset.status = DatasetStatus.processing
    await db.commit()

    try:
        enriched = await _run_enrichment(dataset.raw_data, instructions)
        dataset.enriched_data = enriched
        dataset.status = DatasetStatus.enriched
    except Exception as e:
        dataset.status = DatasetStatus.failed
        dataset.meta = {**(dataset.meta or {}), "error": str(e)}

    await db.commit()
    await db.refresh(dataset)
    return dataset


async def _run_enrichment(raw_data: Any, instructions: str | None) -> dict:
    """
    Core enrichment logic. Extend to plug in LLMs, NLP pipelines,
    entity recognition, vector search, etc.
    """
    if not raw_data:
        return {"summary": "No data provided", "entities": [], "insights": []}

    enriched: dict = {
        "original_record_count": len(raw_data) if isinstance(raw_data, list) else 1,
        "entities": _extract_entities(raw_data),
        "summary": "Data enrichment complete. Connect an LLM provider for deeper insights.",
        "insights": [],
        "instructions_applied": instructions or "default",
    }

    if settings.openai_api_key:
        enriched["insights"] = await _llm_insights(raw_data, instructions)

    return enriched


def _extract_entities(data: Any) -> list[str]:
    """Simple entity extraction stub — replace with spaCy or similar."""
    if isinstance(data, dict):
        return list(data.keys())
    if isinstance(data, list) and data and isinstance(data[0], dict):
        return list(data[0].keys())
    return []


async def _llm_insights(data: Any, instructions: str | None) -> list[str]:
    """Call OpenAI for insight generation. Requires OPENAI_API_KEY."""
    try:
        from openai import AsyncOpenAI
        client = AsyncOpenAI(api_key=settings.openai_api_key)

        prompt = f"""Analyze the following data and extract key insights.
{f'Instructions: {instructions}' if instructions else ''}
Data: {json.dumps(data, default=str)[:4000]}

Respond with a JSON object containing an "insights" array of strings."""

        response = await client.chat.completions.create(
            model="gpt-4o-mini",
            messages=[{"role": "user", "content": prompt}],
            response_format={"type": "json_object"},
        )
        content = json.loads(response.choices[0].message.content)
        return content.get("insights", [])
    except Exception:
        return []
