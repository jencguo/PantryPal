from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy.orm import Session

from database import get_db
from models import Item
from schemas import ItemOut, ItemPatch

router = APIRouter()


@router.get("/", response_model=list[ItemOut])
def list_items(db: Session = Depends(get_db)):
    return (
        db.query(Item)
        .filter(Item.checked == False)
        .order_by(Item.category, Item.name)
        .all()
    )


@router.patch("/{item_id}", response_model=ItemOut)
def update_item(item_id: int, patch: ItemPatch, db: Session = Depends(get_db)):
    item = db.query(Item).filter(Item.id == item_id).first()
    if not item:
        raise HTTPException(status_code=404, detail="Item not found")
    if patch.checked is not None:
        item.checked = patch.checked
    db.commit()
    db.refresh(item)
    return item


@router.delete("/{item_id}", status_code=204)
def delete_item(item_id: int, db: Session = Depends(get_db)):
    item = db.query(Item).filter(Item.id == item_id).first()
    if not item:
        raise HTTPException(status_code=404, detail="Item not found")
    db.delete(item)
    db.commit()
