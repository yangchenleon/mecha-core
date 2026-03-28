from fastapi import APIRouter, Depends, UploadFile, File, HTTPException, Query
from fastapi.responses import FileResponse
from typing import List
from app.core.minio_client import minio_client
from app.core.local_file_manager import local_file_manager
import io

router = APIRouter()

# Local File Browser
@router.get("/scraper-files/list")
async def list_scraper_files(path: str = Query("", description="Subdirectory path")):
    """List files in the local scraper directory."""
    return local_file_manager.list_directory(path)

@router.get("/scraper-files/content")
async def get_scraper_file_content(path: str = Query(..., description="File path")):
    """Stream file content from local scraper directory."""
    file_path = local_file_manager.get_file_path(path)
    return FileResponse(file_path)

# Object Storage (MinIO)
@router.post("/storage/upload")
async def upload_file(file: UploadFile = File(...)):
    """Upload a file to MinIO storage."""
    try:
        # Read file content
        content = await file.read()
        file_obj = io.BytesIO(content)
        
        # Upload
        # We assume file.size is available, but for UploadFile it might not be populated until read?
        # Using len(content) is safer after reading.
        url = minio_client.upload_file(
            file_data=file_obj,
            file_name=file.filename,
            content_type=file.content_type,
            length=len(content)
        )
        return {"url": url, "filename": file.filename}
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))

@router.get("/storage/list")
async def list_storage_files():
    """List files in MinIO storage."""
    try:
        return minio_client.list_files()
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))

@router.get("/storage/url")
async def get_storage_file_url(filename: str = Query(..., description="Filename in storage")):
    """Get presigned URL for a file in MinIO storage."""
    try:
        return {"url": minio_client.get_file_url(filename)}
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))

@router.delete("/storage/{filename}")
async def delete_storage_file(filename: str):
    """Delete a file from MinIO storage."""
    try:
        minio_client.delete_file(filename)
        return {"message": f"File {filename} deleted successfully"}
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))
