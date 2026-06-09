import React from 'react';

export default function ProjectSelector({ projects, selectedProject, onChange, disabled }) {
  return (
    <div className="form-group">
      <label htmlFor="project">Jira Project *</label>
      <select
        id="project"
        value={selectedProject}
        onChange={(e) => onChange(e.target.value)}
        disabled={disabled}
      >
        <option value="">Select a project...</option>
        {projects.map((p) => (
          <option key={p.key} value={p.key}>
            {p.key} — {p.name}
          </option>
        ))}
      </select>
    </div>
  );
}
