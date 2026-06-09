# SOP: Linear-1 Daily Digest Generation

## Document Info
- **SOP ID:** ARCH-L1-001
- **Version:** 1.0
- **Layer:** Architecture (Layer 1)
- **Owner:** Linear-1 System
- **Last Updated:** 2026-06-08

---

## 1. Goal
Generate a deterministic, daily Markdown digest of Jira issues assigned to the current user, categorized by status changes and current state.

## 2. Inputs
| Input | Source | Format | Constraints |
|-------|--------|--------|-------------|
| Jira credentials | `jira_toolkit/.env` | env vars | Must be present and valid |
| Current date | System clock | ISO 8601 | Local timezone |
| Issue data | Jira Cloud REST API v3 | JSON | Read-only access |

## 3. Tool Logic

### 3.1 Execution Flow
```
START
  ├─ Load .env credentials
  ├─ Verify Jira API health (reuse verify_jira.js logic)
  ├─ Calculate date boundaries (yesterday 00:00 → today 00:00)
  ├─ Execute JQL queries:
  │   ├─ Done Yesterday
  │   ├─ In Progress
  │   └─ In Review
  ├─ Aggregate results
  ├─ IF total_issues == 0 → Log skip, EXIT
  ├─ Format Markdown report
  ├─ Write to reports/linear1_digest_YYYYMMDD_HHMMSS.md
  └─ Log success to progress.md
```

### 3.2 JQL Queries
| Category | JQL |
|----------|-----|
| Done Yesterday | `status changed TO Done DURING ('{date}', '{date} 23:59') AND assignee = currentUser()` |
| In Progress | `status = 'In Progress' AND assignee = currentUser()` |
| In Review | `status = 'In Review' AND assignee = currentUser()` |

> **Note:** `date` = yesterday's date in `YYYY-MM-DD` format.

### 3.3 Deduplication Rule
If **all three queries return zero issues**, do not generate a report. Write a skip entry to `.tmp/linear1_skip.log`.

### 3.4 Report Format
```markdown
# Linear-1 Daily Digest — {DATE}

## Done Yesterday
- **[KEY]** Summary *(Priority)* — Assignee

## In Progress
- **[KEY]** Summary *(Priority)* — Assignee

## In Review
- **[KEY]** Summary *(Priority)* — Assignee

---
*Generated at {TIME} | Source: Jira Cloud | {TOTAL} issues*
```

## 4. Edge Cases
| Case | Handling |
|------|----------|
| No issues at all | Skip report generation; log skip |
| Jira API unreachable | Fail silently; log error to `.tmp/linear1_error.log` |
| Missing priority field | Render as `(No Priority)` |
| Missing assignee | Render as `Unassigned` |
| Duplicate keys across queries | **Should not occur** due to mutually exclusive JQL statuses |

## 5. Outputs
| Output | Path | Format |
|--------|------|--------|
| Daily digest report | `reports/linear1_digest_YYYYMMDD_HHMMSS.md` | Markdown |
| Skip log | `.tmp/linear1_skip.log` | Text |
| Error log | `.tmp/linear1_error.log` | Text |

## 6. Change Log
| Date | Change | Author |
|------|--------|--------|
| 2026-06-08 | Initial SOP | BLAST Architect |
