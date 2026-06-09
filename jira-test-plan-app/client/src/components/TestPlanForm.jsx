import React from 'react';

export default function TestPlanForm({ data, onChange, errors }) {
  const handleChange = (field, value) => {
    onChange({ ...data, [field]: value });
  };

  return (
    <div className="grid-2">
      <div className="form-group">
        <label htmlFor="name">Test Plan Name *</label>
        <input
          id="name"
          type="text"
          value={data.name}
          onChange={(e) => handleChange('name', e.target.value)}
          placeholder="e.g., Sprint 23 Regression Test Plan"
        />
        {errors?.name && <div className="field-error">{errors.name}</div>}
      </div>

      <div className="form-group">
        <label htmlFor="assignee">Assignee (Email)</label>
        <input
          id="assignee"
          type="email"
          value={data.assignee}
          onChange={(e) => handleChange('assignee', e.target.value)}
          placeholder="user@example.com"
        />
      </div>

      <div className="form-group" style={{ gridColumn: '1 / -1' }}>
        <label htmlFor="description">Description</label>
        <textarea
          id="description"
          value={data.description}
          onChange={(e) => handleChange('description', e.target.value)}
          placeholder="Describe the scope and goals of this test plan..."
        />
      </div>

      <div className="form-group">
        <label htmlFor="labels">Labels (comma-separated)</label>
        <input
          id="labels"
          type="text"
          value={data.labels}
          onChange={(e) => handleChange('labels', e.target.value)}
          placeholder="regression, sprint-23"
        />
      </div>
    </div>
  );
}
