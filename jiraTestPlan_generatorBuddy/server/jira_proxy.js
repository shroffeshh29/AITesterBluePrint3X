const axios = require('axios');
const fs = require('fs');
const path = require('path');

// Load env once at module level
const envPath = path.resolve(__dirname, '..', '..', 'jira_toolkit', '.env');
const envDefaults = {};
if (fs.existsSync(envPath)) {
    const envContent = fs.readFileSync(envPath, 'utf-8');
    envContent.split('\n').forEach(line => {
        const match = line.match(/^([A-Za-z0-9_]+)=(.*)$/);
        if (match) envDefaults[match[1]] = match[2].trim();
    });
}

class JiraProxy {
    constructor(credentials) {
        // Use provided credentials or fall back to env file
        this.baseUrl = (credentials?.jiraBaseUrl || envDefaults.JIRA_BASE_URL || '').replace(/\/$/, '');
        this.email = credentials?.jiraEmail || envDefaults.JIRA_EMAIL || '';
        this.apiToken = credentials?.jiraApiToken || envDefaults.JIRA_API_TOKEN || '';

        if (!this.baseUrl || !this.email || !this.apiToken) {
            throw new Error('Missing Jira credentials. Set them in Settings or create a .env file in the project root.');
        }

        this.client = axios.create({
            baseURL: `${this.baseUrl}/rest/api/3`,
            headers: {
                'Authorization': `Basic ${Buffer.from(`${this.email}:${this.apiToken}`).toString('base64')}`,
                'Content-Type': 'application/json',
                'Accept': 'application/json'
            },
            timeout: 20000
        });

        this.client.interceptors.response.use(
            response => response,
            error => {
                if (error.response) {
                    console.error(`Jira API Error ${error.response.status}:`, JSON.stringify(error.response.data, null, 2));
                }
                return Promise.reject(error);
            }
        );
    }

    async getCurrentUser() {
        const resp = await this.client.get('/myself');
        return resp.data;
    }

    async getProjects() {
        const resp = await this.client.get('/project');
        return resp.data;
    }

    async searchIssues(jql, startAt = 0, maxResults = 50, fields) {
        const params = { jql, startAt, maxResults };
        if (fields) params.fields = fields;
        const resp = await this.client.get('/search/jql', { params });
        return resp.data.issues || [];
    }

    buildAdf(text) {
        return {
            type: 'doc',
            version: 1,
            content: [
                {
                    type: 'paragraph',
                    content: [{ type: 'text', text: text || '' }]
                }
            ]
        };
    }

    buildTestCaseAdf(description, steps, expectedResult, priority) {
        const content = [];
        if (description) {
            content.push({
                type: 'paragraph',
                content: [{ type: 'text', text: description }]
            });
        }
        if (priority) {
            content.push({
                type: 'paragraph',
                content: [
                    { type: 'text', text: 'Priority: ', marks: [{ type: 'strong' }] },
                    { type: 'text', text: priority }
                ]
            });
        }
        if (steps && steps.length > 0) {
            content.push({
                type: 'paragraph',
                content: [{ type: 'text', text: 'Steps:', marks: [{ type: 'strong' }] }]
            });
            content.push({
                type: 'bulletList',
                content: steps.map(step => ({
                    type: 'listItem',
                    content: [{
                        type: 'paragraph',
                        content: [{ type: 'text', text: step }]
                    }]
                }))
            });
        }
        if (expectedResult) {
            content.push({
                type: 'paragraph',
                content: [
                    { type: 'text', text: 'Expected Result: ', marks: [{ type: 'strong' }] },
                    { type: 'text', text: expectedResult }
                ]
            });
        }
        return { type: 'doc', version: 1, content };
    }

    async getIssue(issueKey) {
        const resp = await this.client.get(`/issue/${issueKey}`);
        return resp.data;
    }

