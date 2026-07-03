import express from 'express';
import cors from 'cors';
import 'dotenv/config';

const app = express();
app.use(cors());
app.use(express.json({ limit: '10mb' }));

const API_URL = process.env.API_URL;
const API_KEY = process.env.API_KEY;

if (!API_URL || !API_KEY) {
  console.error('Missing API_URL or API_KEY in environment');
  process.exit(1);
}

app.post('/api/analyze', async (req, res) => {
  try {
    const { instruction, files } = req.body;
    if (!files || files.length === 0) {
      return res.status(400).json({ error: 'No files provided' });
    }

    const prompt = buildPrompt(instruction, files);

    const body = {
      output_type: 'chat',
      input_type: 'text',
      input_value: prompt,
      session_id: 'flaky-analyzer-' + Date.now(),
      tweaks: {},
    };

    const response = await fetch(API_URL, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', 'x-api-key': API_KEY },
      body: JSON.stringify(body),
    });

    if (!response.ok) {
      const text = await response.text();
      return res.status(response.status).json({ error: `LangFlow error: ${text}` });
    }

    const data = await response.json();
    return res.json(data);
  } catch (err) {
    return res.status(500).json({ error: err.message });
  }
});

function buildPrompt(instruction, files) {
  const lines = [instruction || 'Analyze these Playwright test runs.', '', `=== Playwright Results (${files.length} builds) ===`, ''];
  files.forEach((f, i) => {
    const s = f.stats;
    lines.push(`Build ${i + 1}: ${f.name}`);
    lines.push(`  Total: ${s.total}, Passed: ${s.passed}, Failed: ${s.failed}, Flaky: ${s.flaky}, Skipped: ${s.skipped}`);
    const fails = s.tests.filter((t) => t.status === 'failed' || t.status === 'flaky');
    if (fails.length) {
      lines.push('  Failed/Flaky tests:');
      fails.slice(0, 15).forEach((t) => lines.push(`    - ${t.title}${t.error ? ': ' + t.error : ''}`));
      if (fails.length > 15) lines.push(`    ... and ${fails.length - 15} more`);
    }
    lines.push('');
  });

  // Cross-build flaky detection
  const matrix = new Map();
  files.forEach((f) => {
    f.stats.tests.forEach((t) => {
      const key = t.title + ' | ' + t.file;
      if (!matrix.has(key)) matrix.set(key, { title: t.title, statuses: {} });
      matrix.get(key).statuses[f.name] = t.status;
    });
  });

  const flaky = [];
  matrix.forEach((v) => {
    const vals = Object.values(v.statuses);
    if (new Set(vals).size > 1 && vals.some((s) => s === 'failed' || s === 'flaky')) {
      flaky.push(v);
    }
  });

  if (flaky.length) {
    lines.push(`Flaky tests (inconsistent across builds): ${flaky.length}`);
    flaky.slice(0, 10).forEach((t) => {
      lines.push(`  - ${t.title}`);
      Object.entries(t.statuses).forEach(([build, status]) => lines.push(`      ${build}: ${status}`));
    });
    lines.push('');
  }

  lines.push('Please provide a concise analysis: which build is most unreliable, key flaky tests, and recommended fixes.');
  return lines.join('\n');
}

const PORT = process.env.PORT || 3001;
app.listen(PORT, () => {
  console.log(`Backend proxy running on http://localhost:${PORT}`);
});
