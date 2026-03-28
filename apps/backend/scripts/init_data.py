import sys
import os
import json
from sqlalchemy import text

# Add parent directory to path to import app
sys.path.append(os.path.dirname(os.path.dirname(os.path.abspath(__file__))))

from app.core.database import SessionLocal, engine
from app.models.kit import Kit, Manufacturer, ManufacturerType
from app.models.base import Base

def init_db():
    db = SessionLocal()
    
    # Drop all tables to ensure schema update (Development only!)
    print("Dropping all tables...")
    Base.metadata.drop_all(bind=engine)
    
    # Create tables
    print("Creating tables...")
    Base.metadata.create_all(bind=engine)
    
    # Load data from JSON
    data_file = os.path.join(os.path.dirname(__file__), "../data/initial_data.json")
    if not os.path.exists(data_file):
        print(f"Data file not found: {data_file}")
        return

    with open(data_file, "r") as f:
        data = json.load(f)

    # Manufacturers
    print("Importing manufacturers...")
    manufacturers = {}
    for m_data in data.get("manufacturers", []):
        m = Manufacturer(name=m_data["name"], type=getattr(ManufacturerType, m_data["type"]))
        db.add(m)
        manufacturers[m.name] = m
    
    db.commit()
    # Refresh to get IDs
    for m in manufacturers.values():
        db.refresh(m)

    # Kits
    print("Importing kits...")
    kits = {}
    for k_data in data.get("kits", []):
        manufacturer = manufacturers.get(k_data["manufacturer_name"])
        if not manufacturer:
            print(f"Manufacturer not found for kit: {k_data['name']}")
            continue
            
        kit = Kit(
            name=k_data["name"],
            manufacturer_id=manufacturer.id,
            grade=k_data["grade"],
            scale=k_data["scale"],
            attributes=k_data["attributes"],
            image_url=k_data.get("image_url"),
            description=k_data.get("description"),
            price=k_data.get("price")
        )
        db.add(kit)
        kits[kit.name] = kit
        
    db.commit()
    for k in kits.values():
        db.refresh(k)

    print("Data initialized successfully.")
    db.close()

if __name__ == "__main__":
    init_db()
