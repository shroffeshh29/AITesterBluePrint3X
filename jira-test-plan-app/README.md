# Linear-2: Jira Test Plan Creator

A lightweight React application that connects to Jira Cloud and automatically creates structured test plans (parent Task issues) with linked test cases (Sub-task issues).

## Prerequisites

- Node.js v18+ (Node.js v24.15.0 confirmed working)
- Valid Jira Cloud credentials in `jira_toolkit/.env`
- Writable Jira project (e.g., `DA`)

## Setup

1. **Install dependencies** (run from `jira-test-plan-app/`):
   ```bash
   npm run install:all
   ```
   This installs server + client dependencies.

2. **Verify your `.env` file** exists at:
   ```
   jira_toolkit/.env
   ```
   It must contain:
   ```
   JIRA_BASE_URL=https://shroffeshhh.atlassian.net
   JIRA_EMAIL=shroffeshhh@gmail.com
   JIRA_API_TOKEN=ATATT3xFfGF...
   ```

3. **Start the application**:
   ```bash
   npm run dev
   ```
   This starts:
   - Express proxy on `http://localhost:3001`
   - React dev server on `http://localhost:5173`

4. **Open the app** in your browser:
   ```
   http://localhost:5173
   ```

## Architecture

```
client/          Vite React SPA (UI)
  src/
    App.jsx              Main layout + state
    components/
      ProjectSelector.jsx   Dropdown of Jira projects
      TestPlanForm.jsx      Name, description, assignee
      TestCaseList.jsx      Manage list of test cases
      TestCaseItem.jsx      Single test case editor
      StatusBanner.jsx      Success/error toasts
server/          Express proxy (API layer)
  server.js            Express routes
  jira_proxy.js        Jira API wrapper
```

## API Endpoints

| Method | Endpoint | Description |
|--------|----------|-------------|
| GET | `/api/health` | Check Jira connectivity |
| GET | `/api/projects` | List accessible projects |
| GET | `/api/issues?project=KEY` | List issues in a project |
| POST | `/api/test-plan` | Create test plan + test cases |
| GET | `/api/test-plans?project=KEY` | List existing test plans |

## How It Works

1. **Select a Jira Project** from the dropdown (fetched live from your Jira instance).
2. **Fill Test Plan Details**: name, description, assignee, labels.
3. **Add Test Cases**: each test case includes summary, priority, description, steps, and expected result.
4. **Click "Create Test Plan in Jira"**: the Express proxy authenticates with your `.env` token and creates:
   - One **Task** issue (the Test Plan)
   - One **Sub-task** per test case, linked to the parent Task
5. **Get a success toast** with a direct link to the new Jira issue.

## Data Flow

```
Browser (React) → Express (localhost:3001) → Jira Cloud API
```

Your API token never leaves the server. The React app only talks to the local Express proxy.

## Troubleshooting

| Problem | Solution |
|---------|----------|
| "Failed to load Jira projects" | Make sure the Express server is running on port 3001 |
| "Missing Jira credentials" | Check `jira_toolkit/.env` is present and filled in |
| CORS errors | Express already enables CORS for `localhost:5173` |
| "Cannot create Sub-task" | Ensure the target project has the Sub-task issue type enabled |

## BLAST Framework Compliance

- **B (Blueprint):** Data schemas defined in `gemini.md`
- **L (Link):** `tools/verify_test_plan_api.js` confirms write access
- **A (Architect):** 3-layer separation (SOP, proxy, React UI)
- **S (Stylize):** Clean, lightweight, responsive design
- **T (Trigger):** `npm run dev` starts the full stack

## Maintenance

See `gemini.md` in `Blast_Framework/` for the full maintenance log.
