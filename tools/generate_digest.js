/**
 * Linear-1: Daily Digest Generator
 * Deterministic tool (Layer 3) — executes JQL, formats Markdown report.
 * 
 * Usage:
 *   node tools/generate_digest.js
 * 
 * Prerequisites:
 *   - npm install axios dotenv (run from tools/)
 *   - jira_toolkit/.env must contain valid JIRA_BASE_URL, JIRA_EMAIL, JIRA_API_TOKEN
 */

const axios = require('axios');
const fs = require('fs');
const path = require('path');

// Paths
const PROJECT_ROOT = path.resolve(__dirname, '..');
const ENV_PATH = path.join(PROJECT_ROOT, 'jira_toolkit', '.env');
const REPORTS_DIR = path.join(PROJECT_ROOT, 'reports');
const TMP_DIR = path.join(PROJECT_ROOT, '.tmp');

// Ensure directories exist
if (!fs.existsSync(REPORTS_DIR)) fs.mkdirSync(REPORTS_DIR, { recursive: true });
if (!fs.existsSync(TMP_DIR)) fs.mkdirSync(TMP_DIR, { recursive: true });

// Load .env manually (dotenv may not resolve correctly from tools/)
function loadEnv() {
    if (!fs.existsSync(ENV_PATH)) {
        throw new Error(`.env file not found at ${ENV_PATH}`);
    }
    const content = fs.readFileSync(ENV_PATH, 'utf-8');
    const vars = {};
    content.split('\n').forEach(line => {
        const match = line.match(/^([A-Za-z0-9_]+)=(.*)$/);
        if (match) {
            vars[match[1]] = match[2].trim();
        }
    });
    return vars;
}

const env = loadEnv();
const JIRA_BASE_URL = (env.JIRA_BASE_URL || '').replace(/\/$/, '');
const JIRA_EMAIL = env.JIRA_EMAIL || '';
const JIRA_API_TOKEN = env.JIRA_API_TOKEN || '';

if (!JIRA_BASE_URL || !JIRA_EMAIL || !JIRA_API_TOKEN) {
    console.error('[ERROR] Missing Jira credentials in .env');
    process.exit(1);
}

// Axios client
const client = axios.create({
    baseURL: `${JIRA_BASE_URL}/rest/api/3`,
    headers: {
        'Authorization': `Basic ${Buffer.from(`${JIRA_EMAIL}:${JIRA_API_TOKEN}`).toString('base64')}`,
        'Content-Type': 'application/json',
        'Accept': 'application/json'
    },
    timeout: 15000
});

// Helper: format date as YYYY-MM-DD
function formatDate(date) {
    return date.toISOString().split('T')[0];
}

// Helper: format datetime for report
function formatDateTime(date) {
    return date.toISOString().replace('T', ' ').substring(0, 19);
}

// Helper: escape markdown
function escapeMd(text) {
    return String(text || '').replace(/[\[\]*_`]/g, '\\$&');
}

// Execute JQL and return issues array
async function runJql(jql, fields = ['summary', 'status', 'assignee', 'priority', 'issuetype']) {
    try {
        const resp = await client.get('/search/jql', {
            params: {
                jql,
                maxResults: 100,
                fields: fields.join(',')
            }
        });
        return resp.data.issues || [];
    } catch (e) {
        console.error(`[ERROR] JQL failed: ${jql}`);
        if (e.response) {
            console.error(`  ${e.response.status}: ${JSON.stringify(e.response.data)}`);
        } else {
            console.error(`  ${e.message}`);
        }
        throw e;
    }
}

// Format issue list as markdown bullet points
function formatIssues(issues) {
    if (!issues || issues.length === 0) {
        return '*No issues in this category.*';
    }
    return issues.map(issue => {
        const fields = issue.fields || {};
        const key = issue.key || 'UNKNOWN';
        const summary = escapeMd(fields.summary || 'No summary');
        const priority = fields.priority?.name || 'No Priority';
        const assignee = fields.assignee?.displayName || 'Unassigned';
        return `- **[${key}]** ${summary} *(${priority})* — ${assignee}`;
    }).join('\n');
}

async function main() {
    const now = new Date();
    const yesterday = new Date(now);
    yesterday.setDate(yesterday.getDate() - 1);
    const yesterdayStr = formatDate(yesterday);

    console.log(`[INFO] Linear-1 Daily Digest — ${formatDateTime(now)}`);
    console.log(`[INFO] Query window: ${yesterdayStr} 00:00 → ${yesterdayStr} 23:59`);

    try {
        // 1. Query Jira
        console.log('\n[1/3] Querying: Done Yesterday...');
        const doneJql = `status changed TO Done DURING ('${yesterdayStr}', '${yesterdayStr} 23:59') AND assignee = currentUser()`;
        const doneIssues = await runJql(doneJql);
        console.log(`       Found: ${doneIssues.length}`);

        console.log('[2/3] Querying: In Progress...');
        const progressJql = `status = 'In Progress' AND assignee = currentUser()`;
        const progressIssues = await runJql(progressJql);
        console.log(`       Found: ${progressIssues.length}`);

        console.log('[3/3] Querying: In Review...');
        const reviewJql = `status = 'In Review' AND assignee = currentUser()`;
        const reviewIssues = await runJql(reviewJql);
        console.log(`       Found: ${reviewIssues.length}`);

        const totalIssues = doneIssues.length + progressIssues.length + reviewIssues.length;

        // 2. Deduplication / Skip rule
        if (totalIssues === 0) {
            console.log('\n[SKIP] No issues changed since yesterday. Report generation skipped.');
            const skipLog = path.join(TMP_DIR, 'linear1_skip.log');
            fs.appendFileSync(skipLog, `[${formatDateTime(now)}] SKIP: No issues found for ${yesterdayStr}\n`);
            return;
        }

        // 3. Generate Markdown report
        console.log('\n[GEN] Formatting Markdown report...');
        const reportContent = `# Linear-1 Daily Digest — ${yesterdayStr}

## Done Yesterday
${formatIssues(doneIssues)}

## In Progress
${formatIssues(progressIssues)}

## In Review
${formatIssues(reviewIssues)}

---
*Generated at ${formatDateTime(now)} | Source: Jira Cloud | ${totalIssues} issue(s)*
`;

        // 4. Write report
        const timestamp = now.toISOString().replace(/[:.]/g, '-').slice(0, 19);
        const reportFilename = `linear1_digest_${formatDate(yesterday)}_${timestamp}.md`;
        const reportPath = path.join(REPORTS_DIR, reportFilename);
        fs.writeFileSync(reportPath, reportContent, 'utf-8');

        console.log(`[PASS] Report saved: ${reportPath}`);
        console.log(`[INFO] Total issues: ${totalIssues}`);

    } catch (e) {
        console.error('\n[FAIL] Digest generation failed:', e.message);
        const errorLog = path.join(TMP_DIR, 'linear1_error.log');
        fs.appendFileSync(errorLog, `[${formatDateTime(now)}] ERROR: ${e.message}\n`);
        process.exit(1);
    }
}

main();
