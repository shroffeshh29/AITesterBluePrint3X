# Gemini.md — Project Constitution

## Project: Linear-2 (Jira Test Plan Creator + React Dashboard)

---

## Data Schemas

### Input Schema (Jira Query Result)
```json
{
  "issues": [
    {
      "key": "PROJ-123",
      "fields": {
        "summary": "Fix login bug",
        "status": { "name": "Done" },
        "assignee": { "displayName": "John Doe", "emailAddress": "john@company.com" },
        "updated": "2026-06-07T14:30:00.000+0000",
        "priority": { "name": "High" },
        "issuetype": { "name": "Story" }
      }
    }
  ]
}
```

### JQL Definitions
| Category | JQL Query |
|----------|-----------|
| **Done Yesterday** | `status changed TO Done DURING ('YYYY-MM-DD', now())` |
| **In Progress** | `status = 'In Progress'` |
| **In Review** | `status = 'In Review'` |
| **Base Filter** | `project = {PROJECT_KEY} AND assignee = currentUser()` |

### Jira Status Reality Check
- **Available statuses on this instance:** `To Do`, `In Progress`, `In Review`, `Done`
- **`Blocked` was removed** per user decision — digest uses `In Review` instead.

### Output Schema (Markdown Report File)
```markdown
# Linear-1 Daily Digest — 2026-06-08

## Done Yesterday
- **[PROJ-123]** Fix login bug *(High)* — John Doe

## In Progress
- **[PROJ-124]** Add auth middleware *(Medium)* — John Doe

## In Review
- **[PROJ-125]** Update API documentation *(Low)* — John Doe

---
*Generated at 09:00:00 | Source: Jira Cloud*
```

### Report File Naming
```
reports/linear1_digest_YYYYMMDD_HHMMSS.md
```

---

## Linear-2: Test Plan Creator Schemas

### Test Plan Input Schema
```json
{
  "projectKey": "DA",
  "testPlanName": "Sprint 23 Test Plan",
  "description": "End-to-end test plan for sprint 23 features",
  "testCases": [
    {
      "summary": "Verify login with valid credentials",
      "description": "User should be able to log in with valid email and password",
      "priority": "High",
      "steps": [
        "Navigate to login page",
        "Enter valid email",
        "Enter valid password",
        "Click Sign In"
      ],
      "expectedResult": "User is redirected to dashboard"
    }
  ],
  "assignee": "shroffeshhh@gmail.com",
  "labels": ["test-plan", "sprint-23"]
}
```

### Test Plan Output Schema (Jira Issues Created)
```json
{
  "testPlanIssue": {
    "key": "DA-42",
    "summary": "Sprint 23 Test Plan",
    "issuetype": "Task"
  },
  "testCaseIssues": [
    {
      "key": "DA-43",
      "summary": "Verify login with valid credentials",
      "parent": "DA-42"
    }
  ],
  "reportUrl": "https://shroffeshhh.atlassian.net/browse/DA-42"
}
```

### React App API Schema
```json
{
  "GET /api/projects": ["DA", "LINEAR"],
  "GET /api/issues?project=DA": { "issues": [...] },
  "POST /api/test-plan": { "success": true, "testPlanKey": "DA-42", "testCaseCount": 5 },
  "GET /api/test-plans": [ { "key": "DA-42", "name": "Sprint 23 Test Plan" } ],
  "POST /api/ai/generate-test-cases": { "success": true, "testCases": [...], "count": 5 },
  "POST /api/ai/generate-description": { "success": true, "description": "..." },
  "POST /api/parse-jira-ids": { "success": true, "jiraIds": ["DA-123"], "count": 1 },
  "POST /api/jira-issue-details": { "success": true, "issue": { "key": "DA-123", "summary": "..." } },
  "POST /api/auto-generate-test-plan": { "success": true, "issueKey": "DA-123", "testPlanKey": "DA-42", "testCaseCount": 5 }
}
```

---

## Behavioral Rules

