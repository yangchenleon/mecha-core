import { apiClient } from './api-client';

export interface FileItem {
  name: string;
  type: 'directory' | 'file';
  size: number;
  lastModified?: string; // Optional if backend doesn't return it
}

export interface StorageFileItem {
  name: string; // Object name (key)
  size: number;
}

// Scraper Files (Source)
export const listScraperFiles = async (path: string = ''): Promise<FileItem[]> => {
  const searchParams = new URLSearchParams();
  if (path) {
    searchParams.append('path', path);
  }
  return apiClient.get<FileItem[]>(`/scraper-files/list?${searchParams.toString()}`);
};

export const getScraperFileUrl = (path: string): string => {
  // Assuming relative path for client-side access via Next.js proxy
  const searchParams = new URLSearchParams();
  searchParams.append('path', path);
  return `/api/v1/scraper-files/content?${searchParams.toString()}`;
};

export const fetchScraperFileContent = async (path: string): Promise<string> => {
    const url = getScraperFileUrl(path);
    const response = await fetch(url);
    if (!response.ok) {
        throw new Error('Failed to fetch file content');
    }
    return response.text();
};


// Storage Files (Destination / MinIO)
export const listStorageFiles = async (): Promise<StorageFileItem[]> => {
  return apiClient.get<StorageFileItem[]>('/storage/list');
};

export const uploadStorageFile = async (file: File): Promise<{ url: string; filename: string }> => {
  const formData = new FormData();
  formData.append('file', file);
  
  // Custom fetch because apiClient handles JSON body by default
  // We need multipart/form-data
  const response = await fetch('/api/v1/storage/upload', {
    method: 'POST',
    body: formData,
  });

  if (!response.ok) {
    const error = await response.json().catch(() => ({}));
    throw new Error(error.detail || 'Upload failed');
  }

  return response.json();
};

export const deleteStorageFile = async (filename: string): Promise<{ message: string }> => {
  return apiClient.delete<{ message: string }>(`/storage/${filename}`);
};
