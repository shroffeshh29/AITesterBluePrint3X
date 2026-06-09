# Objective: Linear-1

**Project Codename:** Linear-1

**Status:** Blueprint Approved — Ready for Phase 2: Link

**Framework:** BLAST (B-L-A-S-T)

---

## Description
A daily automation that reads Jira Cloud issues and generates a formatted digest report, delivered as a local file.

## Desired Outcome (North Star)
Fully automated daily Jira digest report delivered as a file every morning at 9:00 AM, with zero manual input, deterministic categorization, and silent skipping when no changes occurred.

## Integrations
- **Jira Cloud** (`https://shroffeshhh.atlassian.net`) — Source of truth, read-only access
- **Local File System** — Report delivery destination
- **Windows Task Scheduler** — Execution trigger (Phase 5)

## Source of Truth
- **Primary:** Jira Cloud REST API v3
- **No local database** for MVP

## Delivery Payload
- **Format:** Markdown file (`.md`) with clean, professional formatting
- **Location:** `reports/` directory (created relative to project root)
- **Naming:** `linear1_digest_YYYYMMDD_HHMMSS.md`
- **Fallback:** If file write fails, log error to `progress.md`

## Behavioral Rules
1. **Schedule:** Generate daily at 09:00 local time
2. **Tone:** Professional, concise, scannable
3. **Skip Condition:** Do not generate report if no issue status changes in last 24 hours
4. **Privacy:** Only include issues from configured project key(s) / assignees
5. **Failure Mode:** Fail silently — log error, do not crash or alert
6. **Deterministic Logic:** All categorization (Done Yesterday / In Progress / Blocked) uses strict JQL queries, no LLM guessing

---

## Next Step
Phase 2: Link — Verify Jira API connectivity and credentials.