### Linear-1 Rules
1. **Delivery Window:** Reports generate daily at 09:00 local time.
2. **Deduplication:** Do not post if no issues changed status in the last 24 hours.
3. **Privacy:** Only include issues assigned to configured team members.
4. **Failure Mode:** If report generation fails, write fallback error to `.tmp/linear1_error.log`.
5. **Tone:** Professional, concise, scannable. No emojis unless explicitly requested.
6. **Deterministic Logic:** All categorization uses strict JQL queries, no LLM guessing.

### Linear-2 Rules
1. **Auto-Generate:** Test plans can be created from templates with one click.
2. **Project Scoping:** All operations are scoped to a selected Jira project.
3. **Test Case Linking:** Test cases are created as sub-tasks of the parent Test Plan issue.
4. **Validation:** Required fields: projectKey, testPlanName, at least one test case.
5. **Idempotency:** Creating the same test plan name twice should create a new issue (Jira default behavior).
6. **Lightweight:** React app must load in under 2 seconds; no heavy frameworks.

---

## Architectural Invariants

1. **3-Layer Separation:**
   - `architecture/` → SOPs and technical specs (Markdown)
   - `navigation/` → Decision/routing logic (JavaScript orchestrator)
   - `tools/` → Deterministic Node.js scripts (atomic, tested)
   - `jira-test-plan-app/` → React app + Express proxy (Layer 3 extension)

2. **Data-First:** No tool code is written until the payload shape is confirmed in this file.

3. **Environment Security:**
   - All tokens stored in `.env`
   - No secrets in code or logs
   - Express proxy must not expose `.env` contents

4. **Deterministic Logic:**
   - LLM is only used for formatting/refinement
   - All business logic (JQL, transitions, categorization) is deterministic JavaScript
   - Test plan generation is deterministic based on template + user input

5. **React App Architecture:**
   - `client/` → Vite React SPA (UI Layer)
   - `server/` → Express proxy (API Layer, reads `.env`)
   - Communication: REST JSON over localhost

---

## Maintenance Log

| Date | Change | Reason |
|------|--------|--------|
| 2026-06-08 | Created gemini.md | Project initialization per BLAST Protocol 0 |
| 2026-06-08 | Removed `Blocked` status, added `In Review` | Jira instance reality check (Phase 2 Link) |
| 2026-06-08 | Built `tools/generate_digest.js` | Phase 3 Architect complete |
| 2026-06-08 | Registered Windows Task Scheduler `Linear1_DailyDigest` | Phase 5 Trigger complete |
| 2026-06-09 | Added Linear-2 schemas and rules | Phase 1 Blueprint for Test Plan Creator |
| 2026-06-09 | Verified Jira API for issue creation | Phase 2 Link handshake |
| 2026-06-09 | Built `jira-test-plan-app/` React + Express | Phase 3 Architect complete |
| 2026-06-09 | Finalized UI and deployed | Phase 4-5 Stylize + Trigger complete |
| 2026-06-09 | Server running live on localhost:3001 | Express serving static build + API |
| 2026-06-09 | Final E2E test: DA-18 with 3 test cases | Full stack verification passed |
| 2026-06-09 | Integrated Groq AI (gsk_E6K7...) | AI test case + description generation |
| 2026-06-09 | UI Redesign v2.0 — Dark theme, Settings panel, Generate/Settings toggle | Matching reference images |
| 2026-06-09 | Added localStorage credential storage + server .env fallback | User can override .env from browser |
| 2026-06-09 | Added `/api/env-status` endpoint | Server .env status visible in Settings |
| 2026-06-09 | Added `/api/parse-jira-ids` endpoint | Extract Jira IDs from markdown content |
| 2026-06-09 | Added `/api/jira-issue-details` endpoint | Fetch Jira issue details by key |
| 2026-06-09 | Added `/api/auto-generate-test-plan` endpoint | Auto-generate test plans from Jira issues |
| 2026-06-09 | Added `JiraIdUploader.jsx` component | UI for parsing Jira IDs and auto-generating test plans |
| 2026-06-09 | Verified auto-generate: DA-32 created with 5 test cases from DA-28 | End-to-end flow working |

