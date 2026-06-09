import React, { useState } from 'react';

export default function TestCaseItem({ index, data, onChange, onRemove }) {
  const [expanded, setExpanded] = useState(true);

  const handleChange = (field, value) => {
    onChange(index, { ...data, [field]: value });
  };

  const handleStepChange = (stepIndex, value) => {
    const newSteps = [...(data.steps || [])];
    newSteps[stepIndex] = value;
    onChange(index, { ...data, steps: newSteps });
  };

  const addStep = () => {
    const newSteps = [...(data.steps || []), ''];
    onChange(index, { ...data, steps: newSteps });
  };

  const removeStep = (stepIndex) => {
    const newSteps = (data.steps || []).filter((_, i) => i !== stepIndex);
    onChange(index, { ...data, steps: newSteps });
  };

  return (
    <div className="test-case-row">
      <div className="row-header">
        <span>Test Case #{index + 1}</span>
        <div style={{ display: 'flex', gap: 8 }}>
          <button className="btn btn-secondary btn-sm" onClick={() => setExpanded(!expanded)}>
            {expanded ? 'Collapse' : 'Expand'}
          </button>
          <button className="btn btn-danger btn-sm" onClick={onRemove}>
            Remove
          </button>
        </div>
      </div>

      {expanded && (
        <>
          <div className="grid-2">
            <div className="form-group">
              <label>Summary *</label>
              <input
                type="text"
                value={data.summary || ''}
                onChange={(e) => handleChange('summary', e.target.value)}
                placeholder="e.g., Verify login with valid credentials"
              />
            </div>
            <div className="form-group">
              <label>Priority</label>
              <select
                value={data.priority || 'Medium'}
                onChange={(e) => handleChange('priority', e.target.value)}
              >
                <option value="Low">Low</option>
                <option value="Medium">Medium</option>
                <option value="High">High</option>
                <option value="Critical">Critical</option>
              </select>
            </div>
          </div>

          <div className="form-group">
            <label>Description</label>
            <textarea
              value={data.description || ''}
              onChange={(e) => handleChange('description', e.target.value)}
              placeholder="Short context for this test case..."
              style={{ minHeight: 50 }}
            />
          </div>

          <div className="form-group">
            <label>Test Steps</label>
            <ul className="steps-list">
              {(data.steps || []).map((step, si) => (
                <li key={si} className="step-item">
                  <span style={{ fontSize: 12, color: 'var(--text-muted)', minWidth: 24 }}>
                    {si + 1}.
                  </span>
                  <input
                    type="text"
                    value={step}
                    onChange={(e) => handleStepChange(si, e.target.value)}
                    placeholder={`Step ${si + 1}`}
                  />
                  <button className="btn btn-danger btn-sm" onClick={() => removeStep(si)}>
                    ✕
                  </button>
                </li>
              ))}
            </ul>
            <button className="btn btn-secondary btn-sm" onClick={addStep} style={{ marginTop: 8 }}>
              + Add Step
            </button>
          </div>

          <div className="form-group">
            <label>Expected Result</label>
            <input
              type="text"
              value={data.expectedResult || ''}
              onChange={(e) => handleChange('expectedResult', e.target.value)}
              placeholder="e.g., User is redirected to dashboard"
            />
          </div>
        </>
      )}
    </div>
  );
}
