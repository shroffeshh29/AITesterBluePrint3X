# Jira Test Plan Generator Buddy

## Documentation

**Last Updated:** June 9, 2026

---

## What We Built

A **Jira Test Plan Generator** that auto-creates test cases from Jira tickets using AI. No more manual test writing for every sprint.

### How It Works
1. You paste Jira ticket IDs (like `LINEAR-1`, `LINEAR-2`)
2. The AI reads those tickets and understands what they are about
3. The AI automatically writes 5 test cases per ticket
4. The app creates a Jira Task + all Subtasks in one click

---

## What is Groq?

**Groq** is a fast AI service that runs powerful language models like `Llama`. It answers questions through code in under 1 second.

**In our app:**
- You give it a Jira ticket description (e.g., "Build login page")
- Groq thinks and writes 5 complete test cases
- Each test case has: Summary, Priority, Steps, Expected Result
- The app then creates these as Jira subtasks automatically

**Example:**
- **Input:** `LINEAR-1 — Build AI triage system`
- **Groq output:** 5 test cases like:
  - "Verify AI categorizes bug tickets correctly"
  - "Check AI assigns tickets to the right team"
  - "Test AI handles unknown ticket types"
  - "Verify AI updates ticket status automatically"
  - "Check AI response time under 2 seconds"

---

## What is the AI Agent?

The **AI Agent** is our software that connects everything together:

1. **Reads your Jira tickets** — fetches real ticket details from Jira
2. **Sends them to Groq** — asks the AI to write test cases
3. **Receives test cases** — gets back structured test data
4. **Creates them in Jira** — makes Jira Task + Subtasks without you typing anything

**You do:** Paste Jira IDs and click one button
**The AI Agent does:** Everything else

---

## How BLAST Framework Helped

**BLAST** stands for: **B**lueprint, **L**ink, **A**rchitect, **S**tylize, **T**rigger

It stopped us from wasting effort by forcing us to:

| Phase | What We Did | Why It Helped |
|-------|-------------|---------------|
| **Blueprint** | Wrote `gemini.md` with rules and schemas | Knew exactly what to build before coding |
| **Link** | Tested Jira API + Groq API connections first | Proved both services worked before building UI |
| **Architect** | Built server routes + React app | Solid foundation with Express + Vite |
| **Stylize** | Applied dark theme (#0f0f1a background) | Clean, modern UI matching reference images |
| **Trigger** | Deployed with build scripts | One-click launch from any terminal |

**Without BLAST:** We might have built 5 disconnected UI cards, had redundant fields, and wasted time on features that don't work together.

**With BLAST:** We built a unified 4-step wizard (Choose → Input → Review → Create) that flows perfectly.

---

## Key Problems Solved

### 1. Jira Subtask Type Bug
**Problem:** Jira projects use different subtask names (`Subtask` vs `Sub-task`)
**Solution:** Our `jira_proxy.js` auto-detects the correct subtask type per project by calling the Jira API

### 2. AI Response Format
**Problem:** Groq sometimes returns text instead of structured data
**Solution:** We force JSON-only output with strict prompt engineering

### 3. Credential Management
**Problem:** Jira tokens and API keys need to stay secret
**Solution:** Server-side `.env` file (never exposed to browser), with optional browser override in Settings

### 4. Disconnected UI
**Problem:** Old design had 5 separate cards that didn't connect
**Solution:** Unified 4-step wizard with one flow and clear progress

---

## Tech Stack

| Layer | Technology | Purpose |
|-------|-----------|---------|
| **AI Engine** | Groq API (`llama-3.3-70b-versatile`) | Writes test cases |
| **Backend** | Node.js + Express | API routes + Jira proxy |
| **Frontend** | React + Vite | Unified 4-step wizard UI |
| **Styling** | CSS | Dark theme (#0f0f1a, #1a1a2e, #6366f1) |
| **Data** | Jira REST API | Fetch tickets + create issues |
| **Storage** | Browser localStorage | Save settings |

---

## How to Use It

### Step 1: Start the Server
```bash
cd jiraTestPlan_generatorBuddy/server
node server.js
```

### Step 2: Open the App
Go to `http://localhost:3001`

### Step 3: Choose Your Method
- **From Jira IDs** — Paste ticket IDs, auto-generate tests
- **AI Generate** — Describe a feature, AI writes tests
- **Manual** — Write your own tests

### Step 4: Create in Jira
Click the purple button and watch Jira populate with tasks.

---

## API Endpoints

| Endpoint | What It Does |
|----------|-------------|
| `GET /api/health` | Check if server is alive |
| `GET /api/projects` | List your Jira projects |
| `POST /api/test-plan` | Create a test plan manually |
| `POST /api/ai/generate-test-cases` | AI writes tests from description |
| `POST /api/ai/generate-description` | AI writes ticket description |
| `POST /api/parse-jira-ids` | Extract IDs from markdown text |
| `POST /api/jira-issue-details` | Fetch details for multiple Jira IDs |
| `POST /api/auto-generate-test-plan` | Full pipeline: IDs → AI → Jira |
| `GET /api/env-status` | Check if server credentials are set |

---

## Test Results

Successfully tested end-to-end:
- **LINEAR-1** through **LINEAR-5** — Auto-generated test plans with 5 test cases each
- Created Jira Tasks + 15 Subtasks per project
- Verified subtask linking and descriptions in Jira

---

## What We Did (Timeline)

1. Created `jiraTestPlan_generatorBuddy/` with server/ and client/
2. Built Express API with all endpoints
3. Built `jira_proxy.js` with dynamic subtask detection
4. Built `groq_proxy.js` with strict JSON output
5. Redesigned React app to unified 4-step wizard
6. Added Settings panel with localStorage persistence
7. Built auto-generate pipeline from Jira IDs
8. Applied dark theme UI
9. Created comprehensive documentation
10. Updated BLAST framework docs (`gemini.md`, `task_plan.md`, `progress.md`, `findings.md`)
11. Verified end-to-end testing with real Jira tickets

---

## Files You Need

- `jiraTestPlan_generatorBuddy/server/server.js` — Express API
- `jiraTestPlan_generatorBuddy/server/jira_proxy.js` — Jira API wrapper
- `jiraTestPlan_generatorBuddy/server/groq_proxy.js` — Groq AI wrapper
- `jiraTestPlan_generatorBuddy/client/src/App.jsx` — React UI
- `jiraTestPlan_generatorBuddy/client/src/index.css` — Dark theme
- `jira_toolkit/.env` — Jira + Groq credentials
- `Blast_Framework/gemini.md` — Project Constitution
- `Blast_Framework/task_plan.md` — B.L.A.S.T. checklist
- `Blast_Framework/progress.md` — Daily work log
- `Blast_Framework/findings.md` — Research notes

---

## Next Steps

- Use for upcoming sprint planning
- Add more Jira projects (DA, LINEAR)
- Expand AI prompts for regression testing

---

*Built with BLAST framework, powered by Groq AI, deployed via Node.js + React.*
