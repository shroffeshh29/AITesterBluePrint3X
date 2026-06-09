import React, { useState } from 'react';

export default function AiGenerator({ onGenerateTestCases, onGenerateDescription, disabled }) {
  const [featureDescription, setFeatureDescription] = useState('');
  const [testPlanName, setTestPlanName] = useState('');
  const [loadingCases, setLoadingCases] = useState(false);
  const [loadingDesc, setLoadingDesc] = useState(false);
  const [error, setError] = useState(null);
  const [preview, setPreview] = useState(null);

  const handleGenerateCases = async () => {
    if (!featureDescription.trim()) return;
    setError(null);
    setLoadingCases(true);
    setPreview(null);
    try {
      const res = await fetch('/api/ai/generate-test-cases', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ featureDescription, count: 5 })
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || 'Failed to generate test cases');
      setPreview(data.testCases);
    } catch (e) {
      setError(e.message);
    } finally {
      setLoadingCases(false);
    }
  };

  const handleGenerateDesc = async () => {
    if (!testPlanName.trim()) return;
    setError(null);
    setLoadingDesc(true);
    try {
      const res = await fetch('/api/ai/generate-description', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ testPlanName })
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || 'Failed to generate description');
      onGenerateDescription(data.description);
    } catch (e) {
      setError(e.message);
    } finally {
      setLoadingDesc(false);
    }
  };

  const handleAddToForm = () => {
    if (preview && preview.length > 0) {
      onGenerateTestCases(preview);
      setPreview(null);
      setFeatureDescription('');
    }
  };

  return (
    <div className="ai-card">
      <div className="card-title">
        <span style={{ fontSize: 20 }}>✨</span>
        <span>AI Assistant (Groq)</span>
      </div>

      {error && (
        <div className="toast toast-error" style={{ marginBottom: 12 }}>
          <span>✕</span>
          <span>{error}</span>
        </div>
      )}

      <div className="form-group">
        <label>Feature Description</label>
        <textarea
          value={featureDescription}
          onChange={(e) => setFeatureDescription(e.target.value)}
          placeholder="Describe the feature you want to test, e.g., 'User login with email, password, and 2FA'"
          style={{ minHeight: 60 }}
          disabled={disabled || loadingCases}
        />
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginTop: 8 }}>
          <span style={{ fontSize: 12, color: 'var(--text-muted)' }}>
            {featureDescription.length} chars
          </span>
          <button
            className="btn btn-primary"
            onClick={handleGenerateCases}
            disabled={disabled || loadingCases || !featureDescription.trim()}
          >
            {loadingCases && <span className="spinner" style={{ marginRight: 8 }} />}
            {loadingCases ? 'Generating...' : 'Generate Test Cases'}
          </button>
        </div>
      </div>

      <div style={{ marginTop: 16, paddingTop: 16, borderTop: '1px solid var(--border)' }}>
        <div className="grid-2">
          <div className="form-group" style={{ marginBottom: 0 }}>
            <label>Test Plan Name (for AI description)</label>
            <input
              type="text"
              value={testPlanName}
              onChange={(e) => setTestPlanName(e.target.value)}
              placeholder="e.g., Sprint 23 Login Feature Test"
              disabled={disabled || loadingDesc}
            />
          </div>
          <div style={{ display: 'flex', alignItems: 'flex-end' }}>
            <button
              className="btn btn-secondary"
              onClick={handleGenerateDesc}
              disabled={disabled || loadingDesc || !testPlanName.trim()}
              style={{ width: '100%' }}
            >
              {loadingDesc && <span className="spinner" style={{ marginRight: 8 }} />}
              {loadingDesc ? 'Generating...' : 'Generate Description'}
            </button>
          </div>
        </div>
      </div>

      {preview && preview.length > 0 && (
        <div style={{ marginTop: 16 }}>
          <div style={{ fontWeight: 600, marginBottom: 8, fontSize: 14 }}>
            Preview ({preview.length} test cases):
          </div>
          <div className="preview-box">
            {preview.map((tc, i) => (
              <div key={i} className="preview-item">
                <div style={{ fontWeight: 600, fontSize: 13 }}>{i + 1}. {tc.summary}</div>
                <div style={{ fontSize: 12, color: 'var(--text-muted)', marginTop: 2 }}>
                  Priority: {tc.priority} • {tc.steps?.length || 0} steps
                </div>
              </div>
            ))}
          </div>
          <div style={{ display: 'flex', gap: 8, marginTop: 12, justifyContent: 'flex-end' }}>
            <button className="btn btn-secondary btn-sm" onClick={() => setPreview(null)}>
              Discard
            </button>
            <button className="btn btn-primary btn-sm" onClick={handleAddToForm}>
              + Add All to Form
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
