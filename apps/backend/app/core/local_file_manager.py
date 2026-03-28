import os
from pathlib import Path
from typing import List, Dict
from fastapi import HTTPException

class LocalFileManager:
    def __init__(self):
        # Default to /mnt/scraper_data if not set
        self.mount_path = Path(os.getenv("MOUNT_PATH", "/mnt/scraper_data"))
    
    def _validate_path(self, path: str) -> Path:
        # Remove leading slash if present to avoid absolute path treatment by join
        if path.startswith("/"):
            path = path[1:]
            
        # Join and resolve path
        try:
            full_path = (self.mount_path / path).resolve()
        except Exception as e:
             raise HTTPException(status_code=400, detail=f"Invalid path: {str(e)}")
        
        # Security check: Ensure path is within mount_path
        # We compare resolved paths
        try:
            mount_path_resolved = self.mount_path.resolve()
            # If mount path doesn't exist (e.g. locally without docker), we might have issues.
            # But let's assume it exists or we handle it.
            if not mount_path_resolved.exists():
                 # Fallback for local dev if mount path not created
                 pass 
            
            if not str(full_path).startswith(str(mount_path_resolved)):
                raise HTTPException(status_code=403, detail="Access denied: Path outside mount point")
        except RuntimeError:
             # Handle cases where path resolution fails
             raise HTTPException(status_code=400, detail="Path resolution failed")
        
        return full_path

    def list_directory(self, path: str = "") -> List[Dict]:
        target_path = self._validate_path(path)
        
        if not target_path.exists():
            raise HTTPException(status_code=404, detail="Path not found")
            
        if not target_path.is_dir():
             raise HTTPException(status_code=400, detail="Not a directory")

        items = []
        try:
            for item in target_path.iterdir():
                items.append({
                    "name": item.name,
                    "type": "directory" if item.is_dir() else "file",
                    "size": item.stat().st_size if item.is_file() else 0
                })
        except PermissionError:
             raise HTTPException(status_code=403, detail="Permission denied")
             
        return items

    def get_file_path(self, path: str) -> Path:
        target_path = self._validate_path(path)
        
        if not target_path.exists():
            raise HTTPException(status_code=404, detail="File not found")
            
        if not target_path.is_file():
            raise HTTPException(status_code=400, detail="Not a file")
            
        return target_path

local_file_manager = LocalFileManager()
