import React, { useState } from 'react';

export default function JiraIdUploader({ onJiraIdsParsed, onAutoGenerate, disabled }) {
  const [markdownContent, setMarkdownContent] = useState('');
  const [parsedIds, setParsedIds] = useState([]);
  const [issueDetails, setIssueDetails] = useState([]);
  const [loading, setLoading] = useState(false);
  const [loadingDetails, setLoadingDetails] = useState(false);
  const [generating, setGenerating] = useState(false);
  const [error, setError] = useState(null);
  const [selectedIds, setSelectedIds] = useState(new Set());
  const [results, setResults] = useState([]);

  const handleParse = async () => {
    if (!markdownContent.trim()) return;
    setError(null);
    setLoading(true);
    setParsedIds([]);
    setIssueDetails([]);
    setSelectedIds(new Set());
    setResults([]);
    try {
      const res = await fetch('/api/parse-jira-ids', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ markdownContent })
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || 'Failed to parse Jira IDs');
      setParsedIds(data.jiraIds);
      onJiraIdsParsed(data.jiraIds);
    } catch (e) {
      setError(e.message);
    } finally {
      setLoading(false);
    }
  };

  const handleFetchDetails = async () => {
    if (parsedIds.length === 0) return;
    setError(null);
    setLoadingDetails(true);
    setIssueDetails([]);
    try {
      const details = [];
      for (const id of parsedIds) {
        try {
          const res = await fetch('/api/jira-issue-details', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ issueKey: id })
          });
          const data = await res.json();
          if (res.ok) {
            details.push(data.issue);
          } else {
            details.push({ key: id, summary: 'Error fetching details', error: data.error });
          }
        } catch (e) {
          details.push({ key: id, summary: 'Error fetching details', error: e.message });
        }
      }
      setIssueDetails(details);
      setSelectedIds(new Set(details.filter(d => !d.error).map(d => d.key)));
    } catch (e) {
      setError(e.message);
    } finally {
      setLoadingDetails(false);
    }
  };

  const handleToggleSelect = (id) => {
    const newSet = new Set(selectedIds);
    if (newSet.has(id)) {
      newSet.delete(id);
    } else {
      newSet.add(id);
    }
    setSelectedIds(newSet);
  };

  const handleSelectAll = () => {
    const allIds = issueDetails.filter(d => !d.error).map(d => d.key);
    setSelectedIds(new Set(allIds));
  };

  const handleDeselectAll = () => {
    setSelectedIds(new Set());
  };

  const handleAutoGenerate = async () => {
    if (selectedIds.size === 0) return;
    setError(null);
    setGenerating(true);
    setResults([]);
    try {
      const projectKey = issueDetails.find(d => !d.error)?.projectKey || '';
      const newResults = [];
      
      for (const id of selectedIds) {
        try {
          const res = await fetch('/api/auto-generate-test-plan', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ issueKey: id, projectKey })
          });
          const data = await res.json();
          if (res.ok) {
            newResults.push({ success: true, ...data });
          } else {
            newResults.push({ success: false, issueKey: id, error: data.error });
          }
        } catch (e) {
          newResults.push({ success: false, issueKey: id, error: e.message });
        }
      }
      setResults(newResults);
      onAutoGenerate(newResults);
    } catch (e) {
      setError(e.message);
    } finally {
      setGenerating(false);
    }
  };

  return (
    <div className="card">
      <div className="card-title">Auto-Generate from Jira IDs</div>
      <div className="card-subtitle">
        Paste a markdown file containing Jira IDs. The app will extract IDs, fetch details, and create test plans automatically.
      </div>

      {error && (
        <div className="toast toast-error" style={{ marginBottom: 12 }}>
          <span>✕</span>
          <span>{error}</span>
        </div>
      )}

      <div className="form-group">
        <label>Paste Markdown Content</label>
        <textarea
          value={markdownContent}
          onChange={(e) => setMarkdownContent(e.target.value)}
          placeholder={`## Sprint 23 Tickets
- DA-123: Login feature
- DA-124: Password reset
- DA-125: 2FA implementation

Or any format with Jira IDs like DA-123, PROJ-456, etc.`}
          style={{ minHeight: 120 }}
          disabled={disabled || loading}
        />
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginTop: 8 }}>
          <span style={{ fontSize: 12, color: 'var(--text-muted)' }}>
            {markdownContent.length} chars
          </span>
          <button
            className="btn btn-primary"
            onClick={handleParse}
            disabled={disabled || loading || !markdownContent.trim()}
          >
            {loading && <span className="spinner" style={{ marginRight: 8 }} />}
            {loading ? 'Parsing...' : 'Parse Jira IDs'}
          </button>
        </div>
      </div>

      {parsedIds.length > 0 && (
        <div style={{ marginTop: 16 }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 12 }}>
            <div style={{ fontWeight: 600, fontSize: 14 }}>
              Found {parsedIds.length} Jira ID(s)
            </div>
            <button
              className="btn btn-secondary btn-sm"
              onClick={handleFetchDetails}
              disabled={disabled || loadingDetails}
            >
              {loadingDetails && <span className="spinner" style={{ marginRight: 8 }} />}
              {loadingDetails ? 'Fetching...' : 'Fetch Issue Details'}
            </button>
          </div>

          <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap', marginBottom: 12 }}>
            {parsedIds.map(id => (
              <span
                key={id}
                style={{
                  padding: '4px 10px',
                  borderRadius: 'var(--radius-sm)',
                  background: 'var(--bg-input)',
                  border: '1px solid var(--border)',
                  fontSize: 12,
                  fontFamily: 'monospace',
                  color: 'var(--text-muted)'
                }}
              >
                {id}
              </span>
            ))}
          </div>
        </div>
      )}

      {issueDetails.length > 0 && (
        <div style={{ marginTop: 16 }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 12 }}>
            <div style={{ fontWeight: 600, fontSize: 14 }}>
              Issue Details ({issueDetails.length} found)
            </div>
            <div style={{ display: 'flex', gap: 8 }}>
              <button className="btn btn-secondary btn-sm" onClick={handleSelectAll}>
                Select All
              </button>
              <button className="btn btn-secondary btn-sm" onClick={handleDeselectAll}>
                Deselect All
              </button>
            </div>
          </div>

          <div style={{ maxHeight: 400, overflow: 'auto', border: '1px solid var(--border)', borderRadius: 'var(--radius-sm)' }}>
            {issueDetails.map((issue) => (
              <div
                key={issue.key}
                style={{
                  padding: '12px 16px',
                  borderBottom: '1px solid var(--border)',
                  display: 'flex',
                  alignItems: 'center',
                  gap: 12,
                  opacity: issue.error ? 0.5 : 1,
                  background: selectedIds.has(issue.key) ? 'rgba(99, 102, 241, 0.08)' : 'transparent'
                }}
              >
                <input
                  type="checkbox"
                  checked={selectedIds.has(issue.key)}
                  onChange={() => handleToggleSelect(issue.key)}
                  disabled={!!issue.error || disabled}
                  style={{ cursor: 'pointer' }}
                />
                <div style={{ flex: 1 }}>
                  <div style={{ fontWeight: 600, fontSize: 13 }}>
                    {issue.key} — {issue.summary}
                  </div>
                  <div style={{ fontSize: 12, color: 'var(--text-muted)', marginTop: 2 }}>
                    {issue.error ? (
                      <span style={{ color: 'var(--error)' }}>Error: {issue.error}</span>
                    ) : (
                      <>
                        {issue.status && <>Status: {issue.status}</>}
                        {issue.priority && <> • Priority: {issue.priority}</>}
                        {issue.assignee && <> • Assignee: {issue.assignee}</>}
                      </>
                    )}
                  </div>
                </div>
              </div>
            ))}
          </div>

          <div style={{ display: 'flex', justifyContent: 'flex-end', marginTop: 16 }}>
            <button
              className="btn btn-primary"
              onClick={handleAutoGenerate}
              disabled={disabled || generating || selectedIds.size === 0}
            >
              {generating && <span className="spinner" style={{ marginRight: 8 }} />}
              {generating ? 'Generating...' : `Auto-Generate ${selectedIds.size} Test Plan(s)`}
            </button>
          </div>
        </div>
      )}

      {results.length > 0 && (
        <div style={{ marginTop: 16 }}>
          <div style={{ fontWeight: 600, fontSize: 14, marginBottom: 12 }}>
            Results
          </div>
          <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
            {results.map((result, i) => (
              <div
                key={i}
                style={{
                  padding: '12px 16px',
                  borderRadius: 'var(--radius-sm)',
                  background: result.success ? 'rgba(34, 197, 94, 0.08)' : 'rgba(239, 68, 68, 0.08)',
                  border: `1px solid ${result.success ? 'rgba(34, 197, 94, 0.3)' : 'rgba(239, 68, 68, 0.3)'}`,
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'space-between'
                }}
              >
                <div>
                  <div style={{ fontWeight: 600, fontSize: 13 }}>
                    {result.success ? '✓' : '✕'} {result.issueKey || result.testPlanKey || 'Unknown'}
                  </div>
                  <div style={{ fontSize: 12, marginTop: 2 }}>
                    {result.success ? (
                      <>
                        Created {result.testPlanKey} with {result.testCaseCount} test case(s)
                      </>
                    ) : (
                      <span style={{ color: 'var(--error)' }}>{result.error}</span>
                    )}
                  </div>
                </div>
                {result.success && result.testPlanUrl && (
                  <a href={result.testPlanUrl} target="_blank" rel="noopener noreferrer" style={{ fontSize: 12 }}>
                    Open →
                  </a>
                )}
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}
