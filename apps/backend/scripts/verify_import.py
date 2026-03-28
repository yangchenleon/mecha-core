
import sys
import os
from sqlalchemy import text

# Add parent directory to path to import app
sys.path.append(os.path.dirname(os.path.dirname(os.path.abspath(__file__))))

from app.core.database import SessionLocal
from app.models.kit import Kit, Manufacturer

def inspect_data():
    db = SessionLocal()
    
    print(f"Kits count: {db.query(Kit).count()}")
    print(f"Manufacturers count: {db.query(Manufacturer).count()}")
    
    # Check one kit
    kit = db.query(Kit).first()
    if kit:
        print(f"\nSample Kit:")
        print(f"Name: {kit.name}")
        print(f"Manufacturer: {kit.manufacturer.name}")
        print(f"Grade: {kit.grade}")
        print(f"Image: {kit.image_url}")
        print(f"Attributes: {kit.attributes}")
        
    db.close()

if __name__ == "__main__":
    inspect_data()
