# SOP: Linear-2 Test Plan Creator

## Document Info
- **SOP ID:** ARCH-L2-001
- **Version:** 1.0
- **Layer:** Architecture (Layer 1)
- **Owner:** Linear-2 System
- **Last Updated:** 2026-06-09

---

## 1. Goal
Provide a lightweight, browser-based tool to automatically create structured Jira test plans. Each test plan is a parent Task issue; each test case is a Sub-task linked to the parent.

## 2. Inputs
| Input | Source | Format | Constraints |
|-------|--------|--------|-------------|
| Jira credentials | `jira_toolkit/.env` | env vars | Must be present and valid |
| Project selection | User dropdown | string | Must be a writable project key |
| Test plan name | User text input | string | Required, max 255 chars |
| Test plan description | User textarea | string | Optional, ADF formatted |
| Test cases | User dynamic form | array | Required, min 1 test case |
| Assignee | User email input | string | Optional, must be valid email |
| Labels | User text input | string | Optional, comma-separated |

## 3. Tool Logic

### 3.1 Execution Flow
```
START
  ├─ User opens React app at http://localhost:5173
  ├─ React fetches GET /api/projects → populates dropdown
  ├─ User selects project, fills test plan form, adds test cases
  ├─ User clicks "Create Test Plan"
  ├─ React POST /api/test-plan with payload
  ├─ Express proxy:
  │   ├─ Load .env credentials
  │   ├─ Validate payload (projectKey, name, testCases)
  │   ├─ Create parent Task: POST /rest/api/3/issue
  │   ├─ FOR each test case:
  │   │   └─ Create Sub-task with parent = new Task key
  │   ├─ Return { success, testPlanKey, testCaseCount, url }
  │   └─ IF error → return { success: false, error }
  ├─ React shows success toast with Jira link
  └─ IF error → React shows error banner
```

### 3.2 API Routes
| Method | Route | Description | Payload |
|--------|-------|-------------|---------|
| GET | `/api/projects` | List accessible Jira projects | — |
| GET | `/api/issues?project=KEY` | List issues in project | query params |
| POST | `/api/test-plan` | Create test plan + test cases | JSON body |
| GET | `/api/test-plans?project=KEY` | List existing test plans | query params |

### 3.3 Jira Issue Creation
**Parent Task (Test Plan):**
```json
{
  "fields": {
    "project": { "key": "DA" },
    "summary": "Sprint 23 Test Plan",
    "issuetype": { "name": "Task" },
    "description": { "type": "doc", "version": 1, "content": [...] },
    "assignee": { "emailAddress": "..." },
    "labels": ["test-plan", "sprint-23"]
  }
}
```

**Child Subtask (Test Case):**
```json
{
  "fields": {
    "project": { "key": "DA" },
    "summary": "Verify login with valid credentials",
    "issuetype": { "name": "Subtask" },
    "parent": { "key": "DA-42" },
    "description": { "type": "doc", "version": 1, "content": [...] }
  }
}
```

### 3.4 Validation Rules
| Field | Rule | Error Message |
|-------|------|-------------|
| projectKey | Required, string | "Please select a Jira project" |
| testPlanName | Required, max 255 chars | "Test plan name is required" |
| testCases | Array, min length 1 | "Add at least one test case" |
| testCase.summary | Required per case | "Test case summary is required" |
| testCase.priority | One of: Low, Medium, High, Critical | "Invalid priority" |

## 4. Edge Cases
| Case | Handling |
|------|----------|
| Jira API unreachable | Express returns 500 with `{ error: 'Jira API unavailable' }` |
| Invalid project key | Jira returns 400; proxy forwards error message |
| Duplicate test plan name | Jira allows duplicates; we do not block them |
| Missing assignee | Issue created as Unassigned |
| Sub-task creation fails after parent created | Log error, return partial success with list of created vs failed |
| .env missing | Server refuses to start with clear console error |
| CORS blocked | Express explicitly enables CORS for `http://localhost:5173` |

## 5. Outputs
| Output | Path | Format |
|--------|------|--------|
| Test Plan Jira issue | Jira Cloud | Task issue |
| Test Case Jira issues | Jira Cloud | Sub-task issues |
| Success response | HTTP 200 | JSON |
| Error response | HTTP 4xx/5xx | JSON with `error` field |

## 6. React Component Map
| Component | File | Responsibility |
|-------------|------|---------------|
| App | `App.jsx` | Layout, state management, API calls |
| ProjectSelector | `ProjectSelector.jsx` | Dropdown to choose Jira project |
| TestPlanForm | `TestPlanForm.jsx` | Name, description, assignee, labels inputs |
| TestCaseList | `TestCaseList.jsx` | Dynamic add/remove/edit test cases |
| TestCaseItem | `TestCaseItem.jsx` | Single test case row (summary, priority, steps) |
| StatusBanner | `StatusBanner.jsx` | Success/error toast notifications |
| TestPlanPreview | `TestPlanPreview.jsx` | Read-only preview before creation |

## 7. Change Log
| Date | Change | Author |
|------|--------|--------|
| 2026-06-09 | Initial SOP | BLAST Architect |
