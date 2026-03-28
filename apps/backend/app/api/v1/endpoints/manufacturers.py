from fastapi import APIRouter, Depends, HTTPException, status
from sqlalchemy.orm import Session
from typing import List
from app.core.database import get_db
from app.models.kit import Manufacturer, Kit
from app.schemas.kit import Manufacturer as ManufacturerSchema, ManufacturerCreate, ManufacturerUpdate

router = APIRouter()

@router.get("/manufacturers", response_model=List[ManufacturerSchema])
def get_manufacturers(
    skip: int = 0,
    limit: int = 10,
    db: Session = Depends(get_db)
):
    manufacturers = db.query(Manufacturer).offset(skip).limit(limit).all()
    return manufacturers

@router.post("/manufacturers", response_model=ManufacturerSchema, status_code=status.HTTP_201_CREATED)
def create_manufacturer(manufacturer: ManufacturerCreate, db: Session = Depends(get_db)):
    db_manufacturer = db.query(Manufacturer).filter(Manufacturer.name == manufacturer.name).first()
    if db_manufacturer:
        raise HTTPException(status_code=400, detail="Manufacturer already exists")
    
    db_manufacturer = Manufacturer(**manufacturer.dict())
    db.add(db_manufacturer)
    db.commit()
    db.refresh(db_manufacturer)
    return db_manufacturer

@router.put("/manufacturers/{manufacturer_id}", response_model=ManufacturerSchema)
def update_manufacturer(
    manufacturer_id: int, 
    manufacturer_update: ManufacturerUpdate, 
    db: Session = Depends(get_db)
):
    db_manufacturer = db.query(Manufacturer).filter(Manufacturer.id == manufacturer_id).first()
    if not db_manufacturer:
        raise HTTPException(status_code=404, detail="Manufacturer not found")
    
    update_data = manufacturer_update.dict(exclude_unset=True)
    
    # Check name uniqueness if name is being updated
    if "name" in update_data and update_data["name"] != db_manufacturer.name:
        existing = db.query(Manufacturer).filter(Manufacturer.name == update_data["name"]).first()
        if existing:
            raise HTTPException(status_code=400, detail="Manufacturer with this name already exists")
            
    for key, value in update_data.items():
        setattr(db_manufacturer, key, value)
        
    db.commit()
    db.refresh(db_manufacturer)
    return db_manufacturer

@router.delete("/manufacturers/{manufacturer_id}", status_code=status.HTTP_204_NO_CONTENT)
def delete_manufacturer(manufacturer_id: int, db: Session = Depends(get_db)):
    db_manufacturer = db.query(Manufacturer).filter(Manufacturer.id == manufacturer_id).first()
    if not db_manufacturer:
        raise HTTPException(status_code=404, detail="Manufacturer not found")
    
    # Check for dependent kits
    dependent_kits = db.query(Kit).filter(Kit.manufacturer_id == manufacturer_id).first()
    if dependent_kits:
        raise HTTPException(
            status_code=400, 
            detail="Cannot delete manufacturer with associated kits"
        )
        
    db.delete(db_manufacturer)
    db.commit()
    return None
