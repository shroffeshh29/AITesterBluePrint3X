# Task Plan: Linear-1 (Jira Daily Digest) + Linear-2 (Test Plan Creator)

## Phase 0: Initialization
- [x] Create task_plan.md
- [x] Create findings.md
- [x] Create progress.md
- [x] Create gemini.md (Project Constitution)
- [x] Initialize Linear-2 project memory (2026-06-09)

## Phase 1: Blueprint (B)
### Linear-1
- [x] Discovery Questions answered
- [x] Define JSON Data Schema in gemini.md
- [x] Research GitHub repos / resources (existing jira_toolkit)
- [x] Approve Blueprint

**Approved Blueprint — Linear-1:**
- **Project:** Linear-1 (Jira Daily Digest)
- **North Star:** Auto-generate daily Jira digest report as a Markdown file at 09:00
- **Integrations:** Jira Cloud (`shroffeshhh.atlassian.net`), local filesystem, Task Scheduler
- **Source of Truth:** Jira Cloud REST API v3
- **Delivery:** `reports/linear1_digest_YYYYMMDD_HHMMSS.md`
- **Behavioral Rules:** Daily at 9 AM, skip if no changes, professional tone, fail silently

### Linear-2
- [x] Discovery Questions answered
  - **North Star:** Automatically create Jira test plans and test cases via a lightweight React UI
  - **Integrations:** Jira Cloud (`shroffeshhh.atlassian.net`), React frontend, Express proxy
  - **Source of Truth:** Jira Cloud REST API v3
  - **Delivery:** React web app running locally on `http://localhost:5173`
  - **Behavioral Rules:** One-click test plan creation, auto-link test cases as sub-tasks, project-scoped
- [x] Define JSON Data Schema in gemini.md (Test Plan Input/Output)
- [x] Research existing Jira issue creation patterns (reused `node_client.js`)
- [x] Approve Blueprint

**Approved Blueprint — Linear-2:**
- **Project:** Linear-2 (Jira Test Plan Creator)
- **North Star:** Web-based tool to auto-generate structured test plans in Jira
- **Integrations:** Jira Cloud (`shroffeshhh.atlassian.net`), local Express proxy, Vite React
- **Source of Truth:** Jira Cloud REST API v3
- **Delivery:** Lightweight React app (`jira-test-plan-app/`) served via Vite dev server
- **Behavioral Rules:** Project-scoped, auto-link test cases, validate required fields, fail with visible error

## Phase 2: Link (L)
### Linear-1
- [x] Verify Jira API credentials (read-only handshake) — **PASS**
- [x] Test JQL queries: Done Yesterday, In Progress — **PASS**
- [x] Build handshake script in `tools/verify_jira.js` — **PASS**
- [x] Confirm report directory creation
- [x] Resolve missing `Blocked` status (user decision: removed)

### Linear-2
- [x] Verify Jira API credentials (write handshake: create + delete test issue) — **PASS**
- [x] Test issue creation via `POST /rest/api/3/issue` — **PASS**
- [x] Test sub-task creation and linking — **PASS**
- [x] Build handshake script in `tools/verify_test_plan_api.js` — **PASS**
- [x] Confirm project `DA` exists and is writable

### Link Verification Results — Linear-2
- **Connected as:** Eshhh Shroff (shroffeshhh@gmail.com)
- **Writable project:** `DA` (Demo Automation)
- **Issue creation:** Working via `POST /rest/api/3/issue`
- **Subtask creation:** Working via `POST /rest/api/3/issue` with `parent` field
- **Available issue types:** `Task`, `Story`, `Bug`, `Subtask`
- **Test Plan approach:** Create parent `Task` + child `Subtask` issues

## Phase 3: Architect (A)
### Linear-1
- [x] Write architecture SOP: `architecture/sop_linear1_digest.md`
- [x] Build deterministic tool: `tools/generate_digest.js`
- [x] End-to-end test passed (skip logic verified)

### Linear-2
- [x] Write architecture SOP: `architecture/sop_linear2_test_plan.md`
- [x] Build Express proxy server: `jira-test-plan-app/server/server.js`
- [x] Build React client: `jira-test-plan-app/client/`
- [x] End-to-end test passed (create test plan + test cases in Jira)

