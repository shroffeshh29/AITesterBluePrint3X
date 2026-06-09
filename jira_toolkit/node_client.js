/**
 * Jira Node.js API Client
 * Full CRUD operations for Jira Cloud
 * 
 * Setup:
 *     1. Generate API token: https://id.atlassian.com/manage-profile/security/api-tokens
 *     2. npm install axios dotenv
 *     3. Create .env file with:
 *        JIRA_BASE_URL=https://shroffeshhh.atlassian.net
 *        JIRA_EMAIL=your-email@example.com
 *        JIRA_API_TOKEN=your-api-token
 * 
 * Usage:
 *     const JiraClient = require('./jira_client');
 *     const jira = new JiraClient();
 *     const issues = await jira.searchIssues('project = MYPROJ');
 */

const axios = require('axios');
const fs = require('fs');
const path = require('path');

// Load environment variables
require('dotenv').config();

class JiraClient {
    constructor(baseUrl, email, apiToken) {
        this.baseUrl = (baseUrl || process.env.JIRA_BASE_URL || '').replace(/\/$/, '');
        this.email = email || process.env.JIRA_EMAIL || '';
        this.apiToken = apiToken || process.env.JIRA_API_TOKEN || '';

        if (!this.baseUrl || !this.email || !this.apiToken) {
            throw new Error('Missing Jira credentials. Set env vars or pass parameters.');
        }

        this.apiBase = `${this.baseUrl}/rest/api/3`;
        
        // Create axios instance with auth
        this.client = axios.create({
            baseURL: this.apiBase,
            headers: {
                'Authorization': `Basic ${Buffer.from(`${this.email}:${this.apiToken}`).toString('base64')}`,
                'Content-Type': 'application/json',
                'Accept': 'application/json'
            }
        });

        // Add response interceptor for error handling
        this.client.interceptors.response.use(
            response => response,
            error => {
                if (error.response) {
                    console.error(`Jira API Error: ${error.response.status} - ${JSON.stringify(error.response.data)}`);
                }
                return Promise.reject(error);
            }
        );
    }

    // ==================== ISSUE OPERATIONS ====================

    async createIssue(projectKey, summary, issueType = 'Task', options = {}) {
        const { description, assignee, priority, labels, customFields } = options;
        
        const fields = {
            project: { key: projectKey },
            summary: summary,
            issuetype: { name: issueType }
        };

        if (description) {
            fields.description = {
                type: 'doc',
                version: 1,
                content: [{
                    type: 'paragraph',
                    content: [{ type: 'text', text: description }]
                }]
            };
        }

        if (assignee) fields.assignee = { emailAddress: assignee };
        if (priority) fields.priority = { name: priority };
        if (labels) fields.labels = labels;
        if (customFields) Object.assign(fields, customFields);

        const response = await this.client.post('/issue', { fields });
        return response.data;
    }

    async getIssue(issueKey, expand) {
        const url = `/issue/${issueKey}${expand ? `?expand=${expand}` : ''}`;
        const response = await this.client.get(url);
        return response.data;
    }

    async updateIssue(issueKey, fields) {
        const response = await this.client.put(`/issue/${issueKey}`, { fields });
        return response.status === 204;
    }

    async deleteIssue(issueKey, deleteSubtasks = false) {
        const response = await this.client.delete(
            `/issue/${issueKey}?deleteSubtasks=${deleteSubtasks}`
        );
        return response.status === 204;
    }

    async transitionIssue(issueKey, transitionId, comment) {
        const payload = { transition: { id: transitionId } };
        
        if (comment) {
            payload.update = {
                comment: [{
                    add: {
                        body: {
                            type: 'doc',
                            version: 1,
                            content: [{
                                type: 'paragraph',
                                content: [{ type: 'text', text: comment }]
                            }]
                        }
                    }
                }]
            };
        }

        const response = await this.client.post(`/issue/${issueKey}/transitions`, payload);
        return response.status === 204;
    }

    async getTransitions(issueKey) {
        const response = await this.client.get(`/issue/${issueKey}/transitions`);
        return response.data.transitions || [];
    }

    async addComment(issueKey, comment) {
        const payload = {
            body: {
                type: 'doc',
                version: 1,
                content: [{
                    type: 'paragraph',
                    content: [{ type: 'text', text: comment }]
                }]
            }
        };
        const response = await this.client.post(`/issue/${issueKey}/comment`, payload);
        return response.data;
    }

    async assignIssue(issueKey, accountId) {
        const response = await this.client.put(`/issue/${issueKey}/assignee`, { accountId });
        return response.status === 204;
    }

    async linkIssues(inwardIssue, outwardIssue, linkType = 'Relates') {
        const payload = {
            type: { name: linkType },
            inwardIssue: { key: inwardIssue },
            outwardIssue: { key: outwardIssue }
        };
        const response = await this.client.post('/issueLink', payload);
        return response.data || {};
    }

    async attachFile(issueKey, filePath) {
        const FormData = require('form-data');
        const form = new FormData();
        form.append('file', fs.createReadStream(filePath));

        const response = await this.client.post(`/issue/${issueKey}/attachments`, form, {
            headers: {
                ...form.getHeaders(),
                'X-Atlassian-Token': 'no-check'
            }
        });
        return response.data;
    }

    // ==================== SEARCH & QUERY ====================

