import { FieldType, SchemaField } from '../types/schema';

const FIRST_NAMES = ['Alice', 'Bob', 'Charlie', 'Diana', 'Evan', 'Fiona', 'George', 'Hannah', 'Ivan', 'Julia'];
const LAST_NAMES = ['Smith', 'Johnson', 'Williams', 'Brown', 'Jones', 'Garcia', 'Miller', 'Davis', 'Wilson', 'Taylor'];
const COMPANIES = ['Acme Corp', 'TechStart Inc', 'DevHQ Labs', 'BuildCo Ltd', 'NexaGroup', 'CloudBase', 'Pixelworks'];
const CITIES = ['New York', 'San Francisco', 'Chicago', 'Austin', 'Boston', 'Seattle', 'Denver', 'Portland'];
const STATUSES = ['active', 'inactive', 'pending', 'suspended', 'archived'];
const ROLES = ['admin', 'user', 'editor', 'viewer', 'moderator', 'manager'];
const DEPARTMENTS = ['Engineering', 'Design', 'Product', 'Marketing', 'Sales', 'Support', 'Finance'];
const LOREM_WORDS = ['lorem', 'ipsum', 'dolor', 'sit', 'amet', 'consectetur', 'adipiscing', 'elit', 'sed', 'do', 'eiusmod', 'tempor', 'incididunt', 'labore'];

function pick<T>(arr: T[]): T {
  return arr[Math.floor(Math.random() * arr.length)];
}

function randomInt(min: number, max: number): number {
  return Math.floor(Math.random() * (max - min + 1)) + min;
}

function randomFloat(min: number, max: number, decimals = 2): number {
  return parseFloat((Math.random() * (max - min) + min).toFixed(decimals));
}

function mockId(index: number): string {
  const chars = '0123456789abcdef';
  const base = index.toString(16).padStart(4, '0');
  let result = '';
  for (let i = 0; i < 24; i++) {
    result += i < 4 ? base[i] || '0' : chars[Math.floor(Math.random() * 16)];
  }
  return result;
}

function mockDateISO(offsetDays = 0): string {
  const d = new Date();
  d.setDate(d.getDate() - randomInt(0, 365) + offsetDays);
  return d.toISOString().split('T')[0];
}

function mockStringByKey(key: string, index: number): string {
  const k = key.toLowerCase();
  const fn = pick(FIRST_NAMES);
  const ln = pick(LAST_NAMES);

  if (k.includes('firstname') || k.includes('first_name')) return fn;
  if (k.includes('lastname') || k.includes('last_name')) return ln;
  if (k.includes('fullname') || k.includes('full_name') || k === 'name') return `${fn} ${ln}`;
  if (k.includes('username') || k.includes('user_name')) return `${fn.toLowerCase()}${randomInt(10, 99)}`;
  if (k.includes('company') || k.includes('organization') || k.includes('org')) return pick(COMPANIES);
  if (k.includes('city') || k.includes('location') || k.includes('address')) return pick(CITIES);
  if (k.includes('country')) return pick(['USA', 'UK', 'Canada', 'Germany', 'France', 'Japan', 'Australia']);
  if (k.includes('status')) return pick(STATUSES);
  if (k.includes('role') || k.includes('position')) return pick(ROLES);
  if (k.includes('department') || k.includes('team')) return pick(DEPARTMENTS);
  if (k.includes('phone') || k.includes('tel')) return `+1 (${randomInt(200, 999)}) ${randomInt(100, 999)}-${randomInt(1000, 9999)}`;
  if (k.includes('color') || k.includes('colour')) return pick(['#ef4444', '#3b82f6', '#22c55e', '#f59e0b', '#8b5cf6', '#ec4899']);
  if (k.includes('tag') || k.includes('label') || k.includes('category')) return pick(['alpha', 'beta', 'release', 'stable', 'preview']);
  if (k.includes('title')) return `${pick(LOREM_WORDS)} ${pick(LOREM_WORDS)} ${pick(LOREM_WORDS)}`.replace(/^\w/, c => c.toUpperCase());
  if (k.includes('description') || k.includes('bio') || k.includes('note') || k.includes('summary'))
    return LOREM_WORDS.slice(0, randomInt(5, 10)).join(' ') + '.';
  if (k.includes('code') || k.includes('key') || k.includes('token'))
    return `${pick(['A', 'B', 'C', 'D', 'X', 'Z'])}${randomInt(1000, 9999)}`;

  return `${pick(LOREM_WORDS)}_${index}`;
}

function generateMockValue(field: SchemaField, index: number): unknown {
  const { key, type } = field;
  const k = key.toLowerCase();

  switch (type) {
    case 'id':
      return mockId(index);
    case 'email':
      return `${pick(FIRST_NAMES).toLowerCase()}.${pick(LAST_NAMES).toLowerCase()}${randomInt(1, 99)}@${pick(['gmail', 'yahoo', 'work', 'dev'])}.${pick(['com', 'io', 'org'])}`;
    case 'url':
      return `https://${pick(['app', 'cdn', 'api', 'www', 'static'])}.${pick(['example', 'acme', 'mysite', 'devco'])}.com/${pick(['assets', 'users', 'images', 'data'])}/${index}`;
    case 'date': {
      const d = new Date();
      d.setDate(d.getDate() - randomInt(0, 365));
      if (k.includes('birth') || k.includes('dob')) {
        d.setFullYear(d.getFullYear() - randomInt(20, 60));
      }
      return d.toISOString().split('T')[0];
    }
    case 'number': {
      if (k.includes('age')) return randomInt(18, 72);
      if (k.includes('price') || k.includes('cost') || k.includes('salary') || k.includes('revenue')) return randomFloat(10, 9999, 2);
      if (k.includes('rating') || k.includes('score') && !k.includes('high')) return randomFloat(1, 5, 1);
      if (k.includes('percent') || k.includes('rate')) return randomFloat(0, 100, 1);
      if (k.includes('count') || k.includes('total') || k.includes('quantity')) return randomInt(0, 500);
      if (k.includes('year')) return randomInt(2018, 2025);
      return randomInt(1, 1000);
    }
    case 'boolean':
      return Math.random() > 0.4;
    case 'array':
      return ['item_a', 'item_b', 'item_c'].slice(0, randomInt(1, 3));
    case 'object':
      return { value: randomInt(1, 100) };
    case 'string':
    default:
      return mockStringByKey(key, index);
  }
}

export function generateMockRows(fields: SchemaField[], count = 8): Record<string, unknown>[] {
  const visibleFields = fields.filter((f) => f.visible);
  return Array.from({ length: count }, (_, i) => {
    const row: Record<string, unknown> = {};
    visibleFields.forEach((field) => {
      row[field.key] = generateMockValue(field, i + 1);
    });
    return row;
  });
}

export function formatMockValue(value: unknown, type: FieldType): string {
  if (value === null || value === undefined) return '—';
  if (type === 'boolean') return value ? '✓' : '✗';
  if (type === 'array') return (value as unknown[]).join(', ');
  if (type === 'object') return JSON.stringify(value);
  if (type === 'url') {
    const str = String(value);
    return str.length > 30 ? str.slice(0, 30) + '…' : str;
  }
  return String(value);
}
