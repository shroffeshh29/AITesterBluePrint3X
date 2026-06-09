# User Prompts — JiraTestPlan GeneratorBuddy

## Prompt 1: Create Jira Connection + Test Plan Creator

> **User:**
> "Please create the jira conenction as well the test plan creator automatically. Do not use the skill, use your native test plan that you already know. I have also added a .env file there. You will find all the variables, Use that.
>
> Create a very lightweight react application and when you are done follow the blast framework properly each and every step and design it, and then create a final version, Make sure that you keep updating your findings, you keep updating your gemini.md file, make sure you updating your progress and make sure you are updating the task_plan.md also. Follow Blast.md file"

**Actions Taken:**
- Read existing BLAST Framework files
- Analyzed `.env` file with Jira credentials
- Created lightweight React app with Vite
- Built Express proxy server
- Created Jira API connection and test plan generation
- Updated all BLAST framework files continuously
- Created `gemini.md`, `task_plan.md`, `progress.md`, `findings.md`

---

## Prompt 2: Start the Application

> **User:**
> "Do it"

**Actions Taken:**
- Started Express server on port 3001
- Started React client on port 5173
- Verified all endpoints working
- Created end-to-end test plan in Jira (DA-18)
- Verified server serving static build correctly

---

## Prompt 3: How to Use Groq Key?

> **User:**
> "How to use groq key?"

**Actions Taken:**
- Explained Groq API key setup:
  - Get key from `https://console.groq.com/keys`
  - Add `GROQ_API_KEY=gsk_...` to `.env`
  - Showed Node.js SDK and REST API examples
  - Listed available models (llama-3.3-70b, mixtral-8x7b, gemma2-9b)
- Asked user what they wanted to do with it

---

## Prompt 4: User Added Groq Key

> **User:**
> "I hava addded groq key"

**Actions Taken:**
- Verified Groq key was in `.env` file
- Created `groq_proxy.js` for AI integration
- Added AI endpoints:
  - `POST /api/ai/generate-test-cases`
  - `POST /api/ai/generate-description`
- Created `AiGenerator.jsx` UI component
- Integrated AI into React app
- Updated all BLAST framework docs
- Tested: Generated 3 test cases for login feature
- Updated design with AI panel

---

## Prompt 5: Give Example of Usage

> **User:**
> "Give me a example how to use this test plam generator"

**Actions Taken:**
- Created comprehensive step-by-step example:
  - Feature: "User Password Reset"
  - Step 1: Open app at `http://localhost:3001`
  - Step 2: Use AI to generate test cases
  - Step 3: Fill project (DA), name, description
  - Step 4: Review generated test cases
  - Step 5: Create in Jira
  - Step 6: View result in Jira
- Also provided manual mode example

---

## Prompt 6: UI Should Look Like Reference Images

> **User:**
> "It should look like this [Image 1]"
>
> *(Image showed: Dark theme UI with header "Jira → Test Plan Generator", Settings panel with credential fields, Generate/Settings toggle buttons, Server .env status section)*

