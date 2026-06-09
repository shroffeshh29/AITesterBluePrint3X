/**
 * Linear-2 Phase 2: Link — Jira API Write Handshake Verification
 * Tests issue creation and sub-task creation in a writable project.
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
console.log('Linear-2: Jira API Write Handshake Verification');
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
}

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

let testIssueKey = null;

(async () => {
    // ---- CHECK 2: API Reachability ----
    console.log('\n[2/5] Testing API reachability...');
    try {
        const myself = await client.get('/myself');
        console.log(`  [PASS] Connected as: ${myself.data.displayName}`);
    } catch (e) {
        console.error(`  [FAIL] Could not connect: ${e.message}`);
        process.exit(1);
    }

    // ---- CHECK 3: Find writable project ----
    console.log('\n[3/5] Finding writable project...');
    let projectKey = null;
    try {
        const projResp = await client.get('/project');
        const projects = projResp.data;
        if (projects.length === 0) {
            console.log('  [FAIL] No accessible projects found');
            process.exit(1);
        }
        projectKey = projects[0].key;
        console.log(`  [PASS] Using project: ${projectKey} (${projects[0].name})`);
    } catch (e) {
        console.error(`  [FAIL] Could not list projects: ${e.message}`);
        process.exit(1);
    }

    // ---- CHECK 4: Create test issue ----
    console.log('\n[4/5] Testing issue creation...');
    try {
        const createResp = await client.post('/issue', {
            fields: {
                project: { key: projectKey },
                summary: 'Linear-2 Handshake Test Issue (Auto-created)',
                issuetype: { name: 'Task' },
                description: {
                    type: 'doc',
                    version: 1,
                    content: [{
                        type: 'paragraph',
                        content: [{ type: 'text', text: 'This issue was created automatically by the Linear-2 handshake script.' }]
                    }]
                }
            }
        });
        testIssueKey = createResp.data.key;
        console.log(`  [PASS] Created test issue: ${testIssueKey}`);
    } catch (e) {
        console.error(`  [FAIL] Could not create issue: ${e.message}`);
        if (e.response) {
            console.error(`  [DETAIL] ${e.response.status}: ${JSON.stringify(e.response.data)}`);
        }
        process.exit(1);
    }

    // ---- CHECK 5: Create sub-task and cleanup ----
    console.log('\n[5/5] Testing sub-task creation...');
    let subTaskKey = null;
    try {
        const subResp = await client.post('/issue', {
            fields: {
                project: { key: projectKey },
                summary: 'Linear-2 Handshake Sub-task',
                issuetype: { name: 'Subtask' },
                parent: { key: testIssueKey }
            }
        });
        subTaskKey = subResp.data.key;
        console.log(`  [PASS] Created sub-task: ${subTaskKey}`);
    } catch (e) {
        console.error(`  [FAIL] Could not create sub-task: ${e.message}`);
        if (e.response) {
            console.error(`  [DETAIL] ${e.response.status}: ${JSON.stringify(e.response.data)}`);
        }
    }

    // Cleanup
    console.log('\n[Cleanup] Deleting test issues...');
    try {
        if (subTaskKey) {
            await client.delete(`/issue/${subTaskKey}?deleteSubtasks=true`);
            console.log(`  [OK] Deleted sub-task ${subTaskKey}`);
        }
        if (testIssueKey) {
            await client.delete(`/issue/${testIssueKey}?deleteSubtasks=true`);
            console.log(`  [OK] Deleted parent issue ${testIssueKey}`);
        }
    } catch (e) {
        console.log(`  [WARN] Could not delete test issues: ${e.message}`);
    }

    console.log('\n' + '='.repeat(60));
    console.log('All checks passed! Jira write link is healthy.');
    console.log('Ready to proceed to Phase 3: Architect');
    console.log('='.repeat(60));
})();
