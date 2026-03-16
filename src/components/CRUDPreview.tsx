import React, { useState } from 'react';
import { SchemaField, FIELD_TYPE_COLORS } from '../types/schema';
import { generateMockRows, formatMockValue } from '../utils/mockData';

interface CRUDPreviewProps {
  fields: SchemaField[];
  schemaName: string;
}

const CRUDPreview: React.FC<CRUDPreviewProps> = ({ fields, schemaName }) => {
  const visibleFields = fields.filter((f) => f.visible);
  type MockRow = Record<string, unknown> & { _rowId: number };
  const [rows, setRows] = useState<MockRow[]>(() => generateMockRows(fields, 6).map((r, i) => ({ ...r, _rowId: i })));
  const [search, setSearch] = useState('');
  const [showModal, setShowModal] = useState<'create' | 'edit' | null>(null);
  const [editRow, setEditRow] = useState<Record<string, unknown> | null>(null);
  const [deletedId, setDeletedId] = useState<number | null>(null);

  const filtered = search
    ? rows.filter((r) => Object.values(r).some((v) => String(v).toLowerCase().includes(search.toLowerCase())))
    : rows;

  const handleDelete = (rowId: number) => {
    setDeletedId(rowId);
    setTimeout(() => {
      setRows((prev) => prev.filter((r) => r._rowId !== rowId));
      setDeletedId(null);
    }, 400);
  };

  const handleEdit = (row: Record<string, unknown>) => {
    setEditRow(row);
    setShowModal('edit');
  };

  const handleSave = () => {
    setShowModal(null);
    setEditRow(null);
  };

  const previewCols = visibleFields.slice(0, 5); // cap at 5 columns in CRUD view

  return (
    <div className="preview-crud">
      <div className="preview-label">
        <span className="preview-badge">CRUD</span>
        <span>{schemaName} Management</span>
      </div>

      {/* Toolbar */}
      <div className="crud-toolbar-preview">
        <div className="crud-search">
          <span className="search-icon">⌕</span>
          <input
            type="text"
            placeholder={`Search ${schemaName.toLowerCase()}s…`}
            value={search}
            onChange={(e) => setSearch(e.target.value)}
          />
        </div>
        <div className="crud-toolbar-right">
          <span className="record-badge">{filtered.length} records</span>
          <button className="mock-add-btn" onClick={() => setShowModal('create')}>
            + Add {schemaName}
          </button>
        </div>
      </div>

      {/* Table */}
      <div className="crud-table-container">
        <table className="crud-table">
          <thead>
            <tr>
              {previewCols.map((f) => (
                <th key={f.key}>
                  <span className="th-inner">
                    <span className="th-dot" style={{ background: FIELD_TYPE_COLORS[f.type] }} />
                    {f.label}
                  </span>
                </th>
              ))}
              {visibleFields.length > 5 && <th>+{visibleFields.length - 5} more</th>}
              <th>Actions</th>
            </tr>
          </thead>
          <tbody>
            {filtered.map((row) => (
              <tr
                key={row._rowId as number}
                className={deletedId === row._rowId ? 'row-deleting' : ''}
              >
                {previewCols.map((f) => (
                  <td key={f.key} className={`cell-${f.type}`}>
                    {f.type === 'boolean' ? (
                      <span className={`bool-badge ${row[f.key] ? 'bool-true' : 'bool-false'}`}>
                        {row[f.key] ? '✓' : '✗'}
                      </span>
                    ) : f.type === 'id' ? (
                      <span className="id-cell">{String(row[f.key]).slice(0, 8)}…</span>
                    ) : (
                      <span>{formatMockValue(row[f.key], f.type)}</span>
                    )}
                  </td>
                ))}
                {visibleFields.length > 5 && <td className="more-cell">…</td>}
                <td className="actions-td">
                  <button className="mock-btn mock-edit" onClick={() => handleEdit(row)}>Edit</button>
                  <button className="mock-btn mock-delete" onClick={() => handleDelete(row._rowId as number)}>Delete</button>
                </td>
              </tr>
            ))}
            {filtered.length === 0 && (
              <tr>
                <td colSpan={previewCols.length + 2} className="empty-td">
                  No records found
                </td>
              </tr>
            )}
          </tbody>
        </table>
      </div>

      {/* Modal overlay */}
      {showModal && (
        <div className="crud-modal-overlay" onClick={(e) => { if (e.target === e.currentTarget) setShowModal(null); }}>
          <div className="crud-modal-preview">
            <div className="modal-header">
              <h3>{showModal === 'create' ? `New ${schemaName}` : `Edit ${schemaName}`}</h3>
              <button className="modal-close" onClick={() => setShowModal(null)}>✕</button>
            </div>
            <div className="modal-form-fields">
              {fields.filter((f) => f.visible && f.type !== 'id').slice(0, 6).map((f) => (
                <div key={f.key} className="modal-field">
                  <label>{f.label}{f.required && <span className="required-star">*</span>}</label>
                  <div className="mock-input">
                    <span className="mock-input-value">
                      {showModal === 'edit' && editRow ? String(editRow[f.key] ?? '') : ''}
                    </span>
                  </div>
                </div>
              ))}
            </div>
            <div className="modal-actions">
              <button className="mock-cancel-btn" onClick={() => setShowModal(null)}>Cancel</button>
              <button className="mock-submit-btn" onClick={handleSave}>
                {showModal === 'create' ? 'Create' : 'Save Changes'}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default CRUDPreview;
