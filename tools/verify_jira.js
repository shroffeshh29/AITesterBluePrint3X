/**
 * Linear-1 Phase 2: Link — Jira API Handshake Verification
 * Tests connectivity, credentials, and basic JQL execution.
 * DO NOT proceed to Phase 3 until this script reports all green.
 */

const axios = require('axios');
const fs = require('fs');
const path = require('path');

// Load .env from jira_toolkit/.env
const envPath = path.resolve(__dirname, '..', 'jira_toolkit', '.env');
if (!fs.existsSync(envPath)) {
    console.error(`[FAIL] .env file not found at: ${envPath}`);
    process.exit(1);
}

// Manual .env parser (dotenv may not find it if called from tools/)
const envContent = fs.readFileSync(envPath, 'utf-8');
const envVars = {};
envContent.split('\n').forEach(line => {
    const match = line.match(/^([A-Za-z0-9_]+)=(.*)$/);
    if (match) {
        envVars[match[1]] = match[2].trim();
    }
});

const JIRA_BASE_URL = (envVars.JIRA_BASE_URL || '').replace(/\/$/, '');
const JIRA_EMAIL = envVars.JIRA_EMAIL || '';
const JIRA_API_TOKEN = envVars.JIRA_API_TOKEN || '';

console.log('='.repeat(60));
console.log('Linear-1: Jira API Handshake Verification');
console.log('='.repeat(60));

// ---- CHECK 1: Credentials present ----
console.log('\n[1/5] Checking credentials...');
const missing = [];
if (!JIRA_BASE_URL) missing.push('JIRA_BASE_URL');
if (!JIRA_EMAIL) missing.push('JIRA_EMAIL');
if (!JIRA_API_TOKEN) missing.push('JIRA_API_TOKEN');

if (missing.length > 0) {
    console.log(`  [FAIL] Missing env vars: ${missing.join(', ')}`);
    process.exit(1);
} else {
    console.log('  [PASS] All credentials found');
    console.log(`  [INFO] Base URL: ${JIRA_BASE_URL}`);
    console.log(`  [INFO] Email: ${JIRA_EMAIL}`);
    console.log(`  [INFO] Token: ${JIRA_API_TOKEN.substring(0, 8)}...`);
}

// ---- CHECK 2: API Reachability ----
console.log('\n[2/5] Testing API reachability...');
const apiBase = `${JIRA_BASE_URL}/rest/api/3`;
const authHeader = `Basic ${Buffer.from(`${JIRA_EMAIL}:${JIRA_API_TOKEN}`).toString('base64')}`;
const client = axios.create({
    baseURL: apiBase,
    headers: {
        'Authorization': authHeader,
        'Content-Type': 'application/json',
        'Accept': 'application/json'
    },
    timeout: 15000
});

(async () => {
    try {
        const myself = await client.get('/myself');
        console.log(`  [PASS] Connected as: ${myself.data.displayName} (${myself.data.emailAddress})`);
    } catch (e) {
        console.error(`  [FAIL] Could not connect: ${e.message}`);
        if (e.response) {
            console.error(`  [DETAIL] ${e.response.status}: ${JSON.stringify(e.response.data)}`);
        }
        process.exit(1);
    }

    // ---- CHECK 3: List accessible projects ----
    console.log('\n[3/5] Listing accessible projects...');
    try {
        const projResp = await client.get('/project');
        const projects = projResp.data;
        console.log(`  [PASS] Found ${projects.length} accessible project(s):`);
        projects.forEach(p => {
            console.log(`    - ${p.key}: ${p.name}`);
        });
    } catch (e) {
        console.error(`  [FAIL] Could not list projects: ${e.message}`);
        process.exit(1);
    }

    // ---- CHECK 4: JQL Execution Test ----
    console.log('\n[4/5] Testing JQL query execution...');
    try {
        const searchResp = await client.get('/search/jql', {
            params: {
                jql: 'assignee = currentUser() ORDER BY updated DESC',
                maxResults: 1
            }
        });
        const total = searchResp.data.total || 0;
        console.log(`  [PASS] JQL works. Total issues matching query: ${total}`);
    } catch (e) {
        console.error(`  [FAIL] JQL test failed: ${e.message}`);
        if (e.response) {
            console.error(`  [DETAIL] ${e.response.status}: ${JSON.stringify(e.response.data)}`);
        }
        process.exit(1);
    }

    // ---- CHECK 5: Verify Required Issue Statuses ----
    console.log('\n[5/5] Checking for required issue statuses...');
    const requiredStatuses = ['Done', 'In Progress', 'Blocked'];
    try {
        const statusResp = await client.get('/status');
        const allStatuses = (statusResp.data || []).map(s => s.name);
        const missingStatuses = requiredStatuses.filter(s => !allStatuses.includes(s));

        if (missingStatuses.length > 0) {
            console.log(`  [WARN] These statuses are NOT found: ${missingStatuses.join(', ')}`);
            console.log('  [WARN] You may need to adjust JQL in gemini.md');
        } else {
            console.log(`  [PASS] All required statuses found: ${requiredStatuses.join(', ')}`);
        }
        console.log(`  [INFO] Available statuses: ${allStatuses.join(', ')}`);
    } catch (e) {
        console.error(`  [FAIL] Could not fetch statuses: ${e.message}`);
        process.exit(1);
    }

    console.log('\n' + '='.repeat(60));
    console.log('All checks passed! Jira link is healthy.');
    console.log('Ready to proceed to Phase 3: Architect');
    console.log('='.repeat(60));
})();
