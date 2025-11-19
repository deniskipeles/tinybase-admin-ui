
export enum CollectionType {
  BASE = 'base',
  AUTH = 'auth',
  VIEW = 'view'
}

export interface SchemaField {
  name: string;
  type: 'text' | 'number' | 'bool' | 'email' | 'url' | 'date' | 'select' | 'json' | 'file' | 'relation';
  required: boolean;
  unique?: boolean;
  system?: boolean;
  options?: string[]; // For select
  min?: number | null;
  max?: number | null;
  pattern?: string;
  relationTo?: string; // ID or Name of the collection this field points to
}

export interface Collection {
  id: string;
  name: string;
  type: CollectionType;
  schema: SchemaField[];
  created: string;
  updated: string;
}

export interface Record {
  id: string;
  collectionId: string;
  collectionName: string;
  created: string;
  updated: string;
  [key: string]: any;
}

export interface AdminUser {
  id: string;
  email: string;
  avatar?: string;
  lastActive: string;
}

export interface SystemLog {
  id: string;
  level: 'info' | 'warning' | 'error' | 'success';
  message: string;
  timestamp: string;
  source: string;
}

export interface StatMetric {
  label: string;
  value: string | number;
  trend: number; // percentage
  history: { date: string; value: number }[];
}

export type ViewState = 'dashboard' | 'collections' | 'collections-create' | 'records' | 'files' | 'settings' | 'logs' | 'overlay-demo';
