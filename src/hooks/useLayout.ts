import { useState, useEffect, useCallback } from 'react';
import { SchemaField, ParsedSchema } from '../types/schema';
import { sanitizeName } from '../utils/schemaParser';

interface UseLayoutReturn {
  fields: SchemaField[];
  setFields: React.Dispatch<React.SetStateAction<SchemaField[]>>;
  schemaName: string;
  setSchemaName: (v: string) => void;
  updateField: (id: string, updates: Partial<SchemaField>) => void;
  moveField: (id: string, dir: 'up' | 'down') => void;
  toggleFieldVisibility: (id: string) => void;
}

export function useLayout(parsedSchema: ParsedSchema | null): UseLayoutReturn {
  const [fields, setFields] = useState<SchemaField[]>([]);
  const [schemaName, setSchemaNameRaw] = useState('Item');

  useEffect(() => {
    if (parsedSchema) {
      setFields(parsedSchema.fields);
      setSchemaNameRaw(parsedSchema.name || 'Item');
    }
  }, [parsedSchema]);

  const setSchemaName = useCallback((v: string) => {
    setSchemaNameRaw(sanitizeName(v) || 'Item');
  }, []);

  const updateField = useCallback((id: string, updates: Partial<SchemaField>) => {
    setFields((prev) =>
      prev.map((f) => (f.id === id ? { ...f, ...updates } : f))
    );
  }, []);

  const moveField = useCallback((id: string, dir: 'up' | 'down') => {
    setFields((prev) => {
      const idx = prev.findIndex((f) => f.id === id);
      if (idx === -1) return prev;
      const next = [...prev];
      const swapIdx = dir === 'up' ? idx - 1 : idx + 1;
      if (swapIdx < 0 || swapIdx >= next.length) return prev;
      [next[idx], next[swapIdx]] = [next[swapIdx], next[idx]];
      return next;
    });
  }, []);

  const toggleFieldVisibility = useCallback((id: string) => {
    setFields((prev) =>
      prev.map((f) => (f.id === id ? { ...f, visible: !f.visible } : f))
    );
  }, []);

  return { fields, setFields, schemaName, setSchemaName, updateField, moveField, toggleFieldVisibility };
}
