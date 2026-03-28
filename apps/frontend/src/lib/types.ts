export type ManufacturerType = 'BANDAI' | 'MOTOR_NUCLEAR';

export interface BandaiAttributes {
  series: string;
  version: string;
  skeleton_type?: string;
  gallery?: string[];
  tags?: string[];
  raw_data?: any;
}

export interface MotorAttributes {
  alloy_content: string;
  gallery?: string[];
  tags?: string[];
  raw_data?: any;
}

export type KitAttributes = BandaiAttributes | MotorAttributes | Record<string, unknown>;

export interface Manufacturer {
  id: number;
  name: string;
  type: ManufacturerType;
}

export interface ManufacturerCreateInput {
  name: string;
  type: ManufacturerType;
}

export type ManufacturerUpdateInput = Partial<ManufacturerCreateInput>;

export interface Kit {
  id: number;
  name: string;
  manufacturer: Manufacturer;
  manufacturer_id: number;
  grade: string;
  scale: string;
  release_date?: string;
  image_url?: string;
  description?: string;
  price?: number;
  attributes: KitAttributes;
  created_at?: string;
  updated_at?: string;
}

export interface KitCreateInput {
  name: string;
  manufacturer_id: number;
  grade: string;
  scale: string;
  release_date?: string;
  image_url?: string;
  description?: string;
  price?: number;
  attributes: Record<string, unknown>;
}

export type KitUpdateInput = Partial<KitCreateInput>;

