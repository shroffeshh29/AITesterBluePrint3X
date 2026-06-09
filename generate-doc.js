const docx = require('docx');
const fs = require('fs');

const { Document, Packer, Paragraph, TextRun, HeadingLevel, AlignmentType, Table, TableCell, TableRow, WidthType, BorderStyle } = docx;

const doc = new Document({
    sections: [{
        properties: {},
        children: [
            new Paragraph({
                text: 'Jira Test Plan Generator Buddy',
                heading: HeadingLevel.TITLE,
                alignment: AlignmentType.CENTER,
            }),
            new Paragraph({
                text: 'Documentation',
                heading: HeadingLevel.HEADING_1,
                alignment: AlignmentType.CENTER,
            }),
            new Paragraph({
                children: [
                    new TextRun({
                        text: 'Last Updated: June 9, 2026',
                        italics: true,
                    }),
                ],
                alignment: AlignmentType.CENTER,
            }),
            new Paragraph({ text: '' }),
            
            // What We Built
            new Paragraph({
                text: 'What We Built',
                heading: HeadingLevel.HEADING_1,
            }),
            new Paragraph({
                text: 'A Jira Test Plan Generator that auto-creates test cases from Jira tickets using AI. No more manual test writing for every sprint.',
            }),
            new Paragraph({
                text: 'How It Works',
                heading: HeadingLevel.HEADING_2,
            }),
            new Paragraph({
                text: '1. You paste Jira ticket IDs (like LINEAR-1, LINEAR-2)',
                bullet: { level: 0 },
            }),
            new Paragraph({
                text: '2. The AI reads those tickets and understands what they are about',
                bullet: { level: 0 },
            }),
            new Paragraph({
                text: '3. The AI automatically writes 5 test cases per ticket',
                bullet: { level: 0 },
            }),
            new Paragraph({
                text: '4. The app creates a Jira Task + all Subtasks in one click',
                bullet: { level: 0 },
            }),
            new Paragraph({ text: '' }),
            
            // What is Groq
            new Paragraph({
                text: 'What is Groq?',
                heading: HeadingLevel.HEADING_1,
            }),
            new Paragraph({
                text: 'Groq is a fast AI service that runs powerful language models like Llama. It answers questions through code in under 1 second.',
            }),
            new Paragraph({
                text: 'In our app:',
                heading: HeadingLevel.HEADING_2,
            }),
            new Paragraph({
                text: 'You give it a Jira ticket description (e.g., "Build login page")',
                bullet: { level: 0 },
            }),
            new Paragraph({
                text: 'Groq thinks and writes 5 complete test cases',
                bullet: { level: 0 },
            }),
            new Paragraph({
                text: 'Each test case has: Summary, Priority, Steps, Expected Result',
                bullet: { level: 0 },
            }),
            new Paragraph({
                text: 'The app then creates these as Jira subtasks automatically',
                bullet: { level: 0 },
            }),
            new Paragraph({
                text: 'Example:',
                heading: HeadingLevel.HEADING_2,
            }),
            new Paragraph({
                text: 'Input: LINEAR-1 — Build AI triage system',
            }),
            new Paragraph({
                text: 'Groq output: 5 test cases like:',
            }),
            new Paragraph({
                text: 'Verify AI categorizes bug tickets correctly',
                bullet: { level: 0 },
            }),
            new Paragraph({
                text: 'Check AI assigns tickets to the right team',
                bullet: { level: 0 },
            }),
            new Paragraph({
                text: 'Test AI handles unknown ticket types',
                bullet: { level: 0 },
            }),
            new Paragraph({
                text: 'Verify AI updates ticket status automatically',
                bullet: { level: 0 },
            }),
            new Paragraph({
                text: 'Check AI response time under 2 seconds',
                bullet: { level: 0 },
            }),
            new Paragraph({ text: '' }),
            
            // What is the AI Agent
            new Paragraph({
                text: 'What is the AI Agent?',
                heading: HeadingLevel.HEADING_1,
            }),
            new Paragraph({
                text: 'The AI Agent is our software that connects everything together:',
            }),
            new Paragraph({
                text: 'Reads your Jira tickets — fetches real ticket details from Jira',
                bullet: { level: 0 },
            }),
            new Paragraph({
                text: 'Sends them to Groq — asks the AI to write test cases',
                bullet: { level: 0 },
            }),
            new Paragraph({
                text: 'Receives test cases — gets back structured test data',
                bullet: { level: 0 },
            }),
            new Paragraph({
                text: 'Creates them in Jira — makes Jira Task + Subtasks without you typing anything',
                bullet: { level: 0 },
            }),
            new Paragraph({
                text: 'You do: Paste Jira IDs and click one button',
                bold: true,
            }),
            new Paragraph({
                text: 'The AI Agent does: Everything else',
                bold: true,
            }),
            new Paragraph({ text: '' }),
            
            // How BLAST Framework Helped
            new Paragraph({
                text: 'How BLAST Framework Helped',
                heading: HeadingLevel.HEADING_1,
            }),
            new Paragraph({
                text: 'BLAST stands for: Blueprint, Link, Architect, Stylize, Trigger',
            }),
            new Paragraph({
                text: 'It stopped us from wasting effort by forcing us to plan first, then test connections, then build, then style, then deploy.',
            }),
            
            // BLAST Table
            new Table({
                width: { size: 100, type: WidthType.PERCENTAGE },
                rows: [
                    new TableRow({
                        children: [
                            new TableCell({
                                children: [new Paragraph({ text: 'Phase', bold: true })],
                            }),
                            new TableCell({
                                children: [new Paragraph({ text: 'What We Did', bold: true })],
                            }),
                            new TableCell({
                                children: [new Paragraph({ text: 'Why It Helped', bold: true })],
                            }),
                        ],
                    }),
                    new TableRow({
                        children: [
                            new TableCell({ children: [new Paragraph({ text: 'Blueprint' })] }),
                            new TableCell({ children: [new Paragraph({ text: 'Wrote gemini.md with rules and schemas' })] }),
                            new TableCell({ children: [new Paragraph({ text: 'Knew exactly what to build before coding' })] }),
                        ],
                    }),
                    new TableRow({
                        children: [
                            new TableCell({ children: [new Paragraph({ text: 'Link' })] }),
                            new TableCell({ children: [new Paragraph({ text: 'Tested Jira API + Groq API connections first' })] }),
                            new TableCell({ children: [new Paragraph({ text: 'Proved both services worked before building UI' })] }),
                        ],
                    }),
                    new TableRow({
                        children: [
                            new TableCell({ children: [new Paragraph({ text: 'Architect' })] }),
                            new TableCell({ children: [new Paragraph({ text: 'Built server routes + React app' })] }),
                            new TableCell({ children: [new Paragraph({ text: 'Solid foundation with Express + Vite' })] }),
                        ],
                    }),
                    new TableRow({
                        children: [
                            new TableCell({ children: [new Paragraph({ text: 'Stylize' })] }),
                            new TableCell({ children: [new Paragraph({ text: 'Applied dark theme (#0f0f1a background)' })] }),
                            new TableCell({ children: [new Paragraph({ text: 'Clean, modern UI matching reference images' })] }),
                        ],
                    }),
                    new TableRow({
                        children: [
                            new TableCell({ children: [new Paragraph({ text: 'Trigger' })] }),
                            new TableCell({ children: [new Paragraph({ text: 'Deployed with build scripts' })] }),
                            new TableCell({ children: [new Paragraph({ text: 'One-click launch from any terminal' })] }),
                        ],
                    }),
                ],
            }),
            new Paragraph({ text: '' }),
            new Paragraph({
                text: 'Without BLAST: We might have built 5 disconnected UI cards, had redundant fields, and wasted time on features that do not work together.',
            }),
            new Paragraph({
                text: 'With BLAST: We built a unified 4-step wizard (Choose → Input → Review → Create) that flows perfectly.',
            }),
            new Paragraph({ text: '' }),
            
            // Key Problems Solved
            new Paragraph({
                text: 'Key Problems Solved',
                heading: HeadingLevel.HEADING_1,
            }),
            new Paragraph({
                text: '1. Jira Subtask Type Bug',
                heading: HeadingLevel.HEADING_2,
            }),
            new Paragraph({
                text: 'Problem: Jira projects use different subtask names (Subtask vs Sub-task)',
            }),
            new Paragraph({
                text: 'Solution: Our jira_proxy.js auto-detects the correct subtask type per project by calling the Jira API',
            }),
            new Paragraph({
                text: '2. AI Response Format',
                heading: HeadingLevel.HEADING_2,
            }),
            new Paragraph({
                text: 'Problem: Groq sometimes returns text instead of structured data',
            }),
            new Paragraph({
                text: 'Solution: We force JSON-only output with strict prompt engineering',
            }),
            new Paragraph({
                text: '3. Credential Management',
                heading: HeadingLevel.HEADING_2,
            }),
            new Paragraph({
                text: 'Problem: Jira tokens and API keys need to stay secret',
            }),
            new Paragraph({
                text: 'Solution: Server-side .env file (never exposed to browser), with optional browser override in Settings',
            }),
            new Paragraph({
                text: '4. Disconnected UI',
                heading: HeadingLevel.HEADING_2,
            }),
            new Paragraph({
                text: 'Problem: Old design had 5 separate cards that did not connect',
            }),
            new Paragraph({
                text: 'Solution: Unified 4-step wizard with one flow and clear progress',
            }),
            new Paragraph({ text: '' }),
            
            // Tech Stack
            new Paragraph({
                text: 'Tech Stack',
                heading: HeadingLevel.HEADING_1,
            }),
            new Table({
                width: { size: 100, type: WidthType.PERCENTAGE },
                rows: [
                    new TableRow({
                        children: [
                            new TableCell({ children: [new Paragraph({ text: 'Layer', bold: true })] }),
                            new TableCell({ children: [new Paragraph({ text: 'Technology', bold: true })] }),
                            new TableCell({ children: [new Paragraph({ text: 'Purpose', bold: true })] }),
                        ],
                    }),
                    new TableRow({
                        children: [
                            new TableCell({ children: [new Paragraph({ text: 'AI Engine' })] }),
                            new TableCell({ children: [new Paragraph({ text: 'Groq API (llama-3.3-70b-versatile)' })] }),
                            new TableCell({ children: [new Paragraph({ text: 'Writes test cases' })] }),
                        ],
                    }),
                    new TableRow({
                        children: [
                            new TableCell({ children: [new Paragraph({ text: 'Backend' })] }),
                            new TableCell({ children: [new Paragraph({ text: 'Node.js + Express' })] }),
                            new TableCell({ children: [new Paragraph({ text: 'API routes + Jira proxy' })] }),
                        ],
                    }),
                    new TableRow({
                        children: [
                            new TableCell({ children: [new Paragraph({ text: 'Frontend' })] }),
                            new TableCell({ children: [new Paragraph({ text: 'React + Vite' })] }),
                            new TableCell({ children: [new Paragraph({ text: 'Unified 4-step wizard UI' })] }),
                        ],
                    }),
                    new TableRow({
                        children: [
                            new TableCell({ children: [new Paragraph({ text: 'Styling' })] }),
                            new TableCell({ children: [new Paragraph({ text: 'CSS' })] }),
                            new TableCell({ children: [new Paragraph({ text: 'Dark theme (#0f0f1a, #1a1a2e, #6366f1)' })] }),
                        ],
                    }),
                    new TableRow({
                        children: [
                            new TableCell({ children: [new Paragraph({ text: 'Data' })] }),
                            new TableCell({ children: [new Paragraph({ text: 'Jira REST API' })] }),
                            new TableCell({ children: [new Paragraph({ text: 'Fetch tickets + create issues' })] }),
                        ],
                    }),
                    new TableRow({
                        children: [
                            new TableCell({ children: [new Paragraph({ text: 'Storage' })] }),
                            new TableCell({ children: [new Paragraph({ text: 'Browser localStorage' })] }),
                            new TableCell({ children: [new Paragraph({ text: 'Save settings' })] }),
                        ],
                    }),
                ],
            }),
            new Paragraph({ text: '' }),
            
            // How to Use It
            new Paragraph({
                text: 'How to Use It',
                heading: HeadingLevel.HEADING_1,
            }),
            new Paragraph({
                text: 'Step 1: Start the Server',
                heading: HeadingLevel.HEADING_2,
            }),
            new Paragraph({
                text: 'cd jiraTestPlan_generatorBuddy/server',
            }),
            new Paragraph({
                text: 'node server.js',
            }),
            new Paragraph({
                text: 'Step 2: Open the App',
                heading: HeadingLevel.HEADING_2,
            }),
            new Paragraph({
                text: 'Go to http://localhost:3001',
            }),
            new Paragraph({
                text: 'Step 3: Choose Your Method',
                heading: HeadingLevel.HEADING_2,
            }),
            new Paragraph({
                text: 'From Jira IDs — Paste ticket IDs, auto-generate tests',
                bullet: { level: 0 },
            }),
            new Paragraph({
                text: 'AI Generate — Describe a feature, AI writes tests',
                bullet: { level: 0 },
            }),
            new Paragraph({
                text: 'Manual — Write your own tests',
                bullet: { level: 0 },
            }),
            new Paragraph({
                text: 'Step 4: Create in Jira',
                heading: HeadingLevel.HEADING_2,
            }),
            new Paragraph({
                text: 'Click the purple button and watch Jira populate with tasks.',
            }),
            new Paragraph({ text: '' }),
            
            // API Endpoints
            new Paragraph({
                text: 'API Endpoints',
                heading: HeadingLevel.HEADING_1,
            }),
            new Table({
                width: { size: 100, type: WidthType.PERCENTAGE },
                rows: [
                    new TableRow({
                        children: [
                            new TableCell({ children: [new Paragraph({ text: 'Endpoint', bold: true })] }),
                            new TableCell({ children: [new Paragraph({ text: 'What It Does', bold: true })] }),
                        ],
                    }),
                    new TableRow({
                        children: [
                            new TableCell({ children: [new Paragraph({ text: 'GET /api/health' })] }),
                            new TableCell({ children: [new Paragraph({ text: 'Check if server is alive' })] }),
                        ],
                    }),
                    new TableRow({
                        children: [
                            new TableCell({ children: [new Paragraph({ text: 'GET /api/projects' })] }),
                            new TableCell({ children: [new Paragraph({ text: 'List your Jira projects' })] }),
                        ],
                    }),
                    new TableRow({
                        children: [
                            new TableCell({ children: [new Paragraph({ text: 'POST /api/test-plan' })] }),
                            new TableCell({ children: [new Paragraph({ text: 'Create a test plan manually' })] }),
                        ],
                    }),
                    new TableRow({
                        children: [
                            new TableCell({ children: [new Paragraph({ text: 'POST /api/ai/generate-test-cases' })] }),
                            new TableCell({ children: [new Paragraph({ text: 'AI writes tests from description' })] }),
                        ],
                    }),
                    new TableRow({
                        children: [
                            new TableCell({ children: [new Paragraph({ text: 'POST /api/ai/generate-description' })] }),
                            new TableCell({ children: [new Paragraph({ text: 'AI writes ticket description' })] }),
                        ],
                    }),
                    new TableRow({
                        children: [
                            new TableCell({ children: [new Paragraph({ text: 'POST /api/parse-jira-ids' })] }),
                            new TableCell({ children: [new Paragraph({ text: 'Extract IDs from markdown text' })] }),
                        ],
                    }),
                    new TableRow({
                        children: [
                            new TableCell({ children: [new Paragraph({ text: 'POST /api/jira-issue-details' })] }),
                            new TableCell({ children: [new Paragraph({ text: 'Fetch details for multiple Jira IDs' })] }),
                        ],
                    }),
                    new TableRow({
                        children: [
                            new TableCell({ children: [new Paragraph({ text: 'POST /api/auto-generate-test-plan' })] }),
                            new TableCell({ children: [new Paragraph({ text: 'Full pipeline: IDs → AI → Jira' })] }),
                        ],
                    }),
                    new TableRow({
                        children: [
                            new TableCell({ children: [new Paragraph({ text: 'GET /api/env-status' })] }),
                            new TableCell({ children: [new Paragraph({ text: 'Check if server credentials are set' })] }),
                        ],
                    }),
                ],
            }),
            new Paragraph({ text: '' }),
            
            // Test Results
            new Paragraph({
                text: 'Test Results',
                heading: HeadingLevel.HEADING_1,
            }),
            new Paragraph({
                text: 'Successfully tested end-to-end:',
            }),
            new Paragraph({
                text: 'LINEAR-1 through LINEAR-5 — Auto-generated test plans with 5 test cases each',
                bullet: { level: 0 },
            }),
            new Paragraph({
                text: 'Created Jira Tasks + 15 Subtasks per project',
                bullet: { level: 0 },
            }),
            new Paragraph({
                text: 'Verified subtask linking and descriptions in Jira',
                bullet: { level: 0 },
            }),
            new Paragraph({ text: '' }),
            
            // What We Did
            new Paragraph({
                text: 'What We Did (Timeline)',
                heading: HeadingLevel.HEADING_1,
            }),
            new Paragraph({
                text: '1. Created jiraTestPlan_generatorBuddy/ with server/ and client/',
                bullet: { level: 0 },
            }),
            new Paragraph({
                text: '2. Built Express API with all endpoints',
                bullet: { level: 0 },
            }),
            new Paragraph({
                text: '3. Built jira_proxy.js with dynamic subtask detection',
                bullet: { level: 0 },
            }),
            new Paragraph({
                text: '4. Built groq_proxy.js with strict JSON output',
                bullet: { level: 0 },
            }),
            new Paragraph({
                text: '5. Redesigned React app to unified 4-step wizard',
                bullet: { level: 0 },
            }),
            new Paragraph({
                text: '6. Added Settings panel with localStorage persistence',
                bullet: { level: 0 },
            }),
            new Paragraph({
                text: '7. Built auto-generate pipeline from Jira IDs',
                bullet: { level: 0 },
            }),
            new Paragraph({
                text: '8. Applied dark theme UI',
                bullet: { level: 0 },
            }),
            new Paragraph({
                text: '9. Created comprehensive documentation',
                bullet: { level: 0 },
            }),
            new Paragraph({
                text: '10. Updated BLAST framework docs (gemini.md, task_plan.md, progress.md, findings.md)',
                bullet: { level: 0 },
            }),
            new Paragraph({
                text: '11. Verified end-to-end testing with real Jira tickets',
                bullet: { level: 0 },
            }),
            new Paragraph({ text: '' }),
            
            // Files You Need
            new Paragraph({
                text: 'Files You Need',
                heading: HeadingLevel.HEADING_1,
            }),
            new Paragraph({
                text: 'jiraTestPlan_generatorBuddy/server/server.js — Express API',
                bullet: { level: 0 },
            }),
            new Paragraph({
                text: 'jiraTestPlan_generatorBuddy/server/jira_proxy.js — Jira API wrapper',
                bullet: { level: 0 },
            }),
            new Paragraph({
                text: 'jiraTestPlan_generatorBuddy/server/groq_proxy.js — Groq AI wrapper',
                bullet: { level: 0 },
            }),
            new Paragraph({
                text: 'jiraTestPlan_generatorBuddy/client/src/App.jsx — React UI',
                bullet: { level: 0 },
            }),
            new Paragraph({
                text: 'jiraTestPlan_generatorBuddy/client/src/index.css — Dark theme',
                bullet: { level: 0 },
            }),
            new Paragraph({
                text: 'jira_toolkit/.env — Jira + Groq credentials',
                bullet: { level: 0 },
            }),
            new Paragraph({
                text: 'Blast_Framework/gemini.md — Project Constitution',
                bullet: { level: 0 },
            }),
            new Paragraph({
                text: 'Blast_Framework/task_plan.md — B.L.A.S.T. checklist',
                bullet: { level: 0 },
            }),
            new Paragraph({
                text: 'Blast_Framework/progress.md — Daily work log',
                bullet: { level: 0 },
            }),
            new Paragraph({
                text: 'Blast_Framework/findings.md — Research notes',
                bullet: { level: 0 },
            }),
            new Paragraph({ text: '' }),
            
            // Next Steps
            new Paragraph({
                text: 'Next Steps',
                heading: HeadingLevel.HEADING_1,
            }),
            new Paragraph({
                text: 'Use for upcoming sprint planning',
                bullet: { level: 0 },
            }),
            new Paragraph({
                text: 'Add more Jira projects (DA, LINEAR)',
                bullet: { level: 0 },
            }),
            new Paragraph({
                text: 'Expand AI prompts for regression testing',
                bullet: { level: 0 },
            }),
            new Paragraph({ text: '' }),
            
            // Footer
            new Paragraph({
                text: 'Built with BLAST framework, powered by Groq AI, deployed via Node.js + React.',
                italics: true,
                alignment: AlignmentType.CENTER,
            }),
        ],
    }],
});

Packer.toBuffer(doc).then(buffer => {
    fs.writeFileSync('C:\\Users\\Admin\\OneDrive\\Desktop\\AI3xBluePrintTester\\JiraTestPlan_GeneratorBuddy_Documentation.docx', buffer);
    console.log('Updated Word document created successfully!');
});
