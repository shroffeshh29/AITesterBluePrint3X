const express = require('express');
const cors = require('cors');
const path = require('path');
const JiraProxy = require('./jira_proxy');
const GroqProxy = require('./groq_proxy');

const app = express();
const PORT = process.env.PORT || 3001;

const clientDist = path.resolve(__dirname, '..', 'client', 'dist');
app.use(express.static(clientDist, { index: 'index.html' }));

app.use(cors({ origin: ['http://localhost:5173', 'http://localhost:3001'] }));
app.use(express.json());

let groq = null;
try {
    groq = new GroqProxy();
    console.log('[OK] Groq AI integration loaded');
} catch (e) {
    console.log('[WARN] Groq AI not available:', e.message);
}

// Env status
app.get('/api/env-status', (req, res) => {
    res.json(JiraProxy.getEnvStatus());
});

// Health check - POST with credentials
app.post('/api/health', async (req, res) => {
    try {
        const credentials = req.body?.credentials || {};
        const jira = new JiraProxy(credentials);
        const user = await jira.getCurrentUser();
        res.json({ status: 'ok', user: user.displayName, email: user.emailAddress });
    } catch (e) {
        res.status(500).json({ status: 'error', error: e.message });
    }
});

// List projects - POST with credentials
app.post('/api/projects', async (req, res) => {
    try {
        const credentials = req.body?.credentials || {};
        const jira = new JiraProxy(credentials);
        const projects = await jira.getProjects();
        res.json(projects.map(p => ({ key: p.key, name: p.name })));
    } catch (e) {
        res.status(500).json({ error: e.message });
    }
});

// List issues in project - POST with credentials
app.post('/api/issues', async (req, res) => {
    const { project, maxResults = 50 } = req.body;
    if (!project) return res.status(400).json({ error: 'project is required' });
    try {
        const credentials = req.body?.credentials || {};
        const jira = new JiraProxy(credentials);
        const issues = await jira.searchIssues(`project = ${project} ORDER BY created DESC`, 0, parseInt(maxResults));
        res.json(issues);
    } catch (e) {
        res.status(500).json({ error: e.message });
    }
});

// Create test plan - POST with credentials
app.post('/api/test-plan', async (req, res) => {
    const { projectKey, testPlanName, description, testCases, assignee, labels, credentials } = req.body;

    if (!projectKey) return res.status(400).json({ error: 'projectKey is required' });
    if (!testPlanName || testPlanName.trim().length === 0) return res.status(400).json({ error: 'testPlanName is required' });
    if (!Array.isArray(testCases) || testCases.length === 0) return res.status(400).json({ error: 'At least one test case is required' });

    const invalidCase = testCases.find(tc => !tc.summary || tc.summary.trim().length === 0);
    if (invalidCase) return res.status(400).json({ error: 'All test cases must have a summary' });

    try {
        const jira = new JiraProxy(credentials);
        const result = await jira.createTestPlan(projectKey, testPlanName, description, testCases, assignee, labels);
        res.json(result);
    } catch (e) {
        res.status(500).json({ error: e.message, details: e.response?.data });
    }
});

// List existing test plans - POST with credentials
app.post('/api/test-plans', async (req, res) => {
    const { project } = req.body || {};
    let jql = "labels = 'test-plan'";
    if (project) jql += ` AND project = ${project}`;
    jql += ' ORDER BY created DESC';
    try {
        const credentials = req.body?.credentials || {};
        const jira = new JiraProxy(credentials);
        const issues = await jira.searchIssues(jql, 0, 50);
        res.json(issues);
    } catch (e) {
        res.status(500).json({ error: e.message });
    }
});

// AI: Generate test cases
app.post('/api/ai/generate-test-cases', async (req, res) => {
    if (!groq) return res.status(503).json({ error: 'Groq AI not configured. Add GROQ_API_KEY to .env' });
    const { featureDescription, count = 5 } = req.body;
    if (!featureDescription || featureDescription.trim().length === 0) {
        return res.status(400).json({ error: 'featureDescription is required' });
    }
    try {
        const testCases = await groq.generateTestCases(featureDescription, parseInt(count) || 5);
        res.json({ success: true, testCases, count: testCases.length });
    } catch (e) {
        res.status(500).json({ error: e.message });
    }
});

