import React, { useState } from 'react';
import { SchemaField, FieldType, FIELD_TYPE_COLORS } from '../types/schema';

const ALL_TYPES: FieldType[] = ['string', 'number', 'boolean', 'email', 'url', 'date', 'id', 'array', 'object'];

interface FieldListProps {
  fields: SchemaField[];
  schemaName: string;
  onSchemaNameChange: (v: string) => void;
  onUpdateField: (id: string, updates: Partial<SchemaField>) => void;
  onMoveField: (id: string, dir: 'up' | 'down') => void;
  onToggleVisibility: (id: string) => void;
}

const FieldList: React.FC<FieldListProps> = ({
  fields,
  schemaName,
  onSchemaNameChange,
  onUpdateField,
  onMoveField,
  onToggleVisibility,
}) => {
  const [expandedId, setExpandedId] = useState<string | null>(null);
  const [editingName, setEditingName] = useState(false);
  const [nameInput, setNameInput] = useState(schemaName);

  const handleNameSubmit = () => {
    onSchemaNameChange(nameInput);
    setEditingName(false);
  };

  const toggleExpand = (id: string) => {
    setExpandedId((prev) => (prev === id ? null : id));
  };

  return (
    <div className="field-list-panel">
      <div className="panel-header">
        <h2 className="panel-title">
          <span className="title-bracket">[</span>
          Fields
          <span className="field-count">{fields.length}</span>
          <span className="title-bracket">]</span>
        </h2>
        <div className="schema-name-editor">
          {editingName ? (
            <input
              className="name-input"
              value={nameInput}
              autoFocus
              onChange={(e) => setNameInput(e.target.value)}
              onBlur={handleNameSubmit}
              onKeyDown={(e) => { if (e.key === 'Enter') handleNameSubmit(); if (e.key === 'Escape') setEditingName(false); }}
            />
          ) : (
            <button className="schema-name-btn" onClick={() => { setNameInput(schemaName); setEditingName(true); }}>
              <span className="schema-name-text">{schemaName}</span>
              <span className="edit-hint">✎</span>
            </button>
          )}
        </div>
      </div>

      <div className="fields-list">
        {fields.map((field, idx) => (
          <div
            key={field.id}
            className={`field-row ${!field.visible ? 'field-hidden' : ''} ${expandedId === field.id ? 'field-expanded' : ''}`}
          >
            {/* Collapsed row */}
            <div className="field-row-header" onClick={() => toggleExpand(field.id)}>
              <div className="field-reorder">
                <button
                  className="reorder-btn"
                  disabled={idx === 0}
                  onClick={(e) => { e.stopPropagation(); onMoveField(field.id, 'up'); }}
                  title="Move up"
                >↑</button>
                <button
                  className="reorder-btn"
                  disabled={idx === fields.length - 1}
                  onClick={(e) => { e.stopPropagation(); onMoveField(field.id, 'down'); }}
                  title="Move down"
                >↓</button>
              </div>

              <span
                className="field-type-badge"
                style={{ '--badge-color': FIELD_TYPE_COLORS[field.type] } as React.CSSProperties}
              >
                {field.type}
              </span>

              <span className="field-key">{field.key}</span>
              <span className="field-label-display">{field.label}</span>

              <div className="field-flags">
                {field.required && <span className="flag flag-required" title="Required">R</span>}
                {field.sortable && <span className="flag flag-sort" title="Sortable">S</span>}
                {field.filterable && <span className="flag flag-filter" title="Filterable">F</span>}
              </div>

              <button
                className={`visibility-btn ${field.visible ? 'visible' : 'hidden'}`}
                onClick={(e) => { e.stopPropagation(); onToggleVisibility(field.id); }}
                title={field.visible ? 'Hide field' : 'Show field'}
              >
                {field.visible ? '◉' : '○'}
              </button>

              <span className="expand-icon">{expandedId === field.id ? '▲' : '▼'}</span>
            </div>

            {/* Expanded editor */}
            {expandedId === field.id && (
              <div className="field-editor" onClick={(e) => e.stopPropagation()}>
                <div className="editor-row">
                  <label>Label</label>
                  <input
                    type="text"
                    value={field.label}
                    onChange={(e) => onUpdateField(field.id, { label: e.target.value })}
                  />
                </div>
                <div className="editor-row">
                  <label>Type</label>
                  <div className="type-selector">
                    {ALL_TYPES.map((t) => (
                      <button
                        key={t}
                        className={`type-option ${field.type === t ? 'selected' : ''}`}
                        style={{ '--type-color': FIELD_TYPE_COLORS[t] } as React.CSSProperties}
                        onClick={() => onUpdateField(field.id, { type: t })}
                      >
                        {t}
                      </button>
                    ))}
                  </div>
                </div>
                <div className="editor-checkboxes">
                  <label className="check-label">
                    <input
                      type="checkbox"
                      checked={field.required}
                      onChange={(e) => onUpdateField(field.id, { required: e.target.checked })}
                    />
                    Required
                  </label>
                  <label className="check-label">
                    <input
                      type="checkbox"
                      checked={field.sortable}
                      onChange={(e) => onUpdateField(field.id, { sortable: e.target.checked })}
                    />
                    Sortable
                  </label>
                  <label className="check-label">
                    <input
                      type="checkbox"
                      checked={field.filterable}
                      onChange={(e) => onUpdateField(field.id, { filterable: e.target.checked })}
                    />
                    Filterable
                  </label>
                </div>
              </div>
            )}
          </div>
        ))}
      </div>
    </div>
  );
};

export default FieldList;
