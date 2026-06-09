import React from 'react';
import TestCaseItem from './TestCaseItem';

export default function TestCaseList({ testCases, onChange, onAdd, onRemove, error }) {
  const handleChange = (index, updated) => {
    const newList = [...testCases];
    newList[index] = updated;
    onChange(newList);
  };

  return (
    <div className="card">
      <div className="card-title" style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
        <span>Test Cases</span>
        <button className="btn btn-primary btn-sm" onClick={onAdd}>
          + Add Test Case
        </button>
      </div>

      {testCases.length === 0 ? (
        <div className="empty-state">
          <p>No test cases added yet.</p>
          <button className="btn btn-primary" onClick={onAdd}>
            + Add Your First Test Case
          </button>
        </div>
      ) : (
        <>
          {testCases.map((tc, i) => (
            <TestCaseItem
              key={i}
              index={i}
              data={tc}
              onChange={handleChange}
              onRemove={() => onRemove(i)}
            />
          ))}
        </>
      )}

      {error && <div className="field-error" style={{ marginTop: 8 }}>{error}</div>}
    </div>
  );
}
