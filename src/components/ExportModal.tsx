import React, { useState, useMemo } from 'react';
import { SchemaField, ExportSection } from '../types/schema';
import {
  generateInterface,
  generateTableComponent,
  generateFormComponent,
  generateCRUDComponent,
  generateFiltersComponent,
} from '../utils/codeGenerator';

interface ExportModalProps {
  fields: SchemaField[];
  schemaName: string;
  onClose: () => void;
}

const SECTIONS: { id: ExportSection; label: string; icon: string; desc: string }[] = [
  { id: 'interface', label: 'TS Interface', icon: '⬡', desc: 'TypeScript type definitions' },
  { id: 'table', label: 'Table', icon: '⊞', desc: 'Sortable table + pagination' },
  { id: 'form', label: 'Form', icon: '⊟', desc: 'Create / Edit form component' },
  { id: 'crud', label: 'CRUD', icon: '◈', desc: 'Full CRUD with state management' },
  { id: 'filters', label: 'Filters', icon: '⊛', desc: 'Dynamic filter bar component' },
];

function syntaxHighlight(code: string): string {
  return code
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    // Strings
    .replace(/('(?:[^'\\]|\\.)*'|"(?:[^"\\]|\\.)*"|`(?:[^`\\]|\\.)*`)/g, '<span class="tok-string">$1</span>')
    // Keywords
    .replace(/\b(import|export|from|const|let|var|function|return|interface|type|class|extends|implements|new|if|else|for|while|switch|case|break|default|try|catch|finally|throw|async|await|void|null|undefined|true|false|typeof|keyof|in|of|as|readonly|abstract)\b/g, '<span class="tok-keyword">$1</span>')
    // React/JSX
    .replace(/\b(React|useState|useEffect|useMemo|useCallback|useRef|FC|Props)\b/g, '<span class="tok-builtin">$1</span>')
    // Types
    .replace(/\b(string|number|boolean|object|unknown|never|any|Date|Record|Partial|Omit|Pick|Required)\b/g, '<span class="tok-type">$1</span>')
    // Numbers
    .replace(/\b(\d+)\b/g, '<span class="tok-number">$1</span>')
    // Comments
    .replace(/(\/\/[^\n]*)/g, '<span class="tok-comment">$1</span>')
    .replace(/(\/\*[\s\S]*?\*\/)/g, '<span class="tok-comment">$1</span>');
}

const ExportModal: React.FC<ExportModalProps> = ({ fields, schemaName, onClose }) => {
  const [activeSection, setActiveSection] = useState<ExportSection>('interface');
  const [copied, setCopied] = useState(false);

  const codeMap = useMemo<Record<ExportSection, string>>(() => ({
    interface: generateInterface(schemaName, fields),
    table: generateTableComponent(schemaName, fields),
    form: generateFormComponent(schemaName, fields),
    crud: generateCRUDComponent(schemaName, fields),
    filters: generateFiltersComponent(schemaName, fields),
  }), [schemaName, fields]);

  const activeCode = codeMap[activeSection];

  const handleCopy = async () => {
    await navigator.clipboard.writeText(activeCode);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  const handleDownloadAll = () => {
    const sections = SECTIONS.map((s) => {
      const filename = `${schemaName}${s.id === 'interface' ? '.types' : s.id.charAt(0).toUpperCase() + s.id.slice(1)}.tsx`;
      return `// ===== ${filename} =====\n${codeMap[s.id]}`;
    }).join('\n\n');

    const blob = new Blob([sections], { type: 'text/plain' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `${schemaName}-components.tsx`;
    a.click();
    URL.revokeObjectURL(url);
  };

  return (
    <div className="modal-overlay" onClick={(e) => { if (e.target === e.currentTarget) onClose(); }}>
      <div className="export-modal">
        <div className="export-modal-header">
          <div className="export-title">
            <span className="export-icon">⬡</span>
            Export Generated Code
            <span className="export-schema-name">{schemaName}</span>
          </div>
          <div className="export-header-actions">
            <button className="btn-download-all" onClick={handleDownloadAll}>
              ⬇ Download All
            </button>
            <button className="modal-close-btn" onClick={onClose}>✕</button>
          </div>
        </div>

        <div className="export-modal-body">
          {/* Section tabs */}
          <div className="export-sections">
            {SECTIONS.map((s) => (
              <button
                key={s.id}
                className={`export-section-btn ${activeSection === s.id ? 'active' : ''}`}
                onClick={() => setActiveSection(s.id)}
              >
                <span className="section-icon">{s.icon}</span>
                <span className="section-label">{s.label}</span>
                <span className="section-desc">{s.desc}</span>
              </button>
            ))}
          </div>

          {/* Code panel */}
          <div className="export-code-panel">
            <div className="code-panel-header">
              <span className="code-filename">
                {schemaName}{activeSection === 'interface' ? '.types' : activeSection.charAt(0).toUpperCase() + activeSection.slice(1)}.tsx
              </span>
              <div className="code-panel-actions">
                <span className="line-count">
                  {activeCode.split('\n').length} lines
                </span>
                <button className={`copy-btn ${copied ? 'copied' : ''}`} onClick={handleCopy}>
                  {copied ? '✓ Copied!' : '⎘ Copy'}
                </button>
              </div>
            </div>

            <div className="code-scroll">
              <div className="code-lines">
                {activeCode.split('\n').map((line, i) => (
                  <div key={i} className="code-line">
                    <span className="line-num">{i + 1}</span>
                    <span
                      className="line-content"
                      dangerouslySetInnerHTML={{ __html: syntaxHighlight(line) }}
                    />
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>

        <div className="export-modal-footer">
          <span className="footer-hint">
            ✦ Components use React 18 + TypeScript. Wire up your own API calls in the CRUD component.
          </span>
          <button className="btn-close-modal" onClick={onClose}>Close</button>
        </div>
      </div>
    </div>
  );
};

export default ExportModal;
