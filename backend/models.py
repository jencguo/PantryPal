from __future__ import annotations
import datetime
import enum

from sqlalchemy import Boolean, Column, DateTime, Enum, ForeignKey, Integer, String
from sqlalchemy.orm import relationship

from database import Base


class CategoryEnum(str, enum.Enum):
    pantry = "pantry"
    fridge = "fridge"
    other = "other"


class Receipt(Base):
    __tablename__ = "receipts"

    id = Column(Integer, primary_key=True, index=True)
    uploaded_at = Column(DateTime, default=datetime.datetime.utcnow)
    image_path = Column(String, nullable=True)
    status = Column(String, default="pending")
    items = relationship("Item", back_populates="receipt", cascade="all, delete-orphan")


class Item(Base):
    __tablename__ = "items"

    id = Column(Integer, primary_key=True, index=True)
    name = Column(String, nullable=False)
    category = Column(Enum(CategoryEnum), nullable=False)
    quantity = Column(String, nullable=True)
    checked = Column(Boolean, default=False)
    created_at = Column(DateTime, default=datetime.datetime.utcnow)
    receipt_id = Column(Integer, ForeignKey("receipts.id"), nullable=True)
    receipt = relationship("Receipt", back_populates="items")
