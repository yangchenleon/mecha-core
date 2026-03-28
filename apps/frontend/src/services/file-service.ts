import { apiClient } from '@/lib/api-client';
import { FileItem } from '@/components/files/types';

export const fileService = {
  listScraperFiles: async (path: string = ''): Promise<FileItem[]> => {
    // Local scraper files
    const data = await apiClient.get<any[]>(`/scraper-files/list?path=${encodeURIComponent(path)}`);
    return data.map((item) => ({
      name: item.name,
      path: path ? `${path}/${item.name}` : item.name,
      type: item.type,
      size: item.size,
    }));
  },

  getScraperFileUrl: (path: string) => {
    // Returns the URL to view/download the file
    // Assuming relative path from API root
    return `/api/v1/scraper-files/content?path=${encodeURIComponent(path)}`;
  },

  listStorageFiles: async (path: string = ''): Promise<FileItem[]> => {
    // MinIO files
    const data = await apiClient.get<any[]>(`/storage/list?path=${encodeURIComponent(path)}`);
    return data.map((item) => {
        const isDir = item.is_dir;
        let name = item.name;
        
        // Remove trailing slash for directory name processing
        if (name.endsWith('/')) {
            name = name.slice(0, -1);
        }
        
        // Get basename
        const parts = name.split('/');
        const basename = parts[parts.length - 1];
        
        return {
            name: basename,
            path: item.name, // Keep full path (key) for MinIO
            type: isDir ? 'directory' : 'file',
            size: item.size,
        };
    });
  },

  getStorageFileUrl: async (filename: string) => {
    const data = await apiClient.get<{ url: string }>(`/storage/url?filename=${encodeURIComponent(filename)}`);
    return data.url;
  },

  uploadFile: async (file: File) => {
    const formData = new FormData();
    formData.append('file', file);
    return apiClient.post<{ url: string; filename: string }>('/storage/upload', formData);
  },

  deleteFile: async (filename: string) => {
    return apiClient.delete(`/storage/${encodeURIComponent(filename)}`);
  }
};
