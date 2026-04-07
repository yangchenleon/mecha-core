export type ManufacturerType = 'BANDAI' | 'MOTOR_NUCLEAR' | 'OTHER';

export interface BandaiAttributes {
  product_id?: string;
  series: string;
  version: string;
  skeleton_type?: string;
  gallery?: string[];
  tags?: string[];
  raw_data?: any;
}

export interface MotorAttributes {
  product_id?: string;
  alloy_content: string;
  gallery?: string[];
  tags?: string[];
  raw_data?: any;
}

export interface OtherAttributes {
  product_id?: string;
  raw_data?: any;
}

export type KitAttributes = BandaiAttributes | MotorAttributes | OtherAttributes | Record<string, unknown>;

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

