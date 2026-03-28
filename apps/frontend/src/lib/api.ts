import { apiClient } from './api-client';
import { Kit, KitCreateInput, KitUpdateInput, Manufacturer, ManufacturerCreateInput, ManufacturerUpdateInput } from './types';

// Kit Methods
export const fetchKits = async (params?: { 
  skip?: number; 
  limit?: number; 
  search?: string;
  grade?: string; 
  manufacturer_id?: number;
  tag?: string;
}): Promise<Kit[]> => {
  const searchParams = new URLSearchParams();
  if (params?.skip !== undefined) searchParams.append('skip', String(params.skip));
  if (params?.limit !== undefined) searchParams.append('limit', String(params.limit));
  if (params?.search) searchParams.append('search', params.search);
  if (params?.grade) searchParams.append('grade', params.grade);
  if (params?.manufacturer_id) searchParams.append('manufacturer_id', String(params.manufacturer_id));
  if (params?.tag) searchParams.append('tag', params.tag);
  
  const queryString = searchParams.toString();
  return apiClient.get<Kit[]>(queryString ? `/kits?${queryString}` : '/kits');
};

export const fetchKitDetail = async (id: string | number): Promise<Kit> => {
  return apiClient.get<Kit>(`/kits/${id}`);
};

export const createKit = async (data: KitCreateInput): Promise<Kit> => {
  return apiClient.post<Kit>('/kits', data);
};

export const updateKit = async (id: number, data: KitUpdateInput): Promise<Kit> => {
  return apiClient.put<Kit>(`/kits/${id}`, data);
};

export const deleteKit = async (id: number): Promise<void> => {
  return apiClient.delete(`/kits/${id}`);
};

// Manufacturer Methods
export const fetchManufacturers = async (): Promise<Manufacturer[]> => {
  return apiClient.get<Manufacturer[]>('/manufacturers');
};

export const createManufacturer = async (data: ManufacturerCreateInput): Promise<Manufacturer> => {
  return apiClient.post<Manufacturer>('/manufacturers', data);
};

export const updateManufacturer = async (id: number, data: ManufacturerUpdateInput): Promise<Manufacturer> => {
  return apiClient.put<Manufacturer>(`/manufacturers/${id}`, data);
};

export const deleteManufacturer = async (id: number): Promise<void> => {
  return apiClient.delete(`/manufacturers/${id}`);
};


