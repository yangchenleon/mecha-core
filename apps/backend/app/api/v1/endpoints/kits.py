from fastapi import APIRouter, Depends, HTTPException, Query, status, Response
from sqlalchemy.orm import Session, joinedload
from sqlalchemy import select, func, distinct, cast, String
from sqlalchemy.dialects.postgresql import JSONB
from app.core.database import get_db
from app.models.kit import Kit, Manufacturer, ManufacturerType
from app.schemas.kit import KitList, KitDetail, KitCreate, KitUpdate
from app.services.strategies.strategy import StrategyFactory
from typing import List, Optional

router = APIRouter()

@router.get("/kits", response_model=List[KitList])
def get_kits(
    response: Response,
    skip: int = 0,
    limit: int = 50,
    search: Optional[str] = None,
    grade: Optional[str] = None,
    manufacturer_id: Optional[int] = None,
    tag: Optional[str] = None,
    db: Session = Depends(get_db)
):
    query = db.query(Kit).join(Manufacturer).options(joinedload(Kit.manufacturer))
    if search:
        query = query.filter(Kit.name.ilike(f"%{search}%"))
    if grade:
        query = query.filter(Kit.grade == grade)
    if manufacturer_id:
        query = query.filter(Kit.manufacturer_id == manufacturer_id)
    if tag:
        # Assuming tags are stored as a JSON array in attributes->'tags'
        query = query.filter(Kit.attributes['tags'].contains([tag]))
        
    # Default sorting: newest release_date first, nulls at the end
    query = query.order_by(Kit.release_date.desc().nulls_last())
    
    # Get total count
    total = query.count()
    response.headers["X-Total-Count"] = str(total)
    
    kits = query.offset(skip).limit(limit).all()
    return kits

@router.post("/kits", response_model=KitDetail, status_code=status.HTTP_201_CREATED)
def create_kit(kit: KitCreate, db: Session = Depends(get_db)):
    # Validate manufacturer exists
    manufacturer = db.query(Manufacturer).filter(Manufacturer.id == kit.manufacturer_id).first()
    if not manufacturer:
        raise HTTPException(status_code=400, detail="Manufacturer not found")
    
    db_kit = Kit(**kit.dict())
    db.add(db_kit)
    db.commit()
    db.refresh(db_kit)
    
    # Eager load manufacturer for response
    # Re-querying is safer to ensure relationships are loaded
    # Or we can just set it if we know it
    # db_kit.manufacturer = manufacturer # This might work if session is same
    
    # To be safe and consistent with get_kit_detail logic:
    return get_kit_detail(db_kit.id, db)

@router.get("/kits/{kit_id}", response_model=KitDetail)
def get_kit_detail(kit_id: int, db: Session = Depends(get_db)):
    kit = db.query(Kit).options(joinedload(Kit.manufacturer)).filter(Kit.id == kit_id).first()
    if not kit:
        raise HTTPException(status_code=404, detail="Kit not found")
    
    # Manufacturer is already eager loaded
    manufacturer = kit.manufacturer
    if not manufacturer:
        raise HTTPException(status_code=404, detail="Manufacturer not found")
        
    try:
        # Accessing the value of the enum
        strategy_name = manufacturer.type.value if hasattr(manufacturer.type, 'value') else manufacturer.type
        strategy = StrategyFactory.get_strategy(strategy_name)
        specific_fields = strategy.get_specific_fields(kit.attributes)
    except Exception as e:
        # Fallback or handle error
        print(f"Error getting strategy: {e}")
        specific_fields = {}
    
    # Construct dict from ORM object
    kit_data = KitDetail.from_orm(kit)
    kit_data.specific_fields = specific_fields
    
    return kit_data

@router.put("/kits/{kit_id}", response_model=KitDetail)
def update_kit(kit_id: int, kit_update: KitUpdate, db: Session = Depends(get_db)):
    db_kit = db.query(Kit).filter(Kit.id == kit_id).first()
    if not db_kit:
        raise HTTPException(status_code=404, detail="Kit not found")
    
    update_data = kit_update.dict(exclude_unset=True)
    
    if "manufacturer_id" in update_data:
        manufacturer = db.query(Manufacturer).filter(Manufacturer.id == update_data["manufacturer_id"]).first()
        if not manufacturer:
            raise HTTPException(status_code=400, detail="Manufacturer not found")
            
    for key, value in update_data.items():
        setattr(db_kit, key, value)
        
    db.commit()
    db.refresh(db_kit)
    return get_kit_detail(db_kit.id, db)

@router.delete("/kits/{kit_id}", status_code=status.HTTP_204_NO_CONTENT)
def delete_kit(kit_id: int, db: Session = Depends(get_db)):
    db_kit = db.query(Kit).filter(Kit.id == kit_id).first()
    if not db_kit:
        raise HTTPException(status_code=404, detail="Kit not found")
    

    db.delete(db_kit)
    db.commit()
    return None