**Actions Taken:**
- Analyzed reference images
- Completely redesigned React app:
  - Dark theme (#0f0f1a background, #1a1a2e cards)
  - Header with logo icon, title, subtitle, Generate/Settings toggle
  - Settings panel with 4 input fields + server status
  - localStorage credential storage
  - Server `.env` status with colored dots
  - Updated footer
- Updated server to support POST credentials
- Updated all components with new styles
- Rebuilt and tested
- Updated all BLAST framework docs

---

## Prompt 7: More Reference Images

> **User:**
> "[Image 1] [Image 2]"
>
> *(Image 1 showed: Settings panel with filled credentials and "Save settings" button)*
> *(Image 2 showed: Generate view with "Generate Test Plan" button and issue key input)*

**Actions Taken:**
- Refined UI to match second reference image
- Updated server to support POST with credentials
- Added proper `.env` path resolution in new structure
- Updated `jira_proxy.js` to support dynamic credentials
- Rebuilt and verified

---

## Prompt 8: Auto-Generate from Jira IDs in MD File

> **User:**
> "Do one thing, I will be giving u the jira Ids in an md file, I will mention all the jira IDs, I want u to be taking all the Jira ids and create a test plan for each jira ID"

**Actions Taken:**
- Created new feature for parsing Jira IDs from markdown:
  - `POST /api/parse-jira-ids` — Extract IDs using regex
  - `POST /api/jira-issue-details` — Fetch issue details
  - `POST /api/auto-generate-test-plan` — Auto-generate test plan
- Updated `jira_proxy.js` with `getIssue()` and `getIssueDetails()` methods
- Created `JiraIdUploader.jsx` component:
  - Paste markdown input
  - Parse and display Jira IDs
  - Fetch issue details
  - Select/deselect issues
  - Auto-generate test plans with AI
- Integrated into App.jsx
- Updated all BLAST framework docs
- Tested: Created DA-32 with 5 test cases from DA-28

---

## Prompt 9: Reorganize Files

> **User:**
> "Now arrange all the files in a proper folder, name it as jiraTestPlan_generatorBuddy"

**Actions Taken:**
- Created new folder structure:
  ```
  jiraTestPlan_generatorBuddy/
  ├── server/
  │   ├── server.js
  │   ├── jira_proxy.js
  │   ├── groq_proxy.js
  │   └── package.json
  ├── client/
  │   ├── package.json
  │   ├── vite.config.js
  │   ├── index.html
  │   └── src/
  │       ├── main.jsx
  │       ├── App.jsx
  │       ├── index.css
  │       └── components/
  │           ├── ProjectSelector.jsx
  │           ├── TestPlanForm.jsx
  │           ├── TestCaseList.jsx
  │           ├── TestCaseItem.jsx
  │           ├── StatusBanner.jsx
  │           ├── AiGenerator.jsx
  │           └── JiraIdUploader.jsx
  ├── .env.example
  └── README.md
  ```
- Updated all `.env` paths from `../../jira_toolkit/.env` to `../.env`
- Updated server console messages
- Updated HTML title

---

## Prompt 10: Create Prompt History File

> **User:**
> "Create a file in which write all the prompts that I have given till now"

**Actions Taken:**
- Created this file (`Prompts.md`)
- Documented all 10 prompts with context
- Included actions taken for each prompt

---

## Summary of All Features Built

1. ✅ Jira Cloud API connection
2. ✅ Test plan creation (Task + Subtasks)
3. ✅ Lightweight React app (Vite + Express)
4. ✅ Dark theme UI (matches reference images)
5. ✅ Settings panel with localStorage + server fallback
6. ✅ Groq AI integration (test case generation)
7. ✅ AI description generation
8. ✅ Auto-generate test plans from Jira IDs in markdown
9. ✅ File structure: `jiraTestPlan_generatorBuddy/`
10. ✅ BLAST Framework documentation (gemini.md, task_plan.md, progress.md, findings.md)

---

## Files Created/Modified

- `jiraTestPlan_generatorBuddy/server/server.js`
- `jiraTestPlan_generatorBuddy/server/jira_proxy.js`
- `jiraTestPlan_generatorBuddy/server/groq_proxy.js`
- `jiraTestPlan_generatorBuddy/server/package.json`
- `jiraTestPlan_generatorBuddy/client/package.json`
- `jiraTestPlan_generatorBuddy/client/vite.config.js`
- `jiraTestPlan_generatorBuddy/client/index.html`
- `jiraTestPlan_generatorBuddy/client/src/main.jsx`
- `jiraTestPlan_generatorBuddy/client/src/App.jsx`
- `jiraTestPlan_generatorBuddy/client/src/index.css`
- `jiraTestPlan_generatorBuddy/client/src/components/ProjectSelector.jsx`
- `jiraTestPlan_generatorBuddy/client/src/components/TestPlanForm.jsx`
- `jiraTestPlan_generatorBuddy/client/src/components/TestCaseList.jsx`
- `jiraTestPlan_generatorBuddy/client/src/components/TestCaseItem.jsx`
- `jiraTestPlan_generatorBuddy/client/src/components/StatusBanner.jsx`
- `jiraTestPlan_generatorBuddy/client/src/components/AiGenerator.jsx`
- `jiraTestPlan_generatorBuddy/client/src/components/JiraIdUploader.jsx`
- `Blast_Framework/gemini.md`
- `Blast_Framework/task_plan.md`
- `Blast_Framework/progress.md`
- `Blast_Framework/findings.md`
- `Prompts.md` (this file)

---

*Generated: 2026-06-09*
*Project: JiraTestPlan GeneratorBuddy*
*Framework: B.L.A.S.T. (Blueprint, Link, Architect, Stylize, Trigger)*
