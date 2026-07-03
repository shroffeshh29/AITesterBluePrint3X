export default async function handler(req, res) {
  // CORS
  res.setHeader('Access-Control-Allow-Origin', '*');
  res.setHeader('Access-Control-Allow-Methods', 'POST, OPTIONS');
  res.setHeader('Access-Control-Allow-Headers', 'Content-Type');

  if (req.method === 'OPTIONS') {
    return res.status(200).end();
  }

  if (req.method !== 'POST') {
    return res.status(405).json({ error: 'Method not allowed' });
  }

  const API_URL = process.env.API_URL;
  const API_KEY = process.env.API_KEY;

  if (!API_URL || !API_KEY) {
    return res.status(500).json({ error: 'Server misconfigured: missing API_URL or API_KEY' });
  }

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
    return res.status(200).json(data);
  } catch (err) {
    return res.status(500).json({ error: err.message });
  }
}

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
