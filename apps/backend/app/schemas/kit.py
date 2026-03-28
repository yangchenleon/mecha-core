from pydantic import BaseModel, Field
from typing import Optional, Dict, Any, List
from datetime import date
from app.models.kit import ManufacturerType

# Manufacturer Schemas
class ManufacturerBase(BaseModel):
    name: str
    type: ManufacturerType

class ManufacturerCreate(ManufacturerBase):
    pass

class ManufacturerUpdate(BaseModel):
    name: Optional[str] = None
    type: Optional[ManufacturerType] = None

class Manufacturer(ManufacturerBase):
    id: int

    class Config:
        from_attributes = True

# Kit Schemas
class KitBase(BaseModel):
    name: str
    manufacturer_id: int
    grade: str
    scale: str
    release_date: Optional[date] = None
    image_url: Optional[str] = None
    description: Optional[str] = None
    price: Optional[int] = None
    attributes: Dict[str, Any] = Field(default_factory=dict)

class KitCreate(KitBase):
    pass

class KitUpdate(BaseModel):
    name: Optional[str] = None
    manufacturer_id: Optional[int] = None
    grade: Optional[str] = None
    scale: Optional[str] = None
    release_date: Optional[date] = None
    image_url: Optional[str] = None
    description: Optional[str] = None
    price: Optional[int] = None
    attributes: Optional[Dict[str, Any]] = None

class KitList(KitBase):
    id: int
    manufacturer: Manufacturer

    class Config:
        from_attributes = True

class KitDetail(KitList):
    # We can flatten specific fields or keep them nested. 
    # The requirement says "Unified detail structure + specific fields".
    # I'll add a field for specific fields.
    specific_fields: Dict[str, Any] = Field(default_factory=dict)
