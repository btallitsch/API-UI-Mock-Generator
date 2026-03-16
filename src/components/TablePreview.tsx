import React, { useState, useMemo } from 'react';
import { SchemaField, FIELD_TYPE_COLORS } from '../types/schema';
import { generateMockRows, formatMockValue } from '../utils/mockData';

interface TablePreviewProps {
  fields: SchemaField[];
  schemaName: string;
}

const ITEMS_PER_PAGE = 5;

const TablePreview: React.FC<TablePreviewProps> = ({ fields, schemaName }) => {
  const [sortField, setSortField] = useState<string | null>(null);
  const [sortDir, setSortDir] = useState<'asc' | 'desc'>('asc');
  const [page, setPage] = useState(1);

  const visibleFields = fields.filter((f) => f.visible);
  const rows = useMemo(() => generateMockRows(fields, 12), [fields]);

  const sorted = useMemo(() => {
    if (!sortField) return rows;
    return [...rows].sort((a, b) => {
      const aV = String(a[sortField] ?? '');
      const bV = String(b[sortField] ?? '');
      return sortDir === 'asc' ? aV.localeCompare(bV, undefined, { numeric: true }) : bV.localeCompare(aV, undefined, { numeric: true });
    });
  }, [rows, sortField, sortDir]);

  const totalPages = Math.ceil(sorted.length / ITEMS_PER_PAGE);
  const paged = sorted.slice((page - 1) * ITEMS_PER_PAGE, page * ITEMS_PER_PAGE);

  const handleSort = (key: string, sortable: boolean) => {
    if (!sortable) return;
    if (sortField === key) setSortDir((d) => (d === 'asc' ? 'desc' : 'asc'));
    else { setSortField(key); setSortDir('asc'); setPage(1); }
  };

  return (
    <div className="preview-table">
      <div className="preview-label">
        <span className="preview-badge">TABLE</span>
        <span>{schemaName} List</span>
        <span className="preview-count">{rows.length} records</span>
      </div>

      <div className="table-container">
        <table>
          <thead>
            <tr>
              {visibleFields.map((f) => (
                <th
                  key={f.key}
                  className={f.sortable ? 'sortable' : ''}
                  onClick={() => handleSort(f.key, f.sortable)}
                >
                  <span className="th-inner">
                    <span
                      className="th-type-dot"
                      style={{ background: FIELD_TYPE_COLORS[f.type] }}
                      title={f.type}
                    />
                    {f.label}
                    {f.sortable && (
                      <span className="sort-indicator">
                        {sortField === f.key ? (sortDir === 'asc' ? ' ↑' : ' ↓') : ' ⇅'}
                      </span>
                    )}
                  </span>
                </th>
              ))}
              <th className="actions-th">Actions</th>
            </tr>
          </thead>
          <tbody>
            {paged.map((row, i) => (
              <tr key={i}>
                {visibleFields.map((f) => (
                  <td key={f.key} className={`cell-${f.type}`}>
                    {f.type === 'boolean' ? (
                      <span className={`bool-badge ${row[f.key] ? 'bool-true' : 'bool-false'}`}>
                        {row[f.key] ? '✓ Yes' : '✗ No'}
                      </span>
                    ) : f.type === 'id' ? (
                      <span className="id-cell" title={String(row[f.key])}>
                        {String(row[f.key]).slice(0, 8)}…
                      </span>
                    ) : f.type === 'url' ? (
                      <span className="url-cell">Link ↗</span>
                    ) : f.type === 'email' ? (
                      <span className="email-cell">{formatMockValue(row[f.key], f.type)}</span>
                    ) : (
                      formatMockValue(row[f.key], f.type)
                    )}
                  </td>
                ))}
                <td className="actions-td">
                  <button className="mock-btn mock-edit">Edit</button>
                  <button className="mock-btn mock-delete">Del</button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      <div className="table-pagination">
        <span className="pagination-info">
          {(page - 1) * ITEMS_PER_PAGE + 1}–{Math.min(page * ITEMS_PER_PAGE, sorted.length)} of {sorted.length}
        </span>
        <div className="pagination-btns">
          <button disabled={page === 1} onClick={() => setPage(1)}>«</button>
          <button disabled={page === 1} onClick={() => setPage((p) => p - 1)}>‹</button>
          <span className="page-indicator">{page} / {totalPages}</span>
          <button disabled={page === totalPages} onClick={() => setPage((p) => p + 1)}>›</button>
          <button disabled={page === totalPages} onClick={() => setPage(totalPages)}>»</button>
        </div>
      </div>
    </div>
  );
};

export default TablePreview;
