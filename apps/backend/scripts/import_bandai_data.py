import os
import json
import sys
import glob
import io
from pathlib import Path
from datetime import datetime
import re
import time

# Add the project root to the python path
sys.path.append("/app")
# Also try relative path for local dev
sys.path.append(str(Path(__file__).resolve().parents[1]))

# Load data governance mappings
TAG_MAPPING_FILE = Path("/app/data/tag_mapping.json")
try:
    with open(TAG_MAPPING_FILE, 'r', encoding='utf-8') as f:
        governance_data = json.load(f)
        TAG_MAPPING = governance_data.get("global_mapping", {})
        SPECIFIC_OVERRIDES = governance_data.get("specific_overrides", {})
except FileNotFoundError:
    print(f"Warning: Tag mapping file not found at {TAG_MAPPING_FILE}, using defaults.")
    TAG_MAPPING = {}
    SPECIFIC_OVERRIDES = {}

def apply_tag_governance(product_id, raw_tags):
    """
    Apply data governance rules to tags.
    """
    # 1. Check for specific product overrides first
    if product_id in SPECIFIC_OVERRIDES:
        override_rules = SPECIFIC_OVERRIDES[product_id]
        if "set_tags" in override_rules:
            # If set_tags is provided, it completely replaces the raw tags
            print(f"Governance: Applied specific override for {product_id}, replacing tags.")
            return override_rules["set_tags"]
        
        # Alternatively, could implement add_tags, remove_tags here

    cleaned_tags = set()
    for tag in raw_tags:
        tag = tag.strip().lower()
        if not tag:
            continue
        
        # 1. Look up in mapping dictionary
        if tag in TAG_MAPPING:
            mapped_tag = TAG_MAPPING[tag]
            if mapped_tag: # If mapped to None/empty string, it means "drop this tag"
                cleaned_tags.add(mapped_tag)
        else:
            # 2. If it's an unrecognized tag, you can decide to keep it, drop it, or map to 'other'
            # Here we keep it as is, but log a warning so you can update the mapping file later
            print(f"Warning: Unrecognized tag '{tag}' found. Consider adding it to tag_mapping.json")
            cleaned_tags.add(tag)
            
    return list(cleaned_tags)

# Detect environment and set configuration BEFORE importing app modules
# Check if running in container or on host
if os.path.exists("/mnt/scraper_data"):
    # Container environment
    DATA_DIR = "/mnt/scraper_data"
    print("Running in Docker container environment.")
elif os.path.exists("/mnt/d/code/bandai-hobby-scraper/data"):
    # Host environment (WSL/Linux)
    DATA_DIR = "/mnt/d/code/bandai-hobby-scraper/data"
    print("Running in Host environment.")
    
    # Set default host configuration if not present
    if "DATABASE_URL" not in os.environ:
        os.environ["DATABASE_URL"] = "postgresql://postgres:postgres@localhost:5433/pocket_arsenal"
        print(f"Set DATABASE_URL to {os.environ['DATABASE_URL']}")
    
    if "MINIO_ENDPOINT" not in os.environ:
        os.environ["MINIO_ENDPOINT"] = "localhost:9000"
        print(f"Set MINIO_ENDPOINT to {os.environ['MINIO_ENDPOINT']}")
        
    if "MINIO_PUBLIC_ENDPOINT" not in os.environ:
        os.environ["MINIO_PUBLIC_ENDPOINT"] = "localhost:9000"

else:
    print("Error: Could not find scraper data directory.")
    print("Expected at /mnt/scraper_data (Container) or /mnt/d/code/bandai-hobby-scraper/data (Host)")
    sys.exit(1)

from sqlalchemy.orm import Session
from app.core.database import SessionLocal
from app.models.kit import Kit, Manufacturer, ManufacturerType
from app.core.minio_client import minio_client

def get_db():
    db = SessionLocal()
    try:
        yield db
    finally:
        db.close()

def parse_price(price_str):
    if not price_str:
        return None
    # Extract numbers from string like "5,280円(税10%込)"
    match = re.search(r'([\d,]+)', price_str)
    if match:
        return int(match.group(1).replace(',', ''))
    return None

def parse_date(date_str):
    if not date_str:
        return None
    # Format like "2026年03月20日" or "2017年06月"
    try:
        # First try to match full date with day
        match_full = re.search(r'(\d{4})年(\d{2})月(\d{2})日', date_str)
        if match_full:
            year, month, day = match_full.groups()
            return datetime(int(year), int(month), int(day)).date()
            
        # Then try just year and month
        match_month = re.search(r'(\d{4})年(\d{2})月', date_str)
        if match_month:
            year, month = match_month.groups()
            return datetime(int(year), int(month), 1).date()
    except Exception:
        pass
    return None

