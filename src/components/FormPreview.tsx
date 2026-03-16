import React, { useState } from 'react';
import { SchemaField } from '../types/schema';
import { generateMockRows } from '../utils/mockData';

interface FormPreviewProps {
  fields: SchemaField[];
  schemaName: string;
}

const FormPreview: React.FC<FormPreviewProps> = ({ fields, schemaName }) => {
  const editableFields = fields.filter((f) => f.visible && f.type !== 'id');
  const mockData = generateMockRows(fields, 1)[0] || {};
  const [formMode, setFormMode] = useState<'create' | 'edit'>('edit');
  const [submitted, setSubmitted] = useState(false);

  const getInputType = (type: SchemaField['type']) => {
    const map: Record<string, string> = {
      email: 'email', url: 'url', number: 'number', date: 'date', boolean: 'checkbox',
    };
    return map[type] || 'text';
  };

  return (
    <div className="preview-form">
      <div className="preview-label">
        <span className="preview-badge">FORM</span>
        <span>{formMode === 'create' ? `Create ${schemaName}` : `Edit ${schemaName}`}</span>
        <div className="form-mode-toggle">
          <button
            className={formMode === 'create' ? 'active' : ''}
            onClick={() => setFormMode('create')}
          >Create</button>
          <button
            className={formMode === 'edit' ? 'active' : ''}
            onClick={() => setFormMode('edit')}
          >Edit</button>
        </div>
      </div>

      {submitted ? (
        <div className="form-success">
          <span className="success-icon">✓</span>
          <strong>Success!</strong> {schemaName} {formMode === 'create' ? 'created' : 'updated'}.
          <button onClick={() => setSubmitted(false)}>← Back to form</button>
        </div>
      ) : (
        <div className="form-body">
          <div className="form-grid">
            {editableFields.map((field) => (
              <div
                key={field.key}
                className={`form-field-preview ${field.type === 'boolean' ? 'checkbox-field' : ''} ${
                  field.type === 'object' || field.type === 'array' ? 'full-width' : ''
                }`}
              >
                <label className="form-label">
                  {field.label}
                  {field.required && <span className="required-star">*</span>}
                  <span className="field-type-hint">{field.type}</span>
                </label>

                {field.type === 'boolean' ? (
                  <div className="checkbox-wrapper">
                    <div className="mock-checkbox checked" />
                    <span className="checkbox-label">
                      {formMode === 'edit' ? String(mockData[field.key]) === 'true' ? 'Yes' : 'No' : 'No'}
                    </span>
                  </div>
                ) : field.type === 'object' || field.type === 'array' ? (
                  <div className="mock-textarea">
                    <span className="mock-textarea-content">
                      {formMode === 'edit' ? JSON.stringify(mockData[field.key]) : ''}
                    </span>
                  </div>
                ) : (
                  <div className="mock-input">
                    <span className="mock-input-value">
                      {formMode === 'edit' ? String(mockData[field.key] ?? '') : ''}
                    </span>
                    {field.type === 'date' && <span className="input-icon">📅</span>}
                    {field.type === 'email' && <span className="input-icon">✉</span>}
                    {field.type === 'url' && <span className="input-icon">🔗</span>}
                  </div>
                )}
              </div>
            ))}
          </div>

          <div className="form-actions-preview">
            <button className="mock-cancel-btn">Cancel</button>
            <button className="mock-submit-btn" onClick={() => setSubmitted(true)}>
              {formMode === 'create' ? `Create ${schemaName}` : `Update ${schemaName}`}
            </button>
          </div>
        </div>
      )}
    </div>
  );
};

export default FormPreview;
