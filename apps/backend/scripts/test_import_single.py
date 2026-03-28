import sys
from pathlib import Path
sys.path.append("/app")
from sqlalchemy.orm import Session
from app.core.database import SessionLocal
from app.models.kit import Kit
from scripts.import_bandai_data import process_kit

db = SessionLocal()
# Clean up the specific kit first
kit_id = "01_6981"
existing = db.query(Kit).filter(Kit.attributes['product_id'].astext == kit_id).first()
if existing:
    print(f"Deleting existing kit {existing.name}...")
    db.delete(existing)
    db.commit()

target_path = Path("/mnt/scraper_data/RG/01_6981_RG-1_144-ガンダムベース限定-ガンダムエピオン-[スペシャルコーティング]")
print(f"Processing single kit at {target_path}...")
process_kit(db, target_path)

# Verify
new_kit = db.query(Kit).filter(Kit.attributes['product_id'].astext == kit_id).first()
if new_kit:
    print(f"\nVerification:")
    print(f"Name: {new_kit.name}")
    print(f"Release Date: {new_kit.release_date}")
    print(f"Image URL: {new_kit.image_url}")
else:
    print("Kit not found after import!")
