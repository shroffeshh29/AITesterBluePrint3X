# Findings: Linear-1 (Jira Daily Digest) + Linear-2 (Test Plan Creator)

## Research Notes
- Existing `jira_toolkit/node_client.js` provides full JiraClient class for Node.js
- Existing `jira_toolkit/python_client.py` provides equivalent for Python
- Jira Cloud REST API v3 requires `/search/jql` (GET) instead of deprecated `/search` (POST)
- Windows Task Scheduler can run `node tools/generate_digest.js` daily at 09:00
- Jira Cloud REST API v3 `POST /issue` accepts JSON payload with `fields` object
- Subtasks are created by setting `parent` field and `issuetype: { name: 'Subtask' }`
- React Vite is the fastest way to scaffold a lightweight SPA
- Express.js is the minimal proxy needed to handle `.env` auth and CORS
- Concurrently package can run Express + Vite with one command

## Constraints Discovered
- Jira Cloud REST API v3 uses Atlassian Document Format (ADF) for descriptions
- `Blocked` status does not exist on this Jira instance
- Python is not installed on this Windows machine (win32)
- Node.js v24.15.0 is available and working
- Jira API tokens are long-lived but must be kept secure (server-side only)
- React dev server (Vite) runs on port 5173; Express proxy on port 3001
- CORS must be enabled on Express to allow Vite dev server requests

## AI Integration (Groq) Notes
- Groq API endpoint: `https://api.groq.com/openai/v1/chat/completions`
- Model used: `llama-3.3-70b-versatile` (fast, high quality)
- API key format: `gsk_...` (stored in `.env` alongside Jira credentials)
- Prompt engineering: Uses strict JSON-only output with schema enforcement
- Temperature: 0.3-0.4 (low creativity for deterministic QA output)
- Response parsing: Strips markdown code blocks, validates array structure
- Fallback: If Groq is unavailable, UI shows error without breaking the app

## Useful Resources
- `jira_toolkit/node_client.js` — Full CRUD Jira client
- `jira_toolkit/automation_examples.py` — Automation patterns
- `tools/verify_jira.js` — Handshake verification script
- `tools/verify_test_plan_api.js` — Linear-2 write handshake
- `jira-test-plan-app/server/jira_proxy.js` — Deterministic API wrapper
- `jira-test-plan-app/server/groq_proxy.js` — AI generation wrapper
- `jira-test-plan-app/client/` — React Vite UI
- `jira-test-plan-app/client/src/components/AiGenerator.jsx` — AI UI component

## Open Questions
- None remaining. Both blueprints are approved.

## Resolved Questions
- `Blocked` status removed; `In Review` used instead
- Test plan structure: Parent `Task` + child `Subtask` issues
- React app architecture: Vite + Express proxy (no heavy backend needed)
- Jira API token handling: Server-side only via `.env`
- Groq AI integration: Added as optional enhancement, no breaking changes

## Auto-Generate from Jira IDs Notes
- User provides markdown file with Jira IDs (e.g., DA-123, PROJ-456)
- App extracts IDs using regex pattern: `/\b([A-Z][A-Z0-9]+-[0-9]+)\b/g`
- Fetches issue details for each ID: summary, description, status, priority, assignee
- Uses Groq AI to generate test cases based on issue summary + description
- Auto-generates test plan name: `Test Plan: {Issue Summary}`
- Creates test plan in Jira with AI-generated test cases as sub-tasks
- Copies assignee and labels from original Jira issue
- Labels: `auto-generated` + original issue labels
- New component: `JiraIdUploader.jsx` — handles full workflow

## UI Design Notes (Redesign v2.0)
- Dark theme: Background #0f0f1a, cards #1a1a2e, primary #6366f1
- Header: Logo icon (🚀) + "Jira → Test Plan Generator" + "B.L.A.S.T. • GROQ • llama-3.3-70b" subtitle
- Header actions: Generate/Settings toggle buttons (blue active state)
- Settings panel: 
  - 4 input fields: Jira Base URL, Jira Email, Jira API Token, GROQ API Key
  - "Save settings" button (purple/blue gradient)
  - "Server .env status" section with colored dots (green=set, red=missing)
  - Shows actual values for URL and Email (masked for tokens)
- Generate view: AI assistant card, project selector, test plan details, test case list
- Footer: "Lightweight React • Express proxy • credentials stay local"
- Responsive: Mobile-first grid layout
- Status indicators: Green dots for set, red dots for missing
- Font: System font stack (-apple-system, BlinkMacSystemFont, Segoe UI)
- localStorage: Credentials stored in browser, fallback to server .env
- Server .env status: Exposed via `/api/env-status` without revealing token values
