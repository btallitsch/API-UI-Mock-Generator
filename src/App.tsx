import React, { useState } from 'react';
import SchemaInput from './components/SchemaInput';
import FieldList from './components/FieldList';
import PreviewPanel from './components/PreviewPanel';
import ExportModal from './components/ExportModal';
import { useSchema } from './hooks/useSchema';
import { useLayout } from './hooks/useLayout';
import { ViewType } from './types/schema';

const EmptyState: React.FC = () => (
  <div className="empty-state">
    <div className="empty-icon">{ }</div>
    <h2>No schema parsed yet</h2>
    <p>Paste a JSON schema on the left and click <strong>Parse Schema</strong> to generate your UI components.</p>
    <div className="empty-examples">
      <div className="empty-example">
        <span className="example-arrow">→</span> Table view with sorting &amp; pagination
      </div>
      <div className="empty-example">
        <span className="example-arrow">→</span> Create / Edit form with field types
      </div>
      <div className="empty-example">
        <span className="example-arrow">→</span> Full CRUD with state management
      </div>
      <div className="empty-example">
        <span className="example-arrow">→</span> Filter bar with dynamic inputs
      </div>
    </div>
  </div>
);

const App: React.FC = () => {
  const { rawSchema, setRawSchema, parsedSchema, parseError, parseSchema } = useSchema();
  const { fields, setFields, schemaName, setSchemaName, updateField, moveField, toggleFieldVisibility } = useLayout(parsedSchema);
  const [showExport, setShowExport] = useState(false);
  const [activeView, setActiveView] = useState<ViewType>('table');

  const hasFields = fields.length > 0;

  return (
    <div className="app">
      <header className="app-header">
        <div className="header-brand">
          <span className="brand-bracket">[</span>
          <span className="brand-text">API</span>
          <span className="brand-arrow">→</span>
          <span className="brand-text">UI</span>
          <span className="brand-bracket">]</span>
        </div>
        <div className="header-center">
          <h1 className="app-title">Mock Generator</h1>
          <span className="app-subtitle">Paste schema · Generate components · Export code</span>
        </div>
        <div className="header-actions">
          {hasFields && (
            <button className="btn-export-header" onClick={() => setShowExport(true)}>
              <span>⬡</span> Export Code
            </button>
          )}
        </div>
      </header>

      <main className="app-main">
        <aside className="sidebar">
          <SchemaInput
            value={rawSchema}
            onChange={setRawSchema}
            onParse={parseSchema}
            error={parseError}
          />
          {hasFields && (
            <FieldList
              fields={fields}
              schemaName={schemaName}
              onSchemaNameChange={setSchemaName}
              onUpdateField={updateField}
              onMoveField={moveField}
              onToggleVisibility={toggleFieldVisibility}
            />
          )}
        </aside>

        <section className="main-content">
          {hasFields ? (
            <PreviewPanel
              fields={fields}
              schemaName={schemaName}
              activeView={activeView}
              onViewChange={setActiveView}
            />
          ) : (
            <EmptyState />
          )}
        </section>
      </main>

      {showExport && (
        <ExportModal
          fields={fields}
          schemaName={schemaName}
          onClose={() => setShowExport(false)}
        />
      )}
    </div>
  );
};

export default App;