### Architecture Summary — Linear-2
- **Layer 1 (SOP):** `architecture/sop_linear2_test_plan.md` defines API routes, payload shapes, edge cases
- **Layer 2 (Navigation):** Express proxy routes requests and handles Jira auth
- **Layer 3 (Tools):** `jira-test-plan-app/server/jira_proxy.js` — deterministic Jira API wrapper
- **UI Layer:** React components: `ProjectSelector`, `TestPlanForm`, `TestCaseList`, `StatusBanner`

## Phase 4: Stylize (S)
### Linear-1
- [x] Payload Refinement: Markdown report format is clean, professional, scannable
- [x] Report includes timestamp, source attribution, and issue counts
- [x] Feedback: Report structure confirmed by user (file delivery, daily at 9 AM)

### Linear-2
- [x] UI Design: Clean, lightweight, responsive layout
- [x] Color scheme: Professional blue/gray, minimal distractions
- [x] Feedback: Toast notifications for success/error states
- [x] Form validation: Inline error messages, required field indicators
- [x] Test plan preview: Show summary before creation

## Phase 5: Trigger (T)
### Linear-1
- [x] Set up Windows Task Scheduler for daily 09:00 execution — **DONE**
- [x] Document maintenance log in `gemini.md` — **DONE**
- [x] Finalize project — **DONE**

### Linear-2
- [x] Create `package.json` scripts for `dev`, `build`, `start`
- [x] Document setup instructions in `jira-test-plan-app/README.md`
- [x] Update `gemini.md` maintenance log
- [x] Finalize project — **DONE**

### Trigger Details — Linear-1
- **Task Name:** `Linear1_DailyDigest`
- **Schedule:** Daily at 09:00
- **Action:** `node.exe tools/generate_digest.js`
- **Working Directory:** `C:\Users\Admin\OneDrive\Desktop\AI3xBluePrintTester`
- **Status:** Ready

### Trigger Details — Linear-2
- **App Location:** `jira-test-plan-app/`
- **Start Command:** `npm run dev` (starts Express + Vite concurrently)
- **Access URL:** `http://localhost:5173`
- **API Proxy:** `http://localhost:3001/api`
- **Status:** Ready

---

## Goals
### Linear-1
1. Fully automated daily Jira digest reports
2. Zero manual input from team
3. Reliable file delivery with fallback logging

### Linear-2
1. One-click test plan creation from the browser
2. Auto-structured test cases in Jira
3. Project-scoped, safe, and validated
4. Extremely lightweight and fast

## Constraints
- Read-only Jira access for Linear-1 MVP
- Write access for Linear-2 (test plan creation)
- No local database
- Must fail gracefully with visible error messages
- Node.js runtime (Python unavailable)
- React app must be lightweight (< 2s load)

## Checklist
- [x] Schema approved
- [x] All integrations verified
- [x] Tools built and tested
- [x] Automation trigger configured
- [x] Documentation complete
- [x] React app built and tested
- [x] Final version delivered
- [x] All BLAST phases completed for Linear-2
- [x] Server running live on localhost:3001
- [x] React app served statically from Express
- [x] Final E2E test passed: DA-18 created with 3 test cases
- [x] Groq AI integration: test case generation via `/api/ai/generate-test-cases`
- [x] Groq AI integration: description generation via `/api/ai/generate-description`
- [x] AI component added to React UI: `AiGenerator.jsx`
- [x] UI Redesign v2.0: Dark theme matching reference images
- [x] Settings panel with localStorage + server .env fallback
- [x] Header with Generate/Settings toggle buttons
- [x] Server .env status endpoint with colored dots
- [x] Auto-generate from Jira IDs: Parse markdown, fetch details, create test plans
- [x] New endpoint `/api/parse-jira-ids` for extracting Jira IDs from markdown
- [x] New endpoint `/api/jira-issue-details` for fetching Jira issue details
- [x] New endpoint `/api/auto-generate-test-plan` for auto-generating test plans from Jira issues
