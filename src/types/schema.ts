export type FieldType =
  | 'string'
  | 'number'
  | 'boolean'
  | 'email'
  | 'url'
  | 'date'
  | 'array'
  | 'object'
  | 'id';

export interface SchemaField {
  id: string;
  key: string;
  label: string;
  type: FieldType;
  visible: boolean;
  filterable: boolean;
  sortable: boolean;
  required: boolean;
}

export interface ParsedSchema {
  name: string;
  fields: SchemaField[];
}

export type ViewType = 'table' | 'form' | 'crud' | 'filters';
export type ExportSection = 'interface' | 'table' | 'form' | 'crud' | 'filters';

export const FIELD_TYPE_COLORS: Record<FieldType, string> = {
  string: '#60a5fa',
  number: '#fbbf24',
  boolean: '#34d399',
  email: '#a78bfa',
  url: '#2dd4bf',
  date: '#f87171',
  id: '#9ca3af',
  array: '#fb923c',
  object: '#f472b6',
};

export const FIELD_TYPE_TS: Record<FieldType, string> = {
  string: 'string',
  number: 'number',
  boolean: 'boolean',
  email: 'string',
  url: 'string',
  date: 'Date',
  id: 'string',
  array: 'unknown[]',
  object: 'Record<string, unknown>',
};
