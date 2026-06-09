import React, { useEffect, useState } from 'react';
import ProjectSelector from './components/ProjectSelector';
import TestPlanForm from './components/TestPlanForm';
import TestCaseList from './components/TestCaseList';
import StatusBanner from './components/StatusBanner';
import AiGenerator from './components/AiGenerator';
import JiraIdUploader from './components/JiraIdUploader';

const API_BASE = '/api';

export default function App() {
  const [view, setView] = useState('settings'); // 'settings' | 'generate'
  const [projects, setProjects] = useState([]);
  const [selectedProject, setSelectedProject] = useState('');
  const [plan, setPlan] = useState({ name: '', description: '', assignee: '', labels: '' });
  const [testCases, setTestCases] = useState([]);
  const [loading, setLoading] = useState(false);
  const [fetchingProjects, setFetchingProjects] = useState(true);
  const [status, setStatus] = useState(null);
  const [errors, setErrors] = useState({});
  const [user, setUser] = useState(null);
  const [envStatus, setEnvStatus] = useState(null);

  // Settings stored in localStorage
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
    fetchEnvStatus();
  }, []);

  useEffect(() => {
    if (view === 'generate') {
      fetchProjects();
      fetchHealth();
    }
  }, [view]);

  const fetchEnvStatus = async () => {
    try {
      const res = await fetch(`${API_BASE}/env-status`);
      const data = await res.json();
      setEnvStatus(data);
    } catch (e) {
      console.error('Env status failed:', e);
    }
  };

  const fetchHealth = async () => {
    try {
      const credentials = getCredentials();
      const res = await fetch(`${API_BASE}/health`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ credentials })
      });
      const data = await res.json();
      if (data.status === 'ok') setUser(data.user);
    } catch (e) {
      console.error('Health check failed:', e);
    }
  };

  const fetchProjects = async () => {
    setFetchingProjects(true);
    try {
      const credentials = getCredentials();
      const res = await fetch(`${API_BASE}/projects`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ credentials })
      });
      const data = await res.json();
      if (Array.isArray(data)) setProjects(data);
    } catch (e) {
      setStatus({ type: 'error', message: 'Failed to load Jira projects. Is the server running?' });
    } finally {
      setFetchingProjects(false);
    }
  };

  const getCredentials = () => {
    return {
      jiraBaseUrl: settings.jiraBaseUrl || undefined,
      jiraEmail: settings.jiraEmail || undefined,
      jiraApiToken: settings.jiraApiToken || undefined,
      groqApiKey: settings.groqApiKey || undefined
    };
  };

  const saveSettings = () => {
    localStorage.setItem('jtp-settings', JSON.stringify(settings));
    setStatus({ type: 'success', message: 'Settings saved to browser localStorage.' });
    fetchEnvStatus();
  };

  const validate = () => {
    const errs = {};
    if (!selectedProject) errs.project = 'Please select a Jira project';
    if (!plan.name || plan.name.trim().length === 0) errs.name = 'Test plan name is required';
    if (testCases.length === 0) errs.testCases = 'Add at least one test case';
    const emptySummary = testCases.findIndex(tc => !tc.summary || tc.summary.trim().length === 0);
    if (emptySummary !== -1) errs.testCases = `Test case #${emptySummary + 1} is missing a summary`;
    setErrors(errs);
    return Object.keys(errs).length === 0;
  };

  const handleSubmit = async () => {
    setStatus(null);
    if (!validate()) return;

    setLoading(true);
    try {
      const payload = {
        projectKey: selectedProject,
        testPlanName: plan.name.trim(),
        description: plan.description.trim(),
        assignee: plan.assignee.trim(),
        labels: plan.labels.split(',').map(l => l.trim()).filter(Boolean),
        testCases: testCases.map(tc => ({
          summary: tc.summary.trim(),
          description: tc.description?.trim(),
          priority: tc.priority || 'Medium',
          steps: (tc.steps || []).map(s => s.trim()).filter(Boolean),
          expectedResult: tc.expectedResult?.trim()
        })),
        credentials: getCredentials()
      };

      const res = await fetch(`${API_BASE}/test-plan`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload)
      });

      const data = await res.json();
      if (!res.ok) {
        throw new Error(data.error || 'Failed to create test plan');
      }

      setStatus({
        type: 'success',
        message: `Created ${data.testPlanKey} with ${data.testCaseCount} test case(s).`,
        url: data.testPlanUrl
      });

      setPlan({ name: '', description: '', assignee: '', labels: '' });
      setTestCases([]);
      setSelectedProject('');
    } catch (e) {
      setStatus({ type: 'error', message: e.message });
    } finally {
      setLoading(false);
    }
  };

  const addTestCase = () => {
    setTestCases([...testCases, { summary: '', priority: 'Medium', description: '', steps: [], expectedResult: '' }]);
  };

  const removeTestCase = (index) => {
    setTestCases(testCases.filter((_, i) => i !== index));
  };

  const handleAiTestCases = (generatedCases) => {
    setTestCases([...testCases, ...generatedCases]);
    setStatus({ type: 'success', message: `Added ${generatedCases.length} AI-generated test cases.` });
  };

  const handleAiDescription = (generatedDesc) => {
    setPlan(prev => ({ ...prev, description: generatedDesc }));
    setStatus({ type: 'success', message: 'AI-generated description added to test plan.' });
  };

  return (
    <div className="container">
      {/* Header */}
      <div className="header">
        <div className="header-left">
          <div className="logo-icon">🚀</div>
          <div>
            <div className="header-title">Jira → Test Plan Generator</div>
            <div className="header-subtitle">B.L.A.S.T. • GROQ • llama-3.3-70b</div>
          </div>
        </div>
        <div className="header-actions">
          <button
            className={`btn ${view === 'generate' ? 'btn-active' : 'btn-secondary'}`}
            onClick={() => setView('generate')}
          >
            Generate
          </button>
          <button
            className={`btn ${view === 'settings' ? 'btn-active' : 'btn-secondary'}`}
            onClick={() => setView('settings')}
          >
            Settings
          </button>
        </div>
      </div>

      <StatusBanner
        status={status?.type}
        message={status?.message}
        url={status?.url}
      />

      {/* Settings View */}
      {view === 'settings' && (
        <div className="settings-card">
          <div className="card-title">Settings</div>
          <div className="card-subtitle">
            Stored locally in your browser. Blank fields fall back to the server <code style={{ color: 'var(--primary-light)', fontSize: 12 }}>.env</code>.
          </div>

          <div className="form-group">
            <label>Jira Base URL</label>
            <input
              type="text"
              value={settings.jiraBaseUrl}
              onChange={(e) => setSettings({ ...settings, jiraBaseUrl: e.target.value })}
              placeholder="https://your-domain.atlassian.net"
            />
          </div>

          <div className="form-group">
            <label>Jira Email</label>
            <input
              type="email"
              value={settings.jiraEmail}
              onChange={(e) => setSettings({ ...settings, jiraEmail: e.target.value })}
              placeholder="you@example.com"
            />
          </div>

          <div className="form-group">
            <label>Jira API Token</label>
            <input
              type="password"
              value={settings.jiraApiToken}
              onChange={(e) => setSettings({ ...settings, jiraApiToken: e.target.value })}
              placeholder="ATATT..."
            />
          </div>

          <div className="form-group">
            <label>GROQ API Key</label>
            <input
              type="password"
              value={settings.groqApiKey}
              onChange={(e) => setSettings({ ...settings, groqApiKey: e.target.value })}
              placeholder="gsk_..."
            />
          </div>

          <button className="btn btn-primary" onClick={saveSettings} style={{ marginBottom: 24 }}>
            Save settings
          </button>

          {/* Server .env Status */}
          <div style={{ marginTop: 8 }}>
            <div className="card-title" style={{ fontSize: 14, marginBottom: 12 }}>Server .env status</div>
            <div className="status-list">
              {envStatus ? (
                <>
                  <div className="status-item">
                    <span className="status-dot" style={{ background: envStatus.jiraUrl ? 'var(--success)' : 'var(--error)' }} />
                    <span><strong>Jira URL:</strong> {envStatus.jiraUrlValue || 'Not set'}</span>
                  </div>
                  <div className="status-item">
                    <span className="status-dot" style={{ background: envStatus.jiraEmail ? 'var(--success)' : 'var(--error)' }} />
                    <span><strong>Jira Email:</strong> {envStatus.jiraEmailValue || 'Not set'}</span>
                  </div>
                  <div className="status-item">
                    <span className="status-dot" style={{ background: envStatus.jiraToken ? 'var(--success)' : 'var(--error)' }} />
                    <span>Jira Token: {envStatus.jiraToken ? 'set ✓' : 'not set'}</span>
                  </div>
                  <div className="status-item">
                    <span className="status-dot" style={{ background: envStatus.groqKey ? 'var(--success)' : 'var(--error)' }} />
                    <span>GROQ Key: {envStatus.groqKey ? 'set ✓' : 'not set'}</span>
                  </div>
                </>
              ) : (
                <div className="status-item">Loading server status...</div>
              )}
            </div>
          </div>
        </div>
      )}

      {/* Generate View */}
      {view === 'generate' && (
        <>
          {fetchingProjects ? (
            <div className="card empty-state">
              <p>Loading projects...</p>
            </div>
          ) : (
            <>
              <JiraIdUploader
                onJiraIdsParsed={() => {}}
                onAutoGenerate={(results) => {
                  const successCount = results.filter(r => r.success).length;
                  if (successCount > 0) {
                    setStatus({
                      type: 'success',
                      message: `Auto-generated ${successCount} test plan(s) from Jira IDs.`,
                    });
                  }
                }}
                disabled={loading}
              />

              <AiGenerator
                onGenerateTestCases={handleAiTestCases}
                onGenerateDescription={handleAiDescription}
                disabled={loading}
              />

              <div className="card">
                <div className="card-title">Project</div>
                <ProjectSelector
                  projects={projects}
                  selectedProject={selectedProject}
                  onChange={(val) => { setSelectedProject(val); setErrors(prev => ({ ...prev, project: undefined })); }}
                  disabled={loading}
                />
                {errors.project && <div className="field-error">{errors.project}</div>}
              </div>

              <div className="card">
                <div className="card-title">Test Plan Details</div>
                <TestPlanForm
                  data={plan}
                  onChange={(val) => { setPlan(val); setErrors(prev => ({ ...prev, name: undefined })); }}
                  errors={errors}
                />
              </div>

              <TestCaseList
                testCases={testCases}
                onChange={setTestCases}
                onAdd={addTestCase}
                onRemove={removeTestCase}
                error={errors.testCases}
              />

              <div style={{ display: 'flex', justifyContent: 'flex-end', gap: 12, marginTop: 8 }}>
                <button
                  className="btn btn-secondary"
                  onClick={() => {
                    setPlan({ name: '', description: '', assignee: '', labels: '' });
                    setTestCases([]);
                    setSelectedProject('');
                    setStatus(null);
                    setErrors({});
                  }}
                  disabled={loading}
                >
                  Reset
                </button>
                <button
                  className="btn btn-primary"
                  onClick={handleSubmit}
                  disabled={loading}
                >
                  {loading && <span className="spinner" style={{ marginRight: 8 }} />}
                  {loading ? 'Creating...' : 'Create Test Plan in Jira'}
                </button>
              </div>
            </>
          )}
        </>
      )}

      <div className="footer">
        Lightweight React • Express proxy • credentials stay local
      </div>
    </div>
  );
}