    async getIssueDetails(issueKey) {
        const issue = await this.getIssue(issueKey);
        const fields = issue.fields || {};
        return {
            key: issue.key,
            summary: fields.summary || '',
            description: fields.description?.content?.map(c => c.content?.map(t => t.text).join('')).join(' ') || '',
            status: fields.status?.name || '',
            priority: fields.priority?.name || 'Medium',
            assignee: fields.assignee?.displayName || '',
            assigneeEmail: fields.assignee?.emailAddress || '',
            issueType: fields.issuetype?.name || '',
            projectKey: fields.project?.key || '',
            projectName: fields.project?.name || '',
            reporter: fields.reporter?.displayName || '',
            created: fields.created || '',
            updated: fields.updated || '',
            labels: fields.labels || []
        };
    }

    async getProjectIssueTypes(projectKey) {
        const resp = await this.client.get(`/project/${projectKey}`);
        return resp.data.issueTypes || [];
    }

    async getSubtaskIssueType(projectKey) {
        const issueTypes = await this.getProjectIssueTypes(projectKey);
        // Find the sub-task type - could be "Subtask", "Sub-task", "Subtask" etc.
        const subtaskType = issueTypes.find(it => 
            it.name.toLowerCase().includes('sub') && it.subtask
        );
        return subtaskType ? subtaskType.name : 'Subtask';
    }

    async createIssue(fields) {
        const resp = await this.client.post('/issue', { fields });
        return resp.data;
    }

    async createTestPlan(projectKey, testPlanName, description, testCases, assignee, labels) {
        const parentFields = {
            project: { key: projectKey },
            summary: testPlanName,
            issuetype: { name: 'Task' },
            description: this.buildAdf(description || `Test plan with ${testCases.length} test cases.`),
            labels: ['test-plan', ...(labels || []).map(l => l.trim()).filter(Boolean)]
        };
        if (assignee) parentFields.assignee = { emailAddress: assignee };

        const parent = await this.createIssue(parentFields);
        const parentKey = parent.key;

        // Get the correct sub-task issue type for this project
        const subtaskTypeName = await this.getSubtaskIssueType(projectKey);
        console.log(`[INFO] Using sub-task type: ${subtaskTypeName} for project ${projectKey}`);

        const createdCases = [];
        const failedCases = [];
        for (const tc of testCases) {
            const childFields = {
                project: { key: projectKey },
                summary: tc.summary,
                issuetype: { name: subtaskTypeName },
                parent: { key: parentKey },
                description: this.buildTestCaseAdf(tc.description, tc.steps, tc.expectedResult, tc.priority),
                labels: ['test-case']
            };
            if (assignee) childFields.assignee = { emailAddress: assignee };
            try {
                const child = await this.createIssue(childFields);
                createdCases.push({ key: child.key, summary: tc.summary });
            } catch (e) {
                console.error(`[ERROR] Failed to create subtask: ${e.message}`);
                failedCases.push({ summary: tc.summary, error: e.message });
            }
        }

        return {
            success: true,
            testPlanKey: parentKey,
            testPlanUrl: `${this.baseUrl}/browse/${parentKey}`,
            testCaseCount: createdCases.length,
            failedCaseCount: failedCases.length,
            testCases: createdCases,
            failedCases: failedCases.length > 0 ? failedCases : undefined
        };
    }
}

// Static helper for env status (no instantiation needed)
JiraProxy.getEnvStatus = () => {
    return {
        jiraUrl: envDefaults.JIRA_BASE_URL ? true : false,
        jiraUrlValue: envDefaults.JIRA_BASE_URL ? envDefaults.JIRA_BASE_URL.replace(/\/+$/, '') : null,
        jiraEmail: envDefaults.JIRA_EMAIL ? true : false,
        jiraEmailValue: envDefaults.JIRA_EMAIL || null,
        jiraToken: envDefaults.JIRA_API_TOKEN ? true : false,
        groqKey: envDefaults.GROQ_API_KEY ? true : false
    };
};

module.exports = JiraProxy;
