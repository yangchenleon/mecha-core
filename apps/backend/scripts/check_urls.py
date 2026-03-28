
import os
import sys
from sqlalchemy import create_engine, text
from sqlalchemy.orm import sessionmaker

# Set correct path to import app modules
current_dir = os.path.dirname(os.path.abspath(__file__))
backend_dir = os.path.dirname(current_dir)
if backend_dir not in sys.path:
    sys.path.append(backend_dir)

# Set DB URL for host access
os.environ["DATABASE_URL"] = "postgresql://postgres:postgres@localhost:5433/pocket_arsenal"

from app.core.database import SessionLocal
from app.models.kit import Kit

def check_image_urls():
    db = SessionLocal()
    try:
        # Check count of kits with bad URLs
        bad_url_count = db.query(Kit).filter(Kit.image_url.like("%bandai-a.akamaihd.net%")).count()
        print(f"Kits with 'bandai-a.akamaihd.net' in image_url: {bad_url_count}")
        
        # Check count of kits with local minio URLs
        good_url_count = db.query(Kit).filter(Kit.image_url.like("%localhost:9000%")).count()
        print(f"Kits with 'localhost:9000' in image_url: {good_url_count}")
        
        # Check total count
        total_count = db.query(Kit).count()
        print(f"Total kits: {total_count}")
        
        # Show sample good URL
        sample = db.query(Kit).filter(Kit.image_url.like("%localhost:9000%")).first()
        if sample:
            print(f"Sample good URL: {sample.image_url}")
            
    except Exception as e:
        print(f"Error: {e}")
    finally:
        db.close()

if __name__ == "__main__":
    check_image_urls()
