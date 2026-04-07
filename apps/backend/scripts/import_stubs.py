import sys
import io
import time
import json
from pathlib import Path

# Add the project root to the python path
sys.path.append("/app")

from sqlalchemy.orm import Session
from app.core.database import SessionLocal
from app.models.kit import Kit, Manufacturer, ManufacturerType
from app.core.minio_client import minio_client

# Define your stub data file path
STUB_DATA_FILE = Path("/app/data/stubs_data.json")

def load_stub_data():
    if not STUB_DATA_FILE.exists():
        print(f"Stub data file not found at {STUB_DATA_FILE}")
        # Create a default template file
        default_data = [
            {"manufacturer": "摩动核", "name": "白起", "type": "MOTOR_NUCLEAR"},
            {"manufacturer": "星动", "name": "沙扎比", "type": "OTHER"},
            {"manufacturer": "和模线", "name": "雷神", "type": "OTHER"}
        ]
        STUB_DATA_FILE.parent.mkdir(parents=True, exist_ok=True)
        with open(STUB_DATA_FILE, 'w', encoding='utf-8') as f:
            json.dump(default_data, f, ensure_ascii=False, indent=2)
        print(f"Created template stub data file at {STUB_DATA_FILE}")
        return default_data

    with open(STUB_DATA_FILE, 'r', encoding='utf-8') as f:
        return json.load(f)

def generate_svg_avatar(text):
    # Generates a simple, elegant SVG with the text centered
    svg = f"""<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 800 800" width="800" height="800">
      <rect width="100%" height="100%" fill="#2d3748"/>
      <text x="50%" y="50%" font-family="sans-serif" font-size="100" font-weight="bold" fill="#ffffff" text-anchor="middle" dominant-baseline="middle">{text}</text>
    </svg>"""
    return svg.encode('utf-8')

def main():
    db = SessionLocal()
    try:
        stub_data = load_stub_data()
        for item in stub_data:
            m_name = item["manufacturer"]
            k_name = item["name"]
            
            # Parse the string type back to Enum safely
            type_str = item.get("type", "OTHER")
            m_type = getattr(ManufacturerType, type_str, ManufacturerType.OTHER)
            
            # 1. Ensure manufacturer exists
            man = db.query(Manufacturer).filter(Manufacturer.name == m_name).first()
            if not man:
                man = Manufacturer(name=m_name, type=m_type)
                db.add(man)
                db.commit()
                db.refresh(man)
            
            # 2. Generate and upload SVG Avatar
            # Create a unique ID for the stub
            product_id = f"stub_{int(time.time())}_{man.id}"
            svg_bytes = generate_svg_avatar(k_name)
            file_name = f"kits/{product_id}/avatar.svg"
            
            print(f"Uploading stub avatar for {k_name}...")
            base_url = minio_client.upload_file(
                io.BytesIO(svg_bytes), 
                file_name, 
                "image/svg+xml", 
                len(svg_bytes)
            )
            avatar_url = f"{base_url}?t={int(time.time())}" if base_url else None
            
            # 3. Create or update the Kit record
            kit = db.query(Kit).filter(Kit.name == k_name, Kit.manufacturer_id == man.id).first()
            if not kit:
                kit = Kit(
                    name=k_name,
                    manufacturer_id=man.id,
                    grade="Unknown",
                    scale="Unknown",
                    image_url=avatar_url,
                    attributes={
                        "product_id": product_id, 
                        "is_stub": True
                    }
                )
                db.add(kit)
                print(f"Created stub kit: {m_name} - {k_name}")
            else:
                kit.image_url = avatar_url
                print(f"Updated stub kit: {m_name} - {k_name}")
            
            db.commit()
            time.sleep(1) # Ensure timestamp for product_id is unique
            
        print("Stub import completed successfully!")
    except Exception as e:
        print(f"Error during import: {e}")
        db.rollback()
    finally:
        db.close()

if __name__ == "__main__":
    main()
