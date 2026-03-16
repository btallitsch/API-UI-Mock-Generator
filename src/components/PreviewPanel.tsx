import React from 'react';
import { SchemaField, ViewType } from '../types/schema';
import TablePreview from './TablePreview';
import FormPreview from './FormPreview';
import CRUDPreview from './CRUDPreview';
import FiltersPreview from './FiltersPreview';

interface PreviewPanelProps {
  fields: SchemaField[];
  schemaName: string;
  activeView: ViewType;
  onViewChange: (v: ViewType) => void;
}

const VIEWS: { id: ViewType; label: string; icon: string }[] = [
  { id: 'table', label: 'Table', icon: '⊞' },
  { id: 'form', label: 'Form', icon: '⊟' },
  { id: 'crud', label: 'CRUD', icon: '◈' },
  { id: 'filters', label: 'Filters', icon: '⊛' },
];

const PreviewPanel: React.FC<PreviewPanelProps> = ({ fields, schemaName, activeView, onViewChange }) => {
  const visibleCount = fields.filter((f) => f.visible).length;

  return (
    <div className="preview-panel">
      <div className="preview-panel-header">
        <div className="view-tabs">
          {VIEWS.map((v) => (
            <button
              key={v.id}
              className={`view-tab ${activeView === v.id ? 'active' : ''}`}
              onClick={() => onViewChange(v.id)}
            >
              <span className="tab-icon">{v.icon}</span>
              {v.label}
            </button>
          ))}
        </div>
        <div className="preview-meta">
          <span className="meta-item">
            <span className="meta-dot" />
            {visibleCount} visible field{visibleCount !== 1 ? 's' : ''}
          </span>
          <span className="meta-item">
            <span className="meta-dot" />
            {schemaName}
          </span>
        </div>
      </div>

      <div className="preview-content">
        {activeView === 'table' && <TablePreview fields={fields} schemaName={schemaName} />}
        {activeView === 'form' && <FormPreview fields={fields} schemaName={schemaName} />}
        {activeView === 'crud' && <CRUDPreview fields={fields} schemaName={schemaName} />}
        {activeView === 'filters' && <FiltersPreview fields={fields} schemaName={schemaName} />}
      </div>
    </div>
  );
};

export default PreviewPanel;