// AI: Generate description
app.post('/api/ai/generate-description', async (req, res) => {
    if (!groq) return res.status(503).json({ error: 'Groq AI not configured. Add GROQ_API_KEY to .env' });
    const { testPlanName } = req.body;
    if (!testPlanName || testPlanName.trim().length === 0) {
        return res.status(400).json({ error: 'testPlanName is required' });
    }
    try {
        const description = await groq.generateTestPlanDescription(testPlanName);
        res.json({ success: true, description });
    } catch (e) {
        res.status(500).json({ error: e.message });
    }
});

// Parse Jira IDs from markdown content
app.post('/api/parse-jira-ids', async (req, res) => {
    const { markdownContent } = req.body;
    if (!markdownContent || markdownContent.trim().length === 0) {
        return res.status(400).json({ error: 'markdownContent is required' });
    }
    try {
        const jiraIdPattern = /\b([A-Z][A-Z0-9]+-[0-9]+)\b/g;
        const matches = [...markdownContent.matchAll(jiraIdPattern)];
        const jiraIds = [...new Set(matches.map(m => m[1]))];
        res.json({ success: true, jiraIds, count: jiraIds.length });
    } catch (e) {
        res.status(500).json({ error: e.message });
    }
});

// Fetch Jira issue details
app.post('/api/jira-issue-details', async (req, res) => {
    const { issueKey, credentials } = req.body;
    if (!issueKey || issueKey.trim().length === 0) {
        return res.status(400).json({ error: 'issueKey is required' });
    }
    try {
        const jira = new JiraProxy(credentials);
        const details = await jira.getIssueDetails(issueKey);
        res.json({ success: true, issue: details });
    } catch (e) {
        res.status(500).json({ error: e.message });
    }
});

// Auto-generate test plan from Jira issue
app.post('/api/auto-generate-test-plan', async (req, res) => {
    const { issueKey, projectKey, credentials } = req.body;
    if (!issueKey || issueKey.trim().length === 0) {
        return res.status(400).json({ error: 'issueKey is required' });
    }
    if (!projectKey || projectKey.trim().length === 0) {
        return res.status(400).json({ error: 'projectKey is required' });
    }
    if (!groq) return res.status(503).json({ error: 'Groq AI not configured' });

    try {
        const jira = new JiraProxy(credentials);
        const issueDetails = await jira.getIssueDetails(issueKey);
        
        const featureDescription = `Issue: ${issueDetails.summary}. ${issueDetails.description}`.substring(0, 1000);
        const testCases = await groq.generateTestCases(featureDescription, 5);
        
        const testPlanName = `Test Plan: ${issueDetails.summary}`;
        const description = await groq.generateTestPlanDescription(testPlanName);
        
        const result = await jira.createTestPlan(
            projectKey,
            testPlanName,
            `${description}\n\nBased on Jira issue: ${issueKey}`,
            testCases,
            issueDetails.assigneeEmail,
            ['auto-generated', ...issueDetails.labels]
        );
        
        res.json({
            success: true,
            issueKey,
            testPlanName,
            testPlanKey: result.testPlanKey,
            testPlanUrl: result.testPlanUrl,
            testCaseCount: result.testCaseCount,
            testCases: result.testCases,
            generatedFrom: issueDetails
        });
    } catch (e) {
        res.status(500).json({ error: e.message });
    }
});

// Serve React app
app.get('/', (req, res) => {
    res.sendFile(path.join(clientDist, 'index.html'));
});

app.get('*', (req, res, next) => {
    if (req.path.startsWith('/api')) return next();
    res.sendFile(path.join(clientDist, 'index.html'));
});

app.listen(PORT, () => {
    console.log(`JiraTestPlan GeneratorBuddy running on http://localhost:${PORT}`);
    console.log('CORS enabled for http://localhost:5173 and http://localhost:3001');
    console.log(`Static files served from: ${clientDist}`);
});
