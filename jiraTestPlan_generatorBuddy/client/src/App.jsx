import React, { useEffect, useState } from 'react';

const API_BASE = '/api';

export default function App() {
  const [view, setView] = useState('generate');
  const [step, setStep] = useState(1);
  const [source, setSource] = useState('jira-ids'); // 'jira-ids' | 'ai' | 'manual'
  
  // Shared state - no redundancy
  const [project, setProject] = useState('');
  const [projects, setProjects] = useState([]);
  const [planName, setPlanName] = useState('');
  const [assignee, setAssignee] = useState('');
  const [description, setDescription] = useState('');
  const [labels, setLabels] = useState('');
  const [testCases, setTestCases] = useState([]);
  
  // Jira IDs flow
  const [markdownContent, setMarkdownContent] = useState('');
  const [jiraIds, setJiraIds] = useState([]);
  const [issueDetails, setIssueDetails] = useState([]);
  const [selectedIssues, setSelectedIssues] = useState([]);
  
  // AI flow
  const [featureDescription, setFeatureDescription] = useState('');
  
  // UI state
  const [loading, setLoading] = useState(false);
  const [status, setStatus] = useState(null);
  const [settings, setSettings] = useState(() => {
    const saved = localStorage.getItem('jtp-settings');
    return saved ? JSON.parse(saved) : {
      jiraBaseUrl: '',
      jiraEmail: '',
      jiraApiToken: '',
      groqApiKey: ''
    };
  });

  useEffect(() => {
    if (view === 'generate') {
      fetchProjects();
    }
  }, [view]);

  const getCredentials = () => ({
    jiraBaseUrl: settings.jiraBaseUrl || undefined,
    jiraEmail: settings.jiraEmail || undefined,
    jiraApiToken: settings.jiraApiToken || undefined,
    groqApiKey: settings.groqApiKey || undefined
  });

  const fetchProjects = async () => {
    try {
      const res = await fetch(`${API_BASE}/projects`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ credentials: getCredentials() })
      });
      const data = await res.json();
      if (Array.isArray(data)) setProjects(data);
    } catch (e) {
      console.error('Failed to load projects:', e);
    }
  };

  const saveSettings = () => {
    localStorage.setItem('jtp-settings', JSON.stringify(settings));
    setStatus({ type: 'success', message: 'Settings saved!' });
  };

  // Step 1: Source Selection
  const handleSourceSelect = (src) => {
    setSource(src);
    setStep(2);
    setStatus(null);
    // Reset all data
    setJiraIds([]);
    setIssueDetails([]);
    setSelectedIssues([]);
    setTestCases([]);
    setPlanName('');
    setDescription('');
    setMarkdownContent('');
    setFeatureDescription('');
  };

  // Step 2A: Parse Jira IDs
  const handleParseJiraIds = async () => {
    if (!markdownContent.trim()) return;
    setLoading(true);
    try {
      const res = await fetch(`${API_BASE}/parse-jira-ids`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ markdownContent })
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error);
      setJiraIds(data.jiraIds);
      setStatus({ type: 'success', message: `Found ${data.count} Jira ID(s)` });
    } catch (e) {
      setStatus({ type: 'error', message: e.message });
    } finally {
      setLoading(false);
    }
  };

  // Step 2B: Fetch Issue Details
  const handleFetchDetails = async () => {
    if (jiraIds.length === 0) return;
    setLoading(true);
    const details = [];
    for (const id of jiraIds) {
      try {
        const res = await fetch(`${API_BASE}/jira-issue-details`, {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ issueKey: id, credentials: getCredentials() })
        });
        const data = await res.json();
        if (res.ok) details.push(data.issue);
        else details.push({ key: id, summary: 'Error', error: data.error });
      } catch (e) {
        details.push({ key: id, summary: 'Error', error: e.message });
      }
    }
    setIssueDetails(details);
    setSelectedIssues(details.filter(d => !d.error));
    setLoading(false);
  };

  // Step 2C: AI Generate
  const handleAiGenerate = async () => {
    if (!featureDescription.trim()) return;
    setLoading(true);
    try {
      const res = await fetch(`${API_BASE}/ai/generate-test-cases`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ featureDescription, count: 5 })
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error);
      setTestCases(data.testCases);
      setPlanName(`Test Plan: ${featureDescription.substring(0, 50)}`);
      setStatus({ type: 'success', message: `Generated ${data.count} test cases` });
    } catch (e) {
      setStatus({ type: 'error', message: e.message });
    } finally {
      setLoading(false);
    }
  };

  // Step 3: Auto-generate from selected issues
  const handleAutoGenerateFromIssues = async () => {
    if (selectedIssues.length === 0) return;
    setLoading(true);
    setStatus(null);
    
    const firstIssue = selectedIssues[0];
    setProject(firstIssue.projectKey);
    setPlanName(`Test Plan: ${firstIssue.summary}`);
    setDescription(`Auto-generated test plan based on ${selectedIssues.length} Jira issue(s).`);
    setAssignee(firstIssue.assigneeEmail || '');
    
    const allTestCases = [];
    for (const issue of selectedIssues) {
      try {
        const res = await fetch(`${API_BASE}/ai/generate-test-cases`, {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ 
            featureDescription: `${issue.summary}. ${issue.description}`, 
            count: 3 
          })
        });
        const data = await res.json();
        if (res.ok) {
          allTestCases.push(...data.testCases.map(tc => ({
            ...tc,
            sourceIssue: issue.key
          })));
        }
      } catch (e) {
        console.error(`Failed to generate for ${issue.key}:`, e);
      }
    }
    
    setTestCases(allTestCases);
    setStep(4);
    setLoading(false);
    setStatus({ type: 'success', message: `Generated ${allTestCases.length} test cases from ${selectedIssues.length} issue(s)` });
  };

  // Step 4: Manual add test case
  const handleAddTestCase = () => {
    setTestCases([...testCases, { summary: '', priority: 'Medium', description: '', steps: [], expectedResult: '' }]);
  };

  const handleRemoveTestCase = (index) => {
    setTestCases(testCases.filter((_, i) => i !== index));
  };

  const handleUpdateTestCase = (index, field, value) => {
    const newCases = [...testCases];
    newCases[index] = { ...newCases[index], [field]: value };
    setTestCases(newCases);
  };

  const handleAddStep = (caseIndex) => {
    const newCases = [...testCases];
    newCases[caseIndex].steps = [...(newCases[caseIndex].steps || []), ''];
    setTestCases(newCases);
  };

  const handleUpdateStep = (caseIndex, stepIndex, value) => {
    const newCases = [...testCases];
    newCases[caseIndex].steps[stepIndex] = value;
    setTestCases(newCases);
  };

  const handleRemoveStep = (caseIndex, stepIndex) => {
    const newCases = [...testCases];
    newCases[caseIndex].steps = newCases[caseIndex].steps.filter((_, i) => i !== stepIndex);
    setTestCases(newCases);
  };

  // Step 5: Create
  const handleCreate = async () => {
    if (!project) {
      setStatus({ type: 'error', message: 'Please select a project' });
      return;
    }
    if (!planName.trim()) {
      setStatus({ type: 'error', message: 'Please enter a test plan name' });
      return;
    }
    if (testCases.length === 0) {
      setStatus({ type: 'error', message: 'Please add at least one test case' });
      return;
    }

    setLoading(true);
    try {
      const res = await fetch(`${API_BASE}/test-plan`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          projectKey: project,
          testPlanName: planName.trim(),
          description: description.trim(),
          assignee: assignee.trim(),
          labels: labels.split(',').map(l => l.trim()).filter(Boolean),
          testCases: testCases.map(tc => ({
            summary: tc.summary.trim(),
            description: tc.description?.trim(),
            priority: tc.priority || 'Medium',
            steps: (tc.steps || []).map(s => s.trim()).filter(Boolean),
            expectedResult: tc.expectedResult?.trim()
          })),
          credentials: getCredentials()
        })
      });

      const data = await res.json();
      if (!res.ok) throw new Error(data.error || 'Failed to create');

      setStatus({
        type: 'success',
        message: `Created ${data.testPlanKey} with ${data.testCaseCount} test case(s)`,
        url: data.testPlanUrl
      });
    } catch (e) {
      setStatus({ type: 'error', message: e.message });
    } finally {
      setLoading(false);
    }
  };

  const resetAll = () => {
    setStep(1);
    setSource('jira-ids');
    setProject('');
    setPlanName('');
    setAssignee('');
    setDescription('');
    setLabels('');
    setTestCases([]);
    setJiraIds([]);
    setIssueDetails([]);
    setSelectedIssues([]);
    setMarkdownContent('');
    setFeatureDescription('');
    setStatus(null);
  };

  return (
    <div className="container">
      {/* Header */}
      <div className="header">
        <div className="header-left">
          <div className="logo-icon">🚀</div>
          <div>
            <div className="header-title">Jira → Test Plan Generator</div>
            <div className="header-subtitle">B.L.A.S.T. • GROQ • Connected Flow</div>
          </div>
        </div>
        <div className="header-actions">
          <button className={`btn ${view === 'generate' ? 'btn-active' : 'btn-secondary'}`} onClick={() => setView('generate')}>Generate</button>
          <button className={`btn ${view === 'settings' ? 'btn-active' : 'btn-secondary'}`} onClick={() => setView('settings')}>Settings</button>
        </div>
      </div>

      {/* Status Banner */}
      {status && (
        <div className={`toast ${status.type === 'success' ? 'toast-success' : 'toast-error'}`}>
          <span>{status.type === 'success' ? '✓' : '✕'}</span>
          <div>
            <div style={{ fontWeight: 600 }}>{status.type === 'success' ? 'Success' : 'Error'}</div>
            <div>{status.message}</div>
            {status.url && (
              <div style={{ marginTop: 6 }}>
                <a href={status.url} target="_blank" rel="noopener noreferrer">Open in Jira →</a>
              </div>
            )}
          </div>
        </div>
      )}

      {/* Settings View */}
      {view === 'settings' && (
        <div className="settings-card">
          <div className="card-title">Settings</div>
          <div className="card-subtitle">Stored locally in your browser. Blank fields fall back to the server .env.</div>
          <div className="form-group">
            <label>Jira Base URL</label>
            <input type="text" value={settings.jiraBaseUrl} onChange={(e) => setSettings({...settings, jiraBaseUrl: e.target.value})} placeholder="https://your-domain.atlassian.net" />
          </div>
          <div className="form-group">
            <label>Jira Email</label>
            <input type="email" value={settings.jiraEmail} onChange={(e) => setSettings({...settings, jiraEmail: e.target.value})} placeholder="you@example.com" />
          </div>
          <div className="form-group">
            <label>Jira API Token</label>
            <input type="password" value={settings.jiraApiToken} onChange={(e) => setSettings({...settings, jiraApiToken: e.target.value})} placeholder="ATATT..." />
          </div>
          <div className="form-group">
            <label>GROQ API Key</label>
            <input type="password" value={settings.groqApiKey} onChange={(e) => setSettings({...settings, groqApiKey: e.target.value})} placeholder="gsk_..." />
          </div>
          <button className="btn btn-primary" onClick={saveSettings}>Save settings</button>
        </div>
      )}

      {/* Generate View - Connected Flow */}
      {view === 'generate' && (
        <div className="card" style={{ padding: '32px' }}>
          {/* Step 1: Choose Source */}
          {step === 1 && (
            <>
              <div style={{ textAlign: 'center', marginBottom: '32px' }}>
                <div className="card-title" style={{ fontSize: '24px', marginBottom: '8px' }}>How do you want to create your test plan?</div>
                <div className="card-subtitle" style={{ fontSize: '14px' }}>Choose one method. Everything will be connected automatically.</div>
              </div>
              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr 1fr', gap: '16px', marginBottom: '24px' }}>
                <button className="btn btn-secondary" style={{ padding: '24px', flexDirection: 'column', gap: '12px', border: source === 'jira-ids' ? '2px solid var(--primary)' : '1px solid var(--border)' }} onClick={() => handleSourceSelect('jira-ids')}>
                  <span style={{ fontSize: '32px' }}>📋</span>
                  <span style={{ fontWeight: 600, fontSize: '16px' }}>From Jira IDs</span>
                  <span style={{ fontSize: '12px', color: 'var(--text-muted)' }}>Paste ticket IDs and auto-generate</span>
                </button>
                <button className="btn btn-secondary" style={{ padding: '24px', flexDirection: 'column', gap: '12px', border: source === 'ai' ? '2px solid var(--primary)' : '1px solid var(--border)' }} onClick={() => handleSourceSelect('ai')}>
                  <span style={{ fontSize: '32px' }}>✨</span>
                  <span style={{ fontWeight: 600, fontSize: '16px' }}>AI Generate</span>
                  <span style={{ fontSize: '12px', color: 'var(--text-muted)' }}>Describe a feature and AI writes tests</span>
                </button>
                <button className="btn btn-secondary" style={{ padding: '24px', flexDirection: 'column', gap: '12px', border: source === 'manual' ? '2px solid var(--primary)' : '1px solid var(--border)' }} onClick={() => handleSourceSelect('manual')}>
                  <span style={{ fontSize: '32px' }}>✏️</span>
                  <span style={{ fontWeight: 600, fontSize: '16px' }}>Manual</span>
                  <span style={{ fontSize: '12px', color: 'var(--text-muted)' }}>Write your own test cases</span>
                </button>
              </div>
              <div style={{ textAlign: 'center' }}>
                <button className="btn btn-primary" onClick={() => setStep(2)} disabled={!source}>Next →</button>
              </div>
            </>
          )}

          {/* Step 2: Content Input */}
          {step === 2 && source === 'jira-ids' && (
            <>
              <div style={{ marginBottom: '24px' }}>
                <span style={{ fontSize: '12px', color: 'var(--primary)', fontWeight: 600, textTransform: 'uppercase', letterSpacing: '1px' }}>Step 2 of 4</span>
                <div className="card-title" style={{ marginTop: '8px' }}>Paste Your Jira IDs</div>
                <div className="card-subtitle">Paste any text containing Jira IDs. We'll find them automatically.</div>
              </div>
              <div className="form-group">
                <textarea
                  value={markdownContent}
                  onChange={(e) => setMarkdownContent(e.target.value)}
                  placeholder="## Sprint Tickets\n- LINEAR-1: AI triage\n- LINEAR-2: Code review\n- DA-28: UI redesign"
                  style={{ minHeight: 150 }}
                />
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginTop: '8px' }}>
                  <span style={{ fontSize: '12px', color: 'var(--text-muted)' }}>{markdownContent.length} chars</span>
                  <div style={{ display: 'flex', gap: '8px' }}>
                    <button className="btn btn-secondary" onClick={() => setStep(1)}>← Back</button>
                    <button className="btn btn-primary" onClick={handleParseJiraIds} disabled={loading || !markdownContent.trim()}>
                      {loading ? 'Parsing...' : 'Parse Jira IDs'}
                    </button>
                  </div>
                </div>
              </div>
              {jiraIds.length > 0 && (
                <div style={{ marginTop: '16px' }}>
                  <div style={{ marginBottom: '12px' }}>
                    <span style={{ fontWeight: 600, fontSize: '14px' }}>Found {jiraIds.length} ID(s): </span>
                    {jiraIds.map(id => (
                      <span key={id} style={{ padding: '4px 10px', borderRadius: '6px', background: 'var(--bg-input)', border: '1px solid var(--border)', fontSize: '12px', fontFamily: 'monospace', marginRight: '8px' }}>{id}</span>
                    ))}
                  </div>
                  <button className="btn btn-primary" onClick={() => { handleFetchDetails(); setStep(3); }}>
                    Fetch Details & Continue →
                  </button>
                </div>
              )}
            </>
          )}

          {step === 2 && source === 'ai' && (
            <>
              <div style={{ marginBottom: '24px' }}>
                <span style={{ fontSize: '12px', color: 'var(--primary)', fontWeight: 600, textTransform: 'uppercase', letterSpacing: '1px' }}>Step 2 of 4</span>
                <div className="card-title" style={{ marginTop: '8px' }}>Describe the Feature</div>
                <div className="card-subtitle">The AI will write test cases based on your description.</div>
              </div>
              <div className="form-group">
                <textarea
                  value={featureDescription}
                  onChange={(e) => setFeatureDescription(e.target.value)}
                  placeholder="User login with email, password, and two-factor authentication"
                  style={{ minHeight: 120 }}
                />
                <div style={{ display: 'flex', justifyContent: 'space-between', marginTop: '8px' }}>
                  <button className="btn btn-secondary" onClick={() => setStep(1)}>← Back</button>
                  <button className="btn btn-primary" onClick={handleAiGenerate} disabled={loading || !featureDescription.trim()}>
                    {loading ? 'Generating...' : 'Generate Test Cases'}
                  </button>
                </div>
              </div>
              {testCases.length > 0 && (
                <div style={{ marginTop: '16px', textAlign: 'right' }}>
                  <button className="btn btn-primary" onClick={() => setStep(4)}>
                    Review {testCases.length} Test Cases →
                  </button>
                </div>
              )}
            </>
          )}

          {step === 2 && source === 'manual' && (
            <>
              <div style={{ marginBottom: '24px' }}>
                <span style={{ fontSize: '12px', color: 'var(--primary)', fontWeight: 600, textTransform: 'uppercase', letterSpacing: '1px' }}>Step 2 of 4</span>
                <div className="card-title" style={{ marginTop: '8px' }}>Start from Scratch</div>
                <div className="card-subtitle">Build your test plan manually. Add test cases one by one.</div>
              </div>
              <div style={{ textAlign: 'center' }}>
                <button className="btn btn-secondary" onClick={() => setStep(1)} style={{ marginRight: '8px' }}>← Back</button>
                <button className="btn btn-primary" onClick={() => setStep(4)}>
                  Start Building →
                </button>
              </div>
            </>
          )}

          {/* Step 3: Review Jira Issues (for jira-ids source) */}
          {step === 3 && source === 'jira-ids' && (
            <>
              <div style={{ marginBottom: '24px' }}>
                <span style={{ fontSize: '12px', color: 'var(--primary)', fontWeight: 600, textTransform: 'uppercase', letterSpacing: '1px' }}>Step 3 of 4</span>
                <div className="card-title" style={{ marginTop: '8px' }}>Review Issues</div>
                <div className="card-subtitle">Select which issues to generate test plans for.</div>
              </div>
              <div style={{ maxHeight: '400px', overflow: 'auto', border: '1px solid var(--border)', borderRadius: 'var(--radius-sm)', marginBottom: '16px' }}>
                {issueDetails.map((issue) => (
                  <div key={issue.key} style={{ padding: '12px 16px', borderBottom: '1px solid var(--border)', display: 'flex', alignItems: 'center', gap: '12px', opacity: issue.error ? 0.5 : 1 }}>
                    <input
                      type="checkbox"
                      checked={selectedIssues.some(si => si.key === issue.key)}
                      onChange={() => {
                        if (selectedIssues.some(si => si.key === issue.key)) {
                          setSelectedIssues(selectedIssues.filter(si => si.key !== issue.key));
                        } else {
                          setSelectedIssues([...selectedIssues, issue]);
                        }
                      }}
                      disabled={!!issue.error}
                    />
                    <div style={{ flex: 1 }}>
                      <div style={{ fontWeight: 600, fontSize: '13px' }}>{issue.key} — {issue.summary}</div>
                      <div style={{ fontSize: '12px', color: 'var(--text-muted)' }}>
                        {issue.error ? (
                          <span style={{ color: 'var(--error)' }}>Error: {issue.error}</span>
                        ) : (
                          <>{issue.status} • Priority: {issue.priority} • Project: {issue.projectKey}</>
                        )}
                      </div>
                    </div>
                  </div>
                ))}
              </div>
              <div style={{ display: 'flex', justifyContent: 'space-between' }}>
                <button className="btn btn-secondary" onClick={() => setStep(2)}>← Back</button>
                <button className="btn btn-primary" onClick={() => { handleAutoGenerateFromIssues(); }} disabled={loading || selectedIssues.length === 0}>
                  {loading ? 'Generating...' : `Generate from ${selectedIssues.length} Issue(s) →`}
                </button>
              </div>
            </>
          )}

          {/* Step 4: Final Review & Create */}
          {step === 4 && (
            <>
              <div style={{ marginBottom: '24px' }}>
                <span style={{ fontSize: '12px', color: 'var(--primary)', fontWeight: 600, textTransform: 'uppercase', letterSpacing: '1px' }}>Step 4 of 4</span>
                <div className="card-title" style={{ marginTop: '8px' }}>Review & Create</div>
                <div className="card-subtitle">Everything is connected. Review and click Create.</div>
              </div>

              {/* Project */}
              <div className="form-group">
                <label>Jira Project *</label>
                <select value={project} onChange={(e) => setProject(e.target.value)}>
                  <option value="">Select a project...</option>
                  {projects.map(p => <option key={p.key} value={p.key}>{p.key} — {p.name}</option>)}
                </select>
              </div>

              {/* Test Plan Name */}
              <div className="form-group">
                <label>Test Plan Name *</label>
                <input type="text" value={planName} onChange={(e) => setPlanName(e.target.value)} placeholder="e.g., Sprint 26 Login Test Plan" />
              </div>

              {/* Description */}
              <div className="form-group">
                <label>Description</label>
                <textarea value={description} onChange={(e) => setDescription(e.target.value)} placeholder="What this test plan covers..." style={{ minHeight: 80 }} />
              </div>

              {/* Assignee & Labels */}
              <div className="grid-2">
                <div className="form-group">
                  <label>Assignee (Email)</label>
                  <input type="email" value={assignee} onChange={(e) => setAssignee(e.target.value)} placeholder="user@example.com" />
                </div>
                <div className="form-group">
                  <label>Labels (comma-separated)</label>
                  <input type="text" value={labels} onChange={(e) => setLabels(e.target.value)} placeholder="regression, sprint-26" />
                </div>
              </div>

              {/* Test Cases */}
              <div style={{ marginTop: '24px', marginBottom: '16px' }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '16px' }}>
                  <div className="card-title" style={{ marginBottom: 0 }}>Test Cases ({testCases.length})</div>
                  <button className="btn btn-primary btn-sm" onClick={handleAddTestCase}>+ Add Test Case</button>
                </div>

                {testCases.length === 0 ? (
                  <div className="empty-state">
                    <p>No test cases yet. Click "+ Add Test Case" to start.</p>
                  </div>
                ) : (
                  <div style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
                    {testCases.map((tc, i) => (
                      <div key={i} className="test-case-row">
                        <div className="row-header">
                          <span>Test Case #{i + 1}</span>
                          <button className="btn btn-danger btn-sm" onClick={() => handleRemoveTestCase(i)}>Remove</button>
                        </div>
                        <div className="grid-2">
                          <div className="form-group">
                            <label>Summary *</label>
                            <input type="text" value={tc.summary} onChange={(e) => handleUpdateTestCase(i, 'summary', e.target.value)} placeholder="e.g., Verify login with valid credentials" />
                          </div>
                          <div className="form-group">
                            <label>Priority</label>
                            <select value={tc.priority || 'Medium'} onChange={(e) => handleUpdateTestCase(i, 'priority', e.target.value)}>
                              <option value="Low">Low</option>
                              <option value="Medium">Medium</option>
                              <option value="High">High</option>
                              <option value="Critical">Critical</option>
                            </select>
                          </div>
                        </div>
                        <div className="form-group">
                          <label>Description</label>
                          <input type="text" value={tc.description || ''} onChange={(e) => handleUpdateTestCase(i, 'description', e.target.value)} placeholder="Short context for this test case" />
                        </div>
                        <div className="form-group">
                          <label>Test Steps</label>
                          <div style={{ display: 'flex', flexDirection: 'column', gap: '8px' }}>
                            {(tc.steps || []).map((step, si) => (
                              <div key={si} className="step-item">
                                <span style={{ fontSize: '12px', color: 'var(--text-dim)', minWidth: '24px' }}>{si + 1}.</span>
                                <input type="text" value={step} onChange={(e) => handleUpdateStep(i, si, e.target.value)} placeholder={`Step ${si + 1}`} />
                                <button className="btn btn-danger btn-sm" onClick={() => handleRemoveStep(i, si)}>✕</button>
                              </div>
                            ))}
                            <button className="btn btn-secondary btn-sm" onClick={() => handleAddStep(i)} style={{ width: 'fit-content' }}>+ Add Step</button>
                          </div>
                        </div>
                        <div className="form-group">
                          <label>Expected Result</label>
                          <input type="text" value={tc.expectedResult || ''} onChange={(e) => handleUpdateTestCase(i, 'expectedResult', e.target.value)} placeholder="e.g., User is redirected to dashboard" />
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </div>

              {/* Actions */}
              <div style={{ display: 'flex', justifyContent: 'space-between', marginTop: '24px', paddingTop: '24px', borderTop: '1px solid var(--border)' }}>
                <button className="btn btn-secondary" onClick={() => source === 'jira-ids' ? setStep(3) : setStep(2)}>← Back</button>
                <div style={{ display: 'flex', gap: '8px' }}>
                  <button className="btn btn-secondary" onClick={resetAll}>Reset All</button>
                  <button className="btn btn-primary" onClick={handleCreate} disabled={loading}>
                    {loading && <span className="spinner" style={{ marginRight: '8px' }} />}
                    {loading ? 'Creating...' : 'Create Test Plan in Jira'}
                  </button>
                </div>
              </div>
            </>
          )}
        </div>
      )}

      <div className="footer">
        Lightweight React • Express proxy • credentials stay local
      </div>
    </div>
  );
}
