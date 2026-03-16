import { useState, useCallback } from 'react';
import { ParsedSchema } from '../types/schema';
import { parseSchemaFromJSON } from '../utils/schemaParser';

interface UseSchemaReturn {
  rawSchema: string;
  setRawSchema: (v: string) => void;
  parsedSchema: ParsedSchema | null;
  parseError: string | null;
  parseSchema: () => void;
  clearSchema: () => void;
}

const EXAMPLE_SCHEMA = `{
  "id": "uuid",
  "name": "string",
  "email": "email",
  "age": "number",
  "isActive": "boolean",
  "role": "string",
  "createdAt": "date",
  "website": "url"
}`;

export function useSchema(): UseSchemaReturn {
  const [rawSchema, setRawSchema] = useState(EXAMPLE_SCHEMA);
  const [parsedSchema, setParsedSchema] = useState<ParsedSchema | null>(null);
  const [parseError, setParseError] = useState<string | null>(null);

  const parseSchema = useCallback(() => {
    if (!rawSchema.trim()) {
      setParseError('Please enter a JSON schema.');
      return;
    }
    try {
      const result = parseSchemaFromJSON(rawSchema);
      setParsedSchema(result);
      setParseError(null);
    } catch (err) {
      setParseError((err as Error).message);
      setParsedSchema(null);
    }
  }, [rawSchema]);

  const clearSchema = useCallback(() => {
    setRawSchema('');
    setParsedSchema(null);
    setParseError(null);
  }, []);

  return { rawSchema, setRawSchema, parsedSchema, parseError, parseSchema, clearSchema };
}
