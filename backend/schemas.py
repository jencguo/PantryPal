from __future__ import annotations
import datetime
from typing import Optional

from pydantic import BaseModel

from models import CategoryEnum


class ItemOut(BaseModel):
    id: int
    name: str
    category: CategoryEnum
    quantity: Optional[str] = None
    checked: bool
    created_at: datetime.datetime
    receipt_id: Optional[int] = None

    model_config = {"from_attributes": True}


class ItemPatch(BaseModel):
    checked: Optional[bool] = None