    async searchIssues(jql, startAt = 0, maxResults = 50, fields, expand) {
        const payload = { jql, startAt, maxResults };
        if (fields) payload.fields = fields;
        if (expand) payload.expand = expand;

        const response = await this.client.post('/search', payload);
        return response.data;
    }

    async getAllIssues(jql, fields) {
        const allIssues = [];
        let startAt = 0;
        const pageSize = 100;

        while (true) {
            const result = await this.searchIssues(jql, startAt, pageSize, fields);
            const issues = result.issues || [];
            allIssues.push(...issues);

            if (startAt + issues.length >= (result.total || 0)) break;
            startAt += pageSize;
        }

        return allIssues;
    }

    async searchByText(text, projectKey) {
        let jql = `text ~ "${text}"`;
        if (projectKey) jql = `project = ${projectKey} AND ${jql}`;
        return this.searchIssues(jql);
    }

    // ==================== PROJECT OPERATIONS ====================

    async getProjects(expand) {
        const url = `/project${expand ? `?expand=${expand}` : ''}`;
        const response = await this.client.get(url);
        return response.data;
    }

    async getProject(projectKey) {
        const response = await this.client.get(`/project/${projectKey}`);
        return response.data;
    }

    async getProjectIssues(projectKey, issueType) {
        let jql = `project = ${projectKey}`;
        if (issueType) jql += ` AND issuetype = ${issueType}`;
        return this.getAllIssues(jql);
    }

    // ==================== USER OPERATIONS ====================

    async getCurrentUser() {
        const response = await this.client.get('/myself');
        return response.data;
    }

    async searchUsers(query) {
        const response = await this.client.get(`/user/search?query=${encodeURIComponent(query)}`);
        return response.data;
    }

    // ==================== DASHBOARD & REPORTING ====================

    async getDashboards() {
        const response = await this.client.get('/dashboard');
        return response.data.dashboards || [];
    }

    async getFilters() {
        const response = await this.client.get('/filter/favourite');
        return response.data;
    }

    // ==================== EXPORT FUNCTIONS ====================

    exportToJson(issues, filename) {
        if (!filename) {
            filename = `jira_export_${new Date().toISOString().replace(/[:.]/g, '-')}.json`;
        }
        fs.writeFileSync(filename, JSON.stringify(issues, null, 2), 'utf-8');
        return filename;
    }

    exportToCsv(issues, filename) {
        if (!issues.length) return null;
        
        if (!filename) {
            filename = `jira_export_${new Date().toISOString().replace(/[:.]/g, '-')}.csv`;
        }

        const headers = ['key', 'summary', 'status', 'assignee', 'reporter', 'created', 'updated', 'priority', 'issuetype'];
        const rows = issues.map(issue => {
            const fields = issue.fields || {};
            return [
                issue.key || '',
                fields.summary || '',
                fields.status?.name || '',
                fields.assignee?.displayName || 'Unassigned',
                fields.reporter?.displayName || '',
                fields.created || '',
                fields.updated || '',
                fields.priority?.name || '',
                fields.issuetype?.name || ''
            ].map(v => `"${String(v).replace(/"/g, '""')}"`).join(',');
        });

        fs.writeFileSync(filename, [headers.join(','), ...rows].join('\n'), 'utf-8');
        return filename;
    }

    // ==================== BULK OPERATIONS ====================

    async bulkCreateIssues(issuesData) {
        const results = [];
        for (const data of issuesData) {
            try {
                const result = await this.createIssue(
                    data.projectKey, 
                    data.summary, 
                    data.issueType || 'Task', 
                    data
                );
                results.push({ success: true, data: result });
            } catch (error) {
                results.push({ success: false, error: error.message, data });
            }
        }
        return { total: issuesData.length, results };
    }

    async bulkTransition(issueKeys, transitionId, comment) {
        const results = [];
        for (const key of issueKeys) {
            try {
                await this.transitionIssue(key, transitionId, comment);
                results.push({ key, success: true });
            } catch (error) {
                results.push({ key, success: false, error: error.message });
            }
        }
        return results;
    }

    async bulkUpdate(issueKeys, fields) {
        const results = [];
        for (const key of issueKeys) {
            try {
                await this.updateIssue(key, fields);
                results.push({ key, success: true });
            } catch (error) {
                results.push({ key, success: false, error: error.message });
            }
        }
        return results;
    }
}

module.exports = JiraClient;

// ==================== EXAMPLE USAGE ====================

async function main() {
    try {
        const jira = new JiraClient();
        
        // Get current user
        const user = await jira.getCurrentUser();
        console.log(`Connected as: ${user.displayName}`);
        
        // List projects
        const projects = await jira.getProjects();
        console.log(`\nFound ${projects.length} projects:`);
        projects.forEach(proj => {
            console.log(`  - ${proj.key}: ${proj.name}`);
        });
        
        // Search for open issues assigned to you
        const myIssues = await jira.searchIssues('assignee = currentUser() AND status != Done');
        console.log(`\nYour open issues: ${myIssues.total}`);
        
    } catch (error) {
        console.error('Error:', error.message);
        console.log('\nMake sure to set these environment variables:');
        console.log('  JIRA_BASE_URL=https://shroffeshhh.atlassian.net');
        console.log('  JIRA_EMAIL=your-email@example.com');
        console.log('  JIRA_API_TOKEN=your-api-token');
    }
}

// Run if called directly
if (require.main === module) {
    main();
}
