import os
import shutil
import uuid

from fastapi import APIRouter, Depends, File, HTTPException, UploadFile
from sqlalchemy.orm import Session

from database import get_db
from models import CategoryEnum, Item, Receipt
from schemas import ItemOut
from services.receipt_parser import parse_receipt

router = APIRouter()

UPLOAD_DIR = os.path.join(os.path.dirname(__file__), "..", "uploads")
os.makedirs(UPLOAD_DIR, exist_ok=True)

ALLOWED_CONTENT_TYPES = {"image/jpeg", "image/png", "image/webp", "image/gif"}


@router.post("/upload", response_model=list[ItemOut])
async def upload_receipt(file: UploadFile = File(...), db: Session = Depends(get_db)):
    if file.content_type not in ALLOWED_CONTENT_TYPES:
        raise HTTPException(
            status_code=400,
            detail="File must be a JPEG, PNG, WebP, or GIF image.",
        )

    ext = os.path.splitext(file.filename or "")[1] or ".jpg"
    filename = f"{uuid.uuid4()}{ext}"
    filepath = os.path.join(UPLOAD_DIR, filename)

    with open(filepath, "wb") as f:
        shutil.copyfileobj(file.file, f)

    receipt = Receipt(image_path=f"uploads/{filename}", status="pending")
    db.add(receipt)
    db.commit()
    db.refresh(receipt)

    try:
        parsed_items = parse_receipt(filepath)
        receipt.status = "done"
    except Exception as e:
        receipt.status = "error"
        db.commit()
        raise HTTPException(status_code=500, detail=f"Receipt parsing failed: {e}")

    db_items = []
    for p in parsed_items:
        item = Item(
            name=p["item_name"],
            category=CategoryEnum(p["category"]),
            quantity=p.get("quantity"),
            receipt_id=receipt.id,
        )
        db.add(item)
        db_items.append(item)

    db.commit()
    for item in db_items:
        db.refresh(item)

    receipt.status = "done"
    db.commit()
    return db_items
