from fastapi import FastAPI
from app.core.database import engine
from app.models import base
from app.api.v1.endpoints import kits, manufacturers, files

# Create tables
base.Base.metadata.create_all(bind=engine)

app = FastAPI(title="Pocket Arsenal API")

app.include_router(kits.router, prefix="/api/v1", tags=["kits"])
app.include_router(manufacturers.router, prefix="/api/v1", tags=["manufacturers"])
app.include_router(files.router, prefix="/api/v1", tags=["files"])

@app.get("/")
def read_root():
    return {"message": "Welcome to Pocket Arsenal API"}

@app.get("/health")
def health_check():
    return {"status": "ok"}