def process_kit(db: Session, kit_path: Path):
    try:
        json_path = kit_path / "product_details.json"
        if not json_path.exists():
            print(f"Skipping {kit_path}: No product_details.json")
            return

        with open(json_path, 'r', encoding='utf-8') as f:
            data = json.load(f)

        product_id = data.get("product_id") or kit_path.name
        name = data.get("product_name")
        
        # Ensure manufacturer exists
        brand = data.get("brand", "BANDAI")
        manufacturer = db.query(Manufacturer).filter(Manufacturer.name == "Bandai").first()
        if not manufacturer:
            manufacturer = Manufacturer(name="Bandai", type=ManufacturerType.BANDAI)
            db.add(manufacturer)
            db.commit()
            db.refresh(manufacturer)

        # Handle Images
        # 1. Avatar (Thumbnail) - Look for *.jpg, *.jpeg, *.png in root
        avatar_url = None
        image_files = list(kit_path.glob("*.jpg")) + list(kit_path.glob("*.jpeg")) + list(kit_path.glob("*.png")) + list(kit_path.glob("*.webp"))
        if image_files:
            avatar_file = image_files[0] # Assume the first one is the avatar
            with open(avatar_file, "rb") as f:
                content = f.read()
                # Use the actual extension
                ext = avatar_file.suffix.lower()
                content_type = "image/jpeg"
                if ext == ".png":
                    content_type = "image/png"
                elif ext == ".webp":
                    content_type = "image/webp"
                
                file_name = f"kits/{product_id}/avatar{ext}"
                # Upload to MinIO
                print(f"Uploading avatar for {name}...")
                base_url = minio_client.upload_file(
                    io.BytesIO(content),
                    file_name,
                    content_type,
                    len(content)
                )
                # Append a timestamp query parameter to bust cache
                avatar_url = f"{base_url}?t={int(time.time())}" if base_url else None

        # 2. Gallery Images - Look in images/ folder
        gallery_urls = []
        images_dir = kit_path / "images"
        if images_dir.exists():
            gallery_files = list(images_dir.glob("*.jpg")) + list(images_dir.glob("*.jpeg")) + list(images_dir.glob("*.png")) + list(images_dir.glob("*.webp"))
            for img_file in sorted(gallery_files):
                with open(img_file, "rb") as f:
                    content = f.read()
                    ext = img_file.suffix.lower()
                    content_type = "image/jpeg"
                    if ext == ".png":
                        content_type = "image/png"
                    elif ext == ".webp":
                        content_type = "image/webp"

                    file_name = f"kits/{product_id}/gallery/{img_file.name}"
                    print(f"Uploading gallery image {img_file.name} for {name}...")
                    base_url = minio_client.upload_file(
                        io.BytesIO(content),
                        file_name,
                        content_type,
                        len(content)
                    )
                    if base_url:
                        gallery_urls.append(f"{base_url}?t={int(time.time())}")

        # We don't check for existing kit because we clear the DB first
        # We also store product_id in attributes to ensure it's kept as the unique identifier
        tags_str = data.get("product_tag", "")
        raw_tags = [t.strip() for t in tags_str.split(";")] if tags_str else []
        
        # Apply data governance using product_id
        tags = apply_tag_governance(product_id, raw_tags)
        
        kit = Kit(
            name=name,
            manufacturer_id=manufacturer.id,
            grade=data.get("brand", "Unknown"), # Map brand to grade
            scale="1/100" if "1/100" in name else "1/144", # Simple heuristic
            release_date=parse_date(data.get("product_info", {}).get("発売日")),
            price=parse_price(data.get("product_info", {}).get("価格")),
            description=data.get("article_content"),
            image_url=avatar_url,
            attributes={
                "product_id": product_id,
                "series": data.get("series", "unknown"),
                "gallery": gallery_urls,
                "tags": tags,
                "raw_data": data
            }
        )
        db.add(kit)
        print(f"Imported kit: {name} (ID: {product_id})")
        
        db.commit()

    except Exception as e:
        print(f"Error processing {kit_path}: {e}")
        db.rollback()

def main():
    db = next(get_db())
    root_dir = Path(DATA_DIR)
    
    if not root_dir.exists():
        print(f"Data directory {DATA_DIR} not found!")
        return

    # CLEAR DATABASE BEFORE IMPORT
    print("WARNING: Clearing existing kits from the database...")
    db.query(Kit).delete()
    db.commit()
    print("Database cleared. Starting fresh import...")

    # Iterate through MG, RG, etc.
    for category_dir in root_dir.iterdir():
        if category_dir.is_dir():
            print(f"Scanning category: {category_dir.name}")
            for kit_dir in category_dir.iterdir():
                if kit_dir.is_dir():
                    process_kit(db, kit_dir)

if __name__ == "__main__":
    import io # Needed for BytesIO
    main()
