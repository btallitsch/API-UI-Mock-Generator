import React from 'react';

interface SchemaInputProps {
  value: string;
  onChange: (v: string) => void;
  onParse: () => void;
  error: string | null;
}

const EXAMPLES = [
  {
    label: 'User',
    schema: `{\n  "id": "uuid",\n  "name": "string",\n  "email": "email",\n  "age": "number",\n  "isActive": "boolean",\n  "createdAt": "date"\n}`,
  },
  {
    label: 'Product',
    schema: `{\n  "id": "uuid",\n  "name": "string",\n  "price": "number",\n  "category": "string",\n  "inStock": "boolean",\n  "imageUrl": "url",\n  "description": "string"\n}`,
  },
  {
    label: 'Order',
    schema: `{\n  "orderId": "uuid",\n  "customerId": "uuid",\n  "total": "number",\n  "status": "string",\n  "createdAt": "date",\n  "shippedAt": "date"\n}`,
  },
];

const SchemaInput: React.FC<SchemaInputProps> = ({ value, onChange, onParse, error }) => {
  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === 'Enter' && (e.metaKey || e.ctrlKey)) {
      onParse();
    }
  };

  return (
    <div className="schema-input-panel">
      <div className="panel-header">
        <h2 className="panel-title">
          <span className="title-bracket">{'{'}</span>
          Schema Input
          <span className="title-bracket">{'}'}</span>
        </h2>
        <div className="example-pills">
          {EXAMPLES.map((ex) => (
            <button
              key={ex.label}
              className="example-pill"
              onClick={() => onChange(ex.schema)}
            >
              {ex.label}
            </button>
          ))}
        </div>
      </div>

      <div className="textarea-wrapper">
        <div className="line-numbers" aria-hidden="true">
          {value.split('\n').map((_, i) => (
            <span key={i}>{i + 1}</span>
          ))}
        </div>
        <textarea
          className="schema-textarea"
          value={value}
          onChange={(e) => onChange(e.target.value)}
          onKeyDown={handleKeyDown}
          placeholder={`Paste your JSON schema here...\n\nSupports:\n• Simple type hints: {"name": "string"}\n• Actual data: {"name": "Alice"}\n• JSON Schema format\n• Arrays of objects`}
          spellCheck={false}
          autoComplete="off"
        />
      </div>

      {error && (
        <div className="parse-error">
          <span className="error-icon">⚠</span>
          {error}
        </div>
      )}

      <button className="btn-parse" onClick={onParse}>
        <span className="btn-icon">▶</span>
        Parse Schema
        <span className="btn-hint">⌘↵</span>
      </button>
    </div>
  );
};

export default SchemaInput;
