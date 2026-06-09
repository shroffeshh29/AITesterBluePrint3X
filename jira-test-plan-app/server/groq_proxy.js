const axios = require('axios');
const fs = require('fs');
const path = require('path');

class GroqProxy {
    constructor() {
        const envPath = path.resolve(__dirname, '..', '..', 'jira_toolkit', '.env');
        if (!fs.existsSync(envPath)) {
            throw new Error(`.env file not found at ${envPath}`);
        }
        const envContent = fs.readFileSync(envPath, 'utf-8');
        const env = {};
        envContent.split('\n').forEach(line => {
            const match = line.match(/^([A-Za-z0-9_]+)=(.*)$/);
            if (match) env[match[1]] = match[2].trim();
        });

        this.apiKey = env.GROQ_API_KEY || '';
        if (!this.apiKey) {
            throw new Error('GROQ_API_KEY not found in .env');
        }

        this.client = axios.create({
            baseURL: 'https://api.groq.com/openai/v1',
            headers: {
                'Authorization': `Bearer ${this.apiKey}`,
                'Content-Type': 'application/json'
            },
            timeout: 30000
        });
    }

    async generateTestCases(featureDescription, count = 5) {
        const prompt = `You are a QA engineer. Generate ${count} detailed test cases for the following feature. Return ONLY a valid JSON array with no markdown formatting, no code blocks, no explanation. Each test case must have these exact fields: summary (string), description (string), priority (one of: Low, Medium, High, Critical), steps (array of strings), expectedResult (string).

Feature: ${featureDescription}

Required JSON format:
[
  {
    "summary": "...",
    "description": "...",
    "priority": "High",
    "steps": ["Step 1", "Step 2"],
    "expectedResult": "..."
  }
]`;

        const response = await this.client.post('/chat/completions', {
            model: 'llama-3.3-70b-versatile',
            messages: [
                { role: 'system', content: 'You are a QA automation assistant. You only output valid JSON arrays.' },
                { role: 'user', content: prompt }
            ],
            temperature: 0.3,
            max_tokens: 2048
        });

        const content = response.data.choices[0].message.content;
        
        // Clean up markdown code blocks if present
        const cleanJson = content.replace(/```json\n?/g, '').replace(/```\n?/g, '').trim();
        
        try {
            const testCases = JSON.parse(cleanJson);
            if (!Array.isArray(testCases)) {
                throw new Error('Response is not an array');
            }
            return testCases.map(tc => ({
                summary: tc.summary || 'Untitled test case',
                description: tc.description || '',
                priority: ['Low', 'Medium', 'High', 'Critical'].includes(tc.priority) ? tc.priority : 'Medium',
                steps: Array.isArray(tc.steps) ? tc.steps : [],
                expectedResult: tc.expectedResult || ''
            }));
        } catch (e) {
            console.error('Failed to parse Groq response:', content);
            throw new Error(`Failed to parse AI response: ${e.message}`);
        }
    }

    async generateTestPlanDescription(testPlanName) {
        const prompt = `Write a concise 2-3 sentence description for a test plan named "${testPlanName}". Focus on what will be tested and why. Return only the description text, no quotes, no markdown.`;

        const response = await this.client.post('/chat/completions', {
            model: 'llama-3.3-70b-versatile',
            messages: [
                { role: 'system', content: 'You are a QA documentation assistant. Write concise, professional test plan descriptions.' },
                { role: 'user', content: prompt }
            ],
            temperature: 0.4,
            max_tokens: 256
        });

        return response.data.choices[0].message.content.trim();
    }
}

module.exports = GroqProxy;
