from sqlalchemy import Column, Integer, String, Date, ForeignKey, Enum as SAEnum
from sqlalchemy.dialects.postgresql import JSONB
from sqlalchemy.orm import relationship
from enum import Enum
from app.models.base import Base

class ManufacturerType(str, Enum):
    BANDAI = 'BANDAI'
    MOTOR_NUCLEAR = 'MOTOR_NUCLEAR'
    OTHER = 'OTHER'

class Manufacturer(Base):
    __tablename__ = "manufacturers"

    id = Column(Integer, primary_key=True, index=True)
    name = Column(String, unique=True, index=True, nullable=False)
    type = Column(SAEnum(ManufacturerType), nullable=False)

    kits = relationship("Kit", back_populates="manufacturer")

class Kit(Base):
    __tablename__ = "kits"

    id = Column(Integer, primary_key=True, index=True)
    name = Column(String, index=True, nullable=False)
    manufacturer_id = Column(Integer, ForeignKey("manufacturers.id"), nullable=False)
    grade = Column(String, index=True, nullable=False)
    scale = Column(String, nullable=False)
    release_date = Column(Date, nullable=True)
    image_url = Column(String, nullable=True)
    description = Column(String, nullable=True)
    price = Column(Integer, nullable=True)
    attributes = Column(JSONB, nullable=False, default={})

    manufacturer = relationship("Manufacturer", back_populates="kits")
