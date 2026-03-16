import React, { useState, useMemo } from 'react';
import { SchemaField, FIELD_TYPE_COLORS } from '../types/schema';
import { generateMockRows, formatMockValue } from '../utils/mockData';

interface FiltersPreviewProps {
  fields: SchemaField[];
  schemaName: string;
}

const FiltersPreview: React.FC<FiltersPreviewProps> = ({ fields, schemaName }) => {
  const filterableFields = fields.filter((f) => f.filterable && f.visible);
  const rows = useMemo(() => generateMockRows(fields, 10), [fields]);
  const [filters, setFilters] = useState<Record<string, string>>({});

  const setFilter = (key: string, val: string) => {
    setFilters((prev) => ({ ...prev, [key]: val }));
  };

  const resetFilters = () => setFilters({});

  const activeCount = Object.values(filters).filter(Boolean).length;

  const filtered = useMemo(() => {
    return rows.filter((row) => {
      return filterableFields.every((f) => {
        const filterVal = filters[f.key];
        if (!filterVal) return true;
        if (f.type === 'boolean') {
          if (filterVal === 'all') return true;
          return String(row[f.key]) === filterVal;
        }
        return String(row[f.key]).toLowerCase().includes(filterVal.toLowerCase());
      });
    });
  }, [rows, filters, filterableFields]);

  const visibleCols = fields.filter((f) => f.visible).slice(0, 5);

  return (
    <div className="preview-filters">
      <div className="preview-label">
        <span className="preview-badge">FILTERS</span>
        <span>{schemaName} with Filters</span>
        {activeCount > 0 && (
          <span className="active-filters-badge">{activeCount} active</span>
        )}
      </div>

      {/* Filter bar */}
      <div className="filter-bar">
        <div className="filter-bar-header">
          <span className="filter-bar-title">⊟ Filters</span>
          {activeCount > 0 && (
            <button className="reset-filters-btn" onClick={resetFilters}>
              Reset ({activeCount})
            </button>
          )}
        </div>
        <div className="filter-controls">
          {filterableFields.map((f) => (
            <div key={f.key} className="filter-control">
              <label>
                <span
                  className="filter-dot"
                  style={{ background: FIELD_TYPE_COLORS[f.type] }}
                />
                {f.label}
              </label>
              {f.type === 'boolean' ? (
                <select
                  value={filters[f.key] || 'all'}
                  onChange={(e) => setFilter(f.key, e.target.value === 'all' ? '' : e.target.value)}
                >
                  <option value="all">All</option>
                  <option value="true">Yes</option>
                  <option value="false">No</option>
                </select>
              ) : (
                <input
                  type={f.type === 'number' ? 'number' : f.type === 'date' ? 'date' : 'text'}
                  placeholder={`Filter ${f.label.toLowerCase()}…`}
                  value={filters[f.key] || ''}
                  onChange={(e) => setFilter(f.key, e.target.value)}
                />
              )}
            </div>
          ))}
        </div>
      </div>

      {/* Results */}
      <div className="filter-results">
        <div className="filter-results-header">
          <span>{filtered.length} of {rows.length} records match</span>
          <div className="results-bar">
            <div
              className="results-fill"
              style={{ width: `${(filtered.length / rows.length) * 100}%` }}
            />
          </div>
        </div>

        <div className="filter-table-container">
          <table className="filter-table">
            <thead>
              <tr>
                {visibleCols.map((f) => (
                  <th key={f.key}>
                    <span className="th-dot" style={{ background: FIELD_TYPE_COLORS[f.type] }} />
                    {f.label}
                    {filters[f.key] && f.filterable && (
                      <span className="filter-active-dot" title="Filter active">●</span>
                    )}
                  </th>
                ))}
              </tr>
            </thead>
            <tbody>
              {filtered.slice(0, 6).map((row, i) => (
                <tr key={i}>
                  {visibleCols.map((f) => (
                    <td key={f.key} className={`cell-${f.type}`}>
                      {f.type === 'boolean' ? (
                        <span className={`bool-badge ${row[f.key] ? 'bool-true' : 'bool-false'}`}>
                          {row[f.key] ? '✓' : '✗'}
                        </span>
                      ) : f.type === 'id' ? (
                        <span className="id-cell">{String(row[f.key]).slice(0, 8)}…</span>
                      ) : (
                        formatMockValue(row[f.key], f.type)
                      )}
                    </td>
                  ))}
                </tr>
              ))}
              {filtered.length === 0 && (
                <tr>
                  <td colSpan={visibleCols.length} className="empty-td">
                    No results match your filters
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
        {filtered.length > 6 && (
          <div className="more-rows-hint">+{filtered.length - 6} more rows…</div>
        )}
      </div>
    </div>
  );
};

export default FiltersPreview;
