import { useState, useRef, useCallback } from 'react';
import './App.css';

function App() {
  const [files, setFiles] = useState([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);
  const [result, setResult] = useState(null);
  const [instruction, setInstruction] = useState(
    'Analyze these Playwright test runs and identify the most unreliable build, flaky test patterns, and root causes.'
  );
  const fileInputRef = useRef(null);

  const parseReport = (json) => {
    if (!json) return null;
    const suites = json.suites || [];
    const tests = [];
    const walk = (suite) => {
      (suite.specs || []).forEach((spec) => {
        (spec.tests || []).forEach((test) => {
          const last = test.results?.[test.results.length - 1];
          tests.push({
            title: spec.title,
            file: spec.file || suite.file,
            status: last?.status || 'unknown',
            duration: last?.duration || 0,
            retries: test.results?.length - 1,
            error: last?.error?.message || last?.error || '',
          });
        });
      });
      (suite.suites || []).forEach(walk);
    };
    suites.forEach(walk);
    const stats = {
      total: tests.length,
      passed: tests.filter((t) => t.status === 'passed').length,
      failed: tests.filter((t) => t.status === 'failed').length,
      flaky: tests.filter((t) => t.status === 'flaky' || t.retries > 0).length,
      skipped: tests.filter((t) => t.status === 'skipped').length,
      duration: json.stats?.duration || 0,
      tests,
    };
    return stats;
  };

  const addFiles = useCallback(async (fileList) => {
    const newFiles = [];
    for (const file of fileList) {
      if (!file.name.endsWith('.json')) continue;
      try {
        const text = await file.text();
        const json = JSON.parse(text);
        const stats = parseReport(json);
        newFiles.push({ id: Math.random().toString(36).slice(2), name: file.name, stats });
      } catch (err) {
        setError((prev) => (prev ? prev + '\n' : '') + `Failed to parse ${file.name}: ${err.message}`);
      }
    }
    if (newFiles.length) {
      setFiles((prev) => [...prev, ...newFiles]);
      setError(null);
    }
  }, []);

  const handleFileSelect = (e) => {
    if (e.target.files) addFiles(e.target.files);
    e.target.value = '';
  };

  const onDrop = (e) => {
    e.preventDefault();
    if (e.dataTransfer.files) addFiles(e.dataTransfer.files);
  };

  const removeFile = (id) => setFiles((prev) => prev.filter((f) => f.id !== id));

  const handleAnalyze = async () => {
    if (files.length === 0) {
      setError('Please upload at least one Playwright results.json file.');
      return;
    }
    setLoading(true);
    setError(null);
    setResult(null);
    try {
      const res = await fetch('/api/analyze', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ instruction, files }),
      });
      if (!res.ok) {
        const data = await res.json().catch(() => ({}));
        throw new Error(data.error || `HTTP ${res.status}`);
      }
      setResult(await res.json());
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  const extractMessages = (data) => {
    if (!data) return [];
    const msgs = [];
    (data?.outputs || []).forEach((out) => {
      const r = out?.outputs?.[0]?.results;
      if (r?.message?.text) msgs.push(r.message.text);
      if (r?.message?.data?.text) msgs.push(r.message.data.text);
    });
    if (!msgs.length && data?.message?.text) msgs.push(data.message.text);
    return msgs;
  };

  const messages = extractMessages(result);

  return (
    <div className="app">
      <header className="app-header">
        <div className="logo-block">
          <div className="logo-icon">
            <svg viewBox="0 0 24 24" width="18" height="18" fill="currentColor"><polygon points="8 5,19 12,8 19"/></svg>
          </div>
          <div>
            <h1>Flaky Test Analyzer</h1>
            <p className="app-subtitle">Compare multiple Playwright runs with AI</p>
          </div>
        </div>
        <span className="badge">LANGFLOW</span>
      </header>

      <div className="upload-area" onClick={() => fileInputRef.current?.click()} onDragOver={(e) => e.preventDefault()} onDrop={onDrop}>
        <div className="json-icon">{'{ }'}</div>
        <div className="upload-title">Drop Playwright JSON results here</div>
        <div className="upload-hint">or click to browse · multiple files supported</div>
        <input ref={fileInputRef} type="file" accept="application/json" multiple onChange={handleFileSelect}/>
      </div>

      {files.length > 0 && (
        <div className="file-list">
          {files.map((f) => (
            <div className="file-row" key={f.id}>
              <div className="file-info">
                <span className="file-name">{f.name}</span>
                {f.stats && (
                  <div className="file-stats">
                    <span className="stat-total">{f.stats.total} tests</span>
                    <span className="stat-pass">{f.stats.passed} pass</span>
                    <span className="stat-fail">{f.stats.failed} fail</span>
                    <span className="stat-flaky">{f.stats.flaky} flaky</span>
                    <span className="stat-skip">{f.stats.skipped} skip</span>
                  </div>
                )}
              </div>
              <button className="remove-btn" onClick={() => removeFile(f.id)} title="Remove">×</button>
            </div>
          ))}
        </div>
      )}

      <div className="instruction-card">
        <div className="instruction-label">INSTRUCTION TO THE AGENT</div>
        <div className="instruction-row">
          <textarea rows={4} value={instruction} onChange={(e) => setInstruction(e.target.value)}/>
          <button className="run-btn" onClick={handleAnalyze} disabled={loading || files.length === 0}>
            {loading ? 'Analyzing…' : 'Run Analysis'}
            <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5"><polyline points="9 18 15 12 9 6"/></svg>
          </button>
        </div>
      </div>

      <div className="result-area">
        {!result && !error && !loading && (
          <div className="empty-state">
            <span className="dot"/>
            Upload <strong>results.json</strong> files, then run the analysis.
          </div>
        )}
        {loading && (
          <div className="empty-state">
            <span className="spinner"/>
            Analyzing {files.length} build{files.length > 1 ? 's' : ''}…
          </div>
        )}
        {error && (
          <div className="error-state">
            <strong>Error</strong>
            <pre>{error}</pre>
          </div>
        )}
        {messages.length > 0 && (
          <div className="result-state">
            <div className="result-header">AI Analysis</div>
            {messages.map((text, i) => (
              <div key={i} className="message">{text.split('\n').map((line, idx) => <p key={idx}>{line}</p>)}</div>
            ))}
          </div>
        )}
        {result && messages.length === 0 && (
          <div className="result-state">
            <div className="result-header">Raw Response</div>
            <pre>{JSON.stringify(result, null, 2)}</pre>
          </div>
        )}
      </div>

      <footer className="app-footer">Flaky Test Analyzer</footer>
    </div>
  );
}

export default App;
