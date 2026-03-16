import { FieldType, SchemaField, ParsedSchema } from '../types/schema';

let idCounter = 0;
function generateId(): string {
  return `field_${++idCounter}_${Math.random().toString(36).substr(2, 6)}`;
}

export function keyToLabel(key: string): string {
  return key
    .replace(/([A-Z])/g, ' $1')
    .replace(/[_\-\.]/g, ' ')
    .replace(/\s+/g, ' ')
    .trim()
    .split(' ')
    .map((w) => w.charAt(0).toUpperCase() + w.slice(1).toLowerCase())
    .join(' ');
}

function inferTypeFromKey(key: string): FieldType | null {
  const k = key.toLowerCase();
  if (k === 'id' || k === '_id' || k === 'uuid' || k.endsWith('_id') || k.endsWith('id') && k.length < 6)
    return 'id';
  if (k.includes('email')) return 'email';
  if (k.includes('url') || k.includes('link') || k.includes('href') || k.includes('website') || k.includes('avatar') || k.includes('image'))
    return 'url';
  if (k.includes('date') || k.includes('_at') || k.endsWith('at') || k.includes('time') || k === 'created' || k === 'updated' || k === 'timestamp')
    return 'date';
  if (k.includes('phone') || k.includes('age') || k.includes('count') || k.includes('price') || k.includes('cost') || k.includes('amount') || k.includes('total') || k.includes('score') || k.includes('rating') || k.includes('quantity') || k.includes('weight') || k.includes('height') || k.includes('width') || k.includes('salary') || k.includes('revenue'))
    return 'number';
  if (k.startsWith('is_') || k.startsWith('has_') || k.startsWith('can_') || k.startsWith('should_') || k === 'active' || k === 'enabled' || k === 'visible' || k === 'published' || k === 'verified' || k === 'deleted' || k === 'featured' || k.includes('active') || k.includes('enabled'))
    return 'boolean';
  return null;
}

function inferTypeFromValue(key: string, value: unknown): FieldType {
  if (typeof value === 'number') return 'number';
  if (typeof value === 'boolean') return 'boolean';
  if (Array.isArray(value)) return 'array';
  if (value !== null && typeof value === 'object') return 'object';

  if (typeof value === 'string') {
    const v = value.toLowerCase().trim();
    // Type hint strings
    if (v === 'string' || v === 'str' || v === 'text' || v === 'varchar') return 'string';
    if (v === 'number' || v === 'integer' || v === 'int' || v === 'float' || v === 'double' || v === 'decimal') return 'number';
    if (v === 'boolean' || v === 'bool') return 'boolean';
    if (v === 'email') return 'email';
    if (v === 'url' || v === 'uri') return 'url';
    if (v === 'date' || v === 'datetime' || v === 'timestamp') return 'date';
    if (v === 'array') return 'array';
    if (v === 'object' || v === 'json') return 'object';
    if (v === 'id' || v === 'uuid' || v === 'objectid') return 'id';

    // Actual value detection
    if (/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(value)) return 'email';
    if (/^https?:\/\/.+/.test(value)) return 'url';
    if (/^\d{4}-\d{2}-\d{2}(T|\s|$)/.test(value)) return 'date';
    if (/^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i.test(value)) return 'id';
    if (/^[0-9a-f]{24}$/i.test(value)) return 'id'; // MongoDB ObjectId
  }

  // Fall back to key inference
  const fromKey = inferTypeFromKey(key);
  if (fromKey) return fromKey;

  return 'string';
}

function buildField(key: string, value: unknown): SchemaField {
  const type = inferTypeFromValue(key, value);
  return {
    id: generateId(),
    key,
    label: keyToLabel(key),
    type,
    visible: true,
    filterable: !['id', 'object', 'array', 'url'].includes(type),
    sortable: ['string', 'number', 'date', 'email', 'boolean'].includes(type),
    required: false,
  };
}

export function parseSchemaFromJSON(input: string): ParsedSchema {
  let parsed: unknown;

  try {
    parsed = JSON.parse(input.trim());
  } catch (e) {
    throw new Error(`Invalid JSON: ${(e as Error).message}`);
  }

  // Array of objects — use first element
  if (Array.isArray(parsed)) {
    if (parsed.length === 0) throw new Error('Array is empty — need at least one object.');
    parsed = parsed[0];
  }

  if (!parsed || typeof parsed !== 'object' || Array.isArray(parsed)) {
    throw new Error('Schema must be a JSON object or array of objects.');
  }

  const obj = parsed as Record<string, unknown>;

  // JSON Schema format: { "$schema": ..., "properties": { ... } }
  if ('properties' in obj && typeof obj.properties === 'object' && obj.properties !== null) {
    const props = obj.properties as Record<string, unknown>;
    const fields: SchemaField[] = Object.entries(props).map(([key, prop]) => {
      const propObj = prop as Record<string, unknown>;
      const typeHint = propObj?.type ?? prop;
      return buildField(key, typeHint);
    });
    const schemaTitle = (obj.title as string) || (obj.$id as string)?.split('/').pop() || 'Item';
    return { name: sanitizeName(schemaTitle), fields };
  }

  // Plain object with type hints or actual data
  const fields: SchemaField[] = Object.entries(obj).map(([key, value]) => buildField(key, value));
  return { name: 'Item', fields };
}

export function sanitizeName(name: string): string {
  return name
    .replace(/[^a-zA-Z0-9\s]/g, '')
    .trim()
    .split(/\s+/)
    .map((w) => w.charAt(0).toUpperCase() + w.slice(1))
    .join('');
}
