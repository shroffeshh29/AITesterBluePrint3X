const { Document, Packer, Paragraph, TextRun, HeadingLevel, AlignmentType, Table, TableCell, TableRow, WidthType, BorderStyle } = require('docx');
const fs = require('fs');
const path = require('path');

function imgPlaceholder(caption) {
    return new Paragraph({
        children: [
            new TextRun({
                text: `[📸 IMAGE: ${caption}]`,
                bold: true,
                italics: true,
                color: '6366F1',
                size: 22,
            }),
        ],
        spacing: { before: 200, after: 200 },
        alignment: AlignmentType.CENTER,
    });
}

function sectionTitle(text) {
    return new Paragraph({
        children: [new TextRun({ text: text, bold: true, size: 36, color: '6366F1' })],
        spacing: { before: 600, after: 300 },
    });
}

function subTitle(text) {
    return new Paragraph({
        children: [new TextRun({ text: text, bold: true, size: 26, color: '22C55E' })],
        spacing: { before: 300, after: 200 },
    });
}

function bodyText(text) {
    return new Paragraph({
        children: [new TextRun({ text, size: 22 })],
        spacing: { after: 200 },
    });
}

function bulletText(text) {
    return new Paragraph({
        children: [new TextRun({ text: '• ' + text, size: 22 })],
        spacing: { after: 100 },
    });
}

function boldText(text) {
    return new Paragraph({
        children: [new TextRun({ text, size: 22, bold: true, color: '6366F1' })],
        spacing: { after: 200 },
    });
}

function codeBlock(text) {
    return new Paragraph({
        children: [new TextRun({ text, size: 20, font: 'Courier New' })],
        spacing: { after: 200 },
    });
}

const doc = new Document({
    sections: [{
        properties: {},
        children: [
            // ========================= TITLE PAGE =========================
            new Paragraph({
                children: [new TextRun({ text: '🚀 JiraTestPlan GeneratorBuddy', bold: true, size: 56, color: '6366F1' })],
                alignment: AlignmentType.CENTER,
                spacing: { after: 400 },
            }),
            new Paragraph({
                children: [new TextRun({ text: 'The Complete Guide (Explained Like You Are 10)', size: 28, italics: true, color: '8888AA' })],
                alignment: AlignmentType.CENTER,
                spacing: { after: 600 },
            }),
            new Paragraph({
                children: [new TextRun({ text: 'Built with the B.L.A.S.T. Framework | Powered by Groq AI', size: 24, color: '22C55E' })],
                alignment: AlignmentType.CENTER,
                spacing: { after: 200 },
            }),
            new Paragraph({
                children: [new TextRun({ text: 'Date: June 9, 2026', size: 22, color: '8888AA' })],
                alignment: AlignmentType.CENTER,
                spacing: { after: 800 },
            }),

            // ========================= TABLE OF CONTENTS =========================
            new Paragraph({
                children: [new TextRun({ text: '📑 What Is Inside This Book?', bold: true, size: 32 })],
                spacing: { before: 400, after: 200 },
            }),
            bulletText('What is the B.L.A.S.T. Framework? (And why we use it)'),
            bulletText('What is the real use case? How does it help us in real life?'),
            bulletText('How did we build this test plan generator using B.L.A.S.T.?'),
            bulletText('What is Groq? How is it different from other AI agents?'),
            bulletText('Step-by-step demo: How to use the generator (with images)'),
            bulletText('All the files and what they do'),
            bulletText('Summary and next steps'),
            new Paragraph({ text: '', spacing: { after: 400 } }),

            // ========================= CHAPTER 1: WHAT IS BLAST? =========================
            sectionTitle('1. What Is the B.L.A.S.T. Framework?'),
            
            bodyText('Imagine you are building the biggest Lego castle in the world. You have 10,000 pieces. If you just open the box and start snapping bricks together, what will happen?'),
            bodyText('You will build a wall, then realize it is in the wrong place. Then you will take it apart. Then you will build a tower, but it will fall over because you forgot the base. Then you will get frustrated, cry a little, and your mom will tell you to clean up.'),
            bodyText('That is what building software is like WITHOUT a plan.'),
            
            boldText('The B.L.A.S.T. Framework is like a super-detailed Lego instruction manual for building software.'),
            
            bodyText('B.L.A.S.T. is a 5-step method that makes sure you build things in the RIGHT order, so you do not waste time or make mistakes.'),
            
            subTitle('What does B.L.A.S.T. stand for?'),
            
            new Paragraph({
                children: [
                    new TextRun({ text: 'B', bold: true, size: 30, color: '6366F1' }),
                    new TextRun({ text: ' = Blueprint', bold: true, size: 26 }),
                ],
                spacing: { after: 100 },
            }),
            bodyText('Before you touch a single Lego brick, you draw a picture of what the castle will look like. You write down: How many towers? Where is the door? What color are the walls? In software, this means we write down what we want to build, what it should look like, and what data it needs. We do NOT write code yet. We just plan.'),
            
            new Paragraph({
                children: [
                    new TextRun({ text: 'L', bold: true, size: 30, color: '6366F1' }),
                    new TextRun({ text: ' = Link', bold: true, size: 26 }),
                ],
                spacing: { after: 100 },
            }),
            bodyText('Before you build the castle, you check if your Lego pieces are real. Are they broken? Are they the right size? In software, this means we test if we can connect to Jira, connect to the AI brain, and if the internet is working. If the connection is broken, we fix it BEFORE we build anything.'),
            
            new Paragraph({
                children: [
                    new TextRun({ text: 'A', bold: true, size: 30, color: '6366F1' }),
                    new TextRun({ text: ' = Architect', bold: true, size: 26 }),
                ],
                spacing: { after: 100 },
            }),
            bodyText('NOW we build. We follow the blueprint we drew in step 1. We build the walls, the towers, the drawbridge. In software, we write the React app, the Express server, the Jira connection, and the AI brain. We do it in the right order, piece by piece.'),
            
            new Paragraph({
                children: [
                    new TextRun({ text: 'S', bold: true, size: 30, color: '6366F1' }),
                    new TextRun({ text: ' = Stylize', bold: true, size: 26 }),
                ],
                spacing: { after: 100 },
            }),
            bodyText('After the castle is built, you paint it. You add flags, stickers, and a dragon on top. You make it look AMAZING. In software, we add colors, fonts, buttons, spacing, and a dark theme. We make it look professional and easy to use.'),
            
            new Paragraph({
                children: [
                    new TextRun({ text: 'T', bold: true, size: 30, color: '6366F1' }),
                    new TextRun({ text: ' = Trigger', bold: true, size: 26 }),
                ],
                spacing: { after: 100 },
            }),
            bodyText('After the castle is painted, you invite your friends to play. You make sure the door opens, the tower does not fall, and the dragon looks scary. In software, we start the server, test every button, create a real test plan in Jira, and make sure everything works. Then we write down what we did so we remember it.'),
            
            imgPlaceholder('B.L.A.S.T. Framework diagram showing the 5 steps: Blueprint, Link, Architect, Stylize, Trigger'),
            new Paragraph({ text: '', spacing: { after: 400 } }),

            // ========================= CHAPTER 2: WHY WE USE IT =========================
            sectionTitle('2. Why Did We Use the B.L.A.S.T. Framework?'),
            
            bodyText('Have you ever tried to do your homework without reading the instructions first? You start writing, then realize you did the wrong page, then you have to erase everything and start over. That is annoying.'),
            
            bodyText('Software is like that, but 100 times bigger. If you build the pretty buttons first, then realize Jira cannot connect, you have to DELETE the buttons and start over. That wastes hours, days, or even weeks.'),
            
            boldText('Here is why B.L.A.S.T. saves us:'),
            
            bulletText('It stops us from building the wrong thing. We plan first.'),
            bulletText('It finds problems early. We test connections before we build.'),
            bulletText('It makes us faster. We follow a checklist, not guess.'),
            bulletText('It makes the team happy. Everyone knows what we are building.'),
            bulletText('It makes the boss happy. We do not waste money on mistakes.'),
            
            bodyText('Without B.L.A.S.T., we would have built the React app first, then realized we needed the AI brain, then realized the AI brain needed Groq, then realized Groq needed a key, then realized we forgot the key. We would have built, deleted, rebuilt, and cried.'),
            
            bodyText('With B.L.A.S.T., we planned the WHOLE thing on paper first. Then we checked if Jira worked. Then we checked if Groq worked. THEN we built everything. And it worked the first time.'),
            
            new Paragraph({ text: '', spacing: { after: 400 } }),

            // ========================= CHAPTER 3: REAL USE CASE =========================
            sectionTitle('3. What Is the Real Use Case? How Does It Help Us in Real Time?'),
            
            bodyText('Let me tell you a story about Sarah. Sarah is a QA Engineer. Her job is to check if software works correctly before it goes to customers.'),
            
            bodyText('Every Monday morning, Sarah gets an email from her boss. The email has a list of 20 new features that the developers built last week. Sarah has to write a test plan for EACH feature. A test plan is like a homework checklist: it says what to test, how to test it, and what the correct answer should be.'),
            
            subTitle('Without GeneratorBuddy (The Old Way)'),
            
            bodyText('Sarah opens Jira. She clicks on the first ticket: DA-100: User login with OAuth. She reads the description. Then she opens a Word document and writes:'),
            
            codeBlock('Test Case 1: Login with Google\nStep 1: Click the Google button\nStep 2: Enter email\nStep 3: Click Allow\nExpected Result: User sees the dashboard\n\nTest Case 2: Login with GitHub\n...\n(Repeat for 5 more test cases)'),
            
            bodyText('Then she does the same for DA-101. Then DA-102. Then DA-103... all the way to DA-120.'),
            bodyText('Each ticket takes her 20 minutes. 20 tickets × 20 minutes = 400 minutes. That is 6 hours and 40 minutes.'),
            bodyText('By the end of the day, Sarah is tired, bored, and her eyes hurt. She probably made a few spelling mistakes. She probably forgot to test the "error" cases. She probably missed one important thing.'),
            
            subTitle('With GeneratorBuddy (The New Way)'),
            
            bodyText('Sarah copies the email list. She opens http://localhost:3001. She pastes the list. She clicks 3 buttons.'),
            bodyText('In 15 minutes, the robot has created 20 test plans in Jira. Each plan has 5 test cases. Each test case has steps, expected results, and priorities. The AI even wrote a professional description.'),
            bodyText('Sarah reviews the results, clicks the Jira links to double-check, and is done by 9:30 AM.'),
            bodyText('She has the rest of the day to drink coffee, learn new things, or help her team.'),
            
            boldText('Sarah saved 6 hours and 25 minutes.'),
            
            imgPlaceholder('Sarah smiling with a coffee cup while the robot works on her computer screen'),
            new Paragraph({ text: '', spacing: { after: 400 } }),

            subTitle('Who else can use this?'),
            
            bulletText('QA Engineers: They write test plans. This tool writes them automatically.'),
            bulletText('Product Managers: They need to make sure every feature is tested. This tool creates tests for everything.'),
            bulletText('Developers: They want to know what the QA team will test. This tool shows them.'),
            bulletText('Startups: They have no money to hire a big QA team. This tool is like having 10 QA engineers.'),
            bulletText('Big Companies: They have thousands of tickets. This tool handles them all in one go.'),
            
            new Paragraph({ text: '', spacing: { after: 400 } }),

            // ========================= CHAPTER 4: HOW WE BUILT IT =========================
            sectionTitle('4. How Did We Build This Test Plan Generator Using B.L.A.S.T.?'),
            
            bodyText('Let me show you exactly how we followed each step of B.L.A.S.T. to build this tool.'),
            
            subTitle('Step B: Blueprint (The Plan)'),
            
            bodyText('Before we wrote a single line of code, we wrote 4 documents:'),
            
            bulletText('gemini.md: This is the "Project Constitution." It says what data goes in, what data comes out, and what the rules are.'),
            bulletText('task_plan.md: This is the checklist. It says what we need to do in each phase.'),
            bulletText('findings.md: This is the research notebook. It says what we learned about Jira, React, and Groq.'),
            bulletText('progress.md: This is the diary. It says what we did each day.'),
            
            bodyText('In these documents, we wrote things like:'),
            
            codeBlock('Input: Jira issue key (like DA-123)\nOutput: Test plan with 5 test cases\nRules: Must use AI, must be lightweight, must be dark theme'),
            
            bodyText('We did NOT write code yet. We just planned.'),
            
            imgPlaceholder('The 4 BLAST documents open on a computer screen: gemini.md, task_plan.md, findings.md, progress.md'),
            new Paragraph({ text: '', spacing: { after: 300 } }),

            subTitle('Step L: Link (The Connection Test)'),
            
            bodyText('Before we built the React app, we built a small test script called verify_test_plan_api.js. This script does 5 checks:'),
            
            bulletText('Check 1: Are the Jira credentials in the .env file?'),
            bulletText('Check 2: Can we connect to Jira?'),
            bulletText('Check 3: Can we list projects?'),
            bulletText('Check 4: Can we create an issue?'),
            bulletText('Check 5: Can we create a sub-task?'),
            
            bodyText('We ran this script. It said: "PASS! Jira is working." If it had said "FAIL," we would have fixed the credentials BEFORE building anything.'),
            
            bodyText('We also tested Groq. We asked it: "Write a test case for a login button." It answered. So we knew the AI brain was working.'),
            
            imgPlaceholder('The terminal showing the verify_test_plan_api.js script with all green PASS checks'),
            new Paragraph({ text: '', spacing: { after: 300 } }),

            subTitle('Step A: Architect (The Building)'),
            
            bodyText('Now we built the actual tool. We used a 3-layer architecture:'),
            
            bulletText('Layer 1: Architecture (the plan): We wrote sop_linear2_test_plan.md. This document says exactly how the API routes work, what the data looks like, and what happens if something goes wrong.'),
            bulletText('Layer 2: Navigation (the robot\'s brain): The Express server decides which route to call, what data to send, and what error to show.'),
            bulletText('Layer 3: Tools (the robot\'s hands): The jira_proxy.js and groq_proxy.js are the actual scripts that talk to Jira and the AI. They are small, atomic, and testable.'),
            
            bodyText('We built the backend first (the Express server). Then we built the frontend (the React app). Then we connected them.'),
            
            imgPlaceholder('Architecture diagram showing the 3 layers: SOPs, Express server, and API proxies'),
            new Paragraph({ text: '', spacing: { after: 300 } }),

            subTitle('Step S: Stylize (The Pretty Colors)'),
            
            bodyText('The user (you!) showed us reference images. The images showed a dark theme with a header, a Settings panel, and a Generate panel. We completely redesigned the React app to match these images.'),
            
            bodyText('We added:'),
            bulletText('Dark background (#0f0f1a) and dark cards (#1a1a2e)'),
            bulletText('Purple buttons and accents (#6366f1)'),
            bulletText('A header with a rocket icon, the title, and Generate/Settings toggle buttons'),
            bulletText('A Settings panel with 4 input fields and a server status section'),
            bulletText('A Generate panel with the AI assistant, project selector, and test case builder'),
            bulletText('Toast notifications (green for success, red for error)'),
            
            bodyText('We made it look professional, not like a school project.'),
            
            imgPlaceholder('Side-by-side comparison of the old light theme vs the new dark theme'),
            new Paragraph({ text: '', spacing: { after: 300 } }),

            subTitle('Step T: Trigger (The Launch)'),
            
            bodyText('We started the server. We tested every API endpoint. We created a real test plan in Jira (DA-18). We created a test plan from Jira IDs (DA-32). We verified everything worked.'),
            
            bodyText('Then we updated the documentation: gemini.md, task_plan.md, progress.md, and findings.md. We wrote down what we built, what we tested, and what the next steps are.'),
            
            bodyText('Finally, we created a folder called jiraTestPlan_generatorBuddy and put all the files in the right places.'),
            
            imgPlaceholder('The final folder structure showing server/, client/, and .env in a clean layout'),
            new Paragraph({ text: '', spacing: { after: 400 } }),

            // ========================= CHAPTER 5: WHAT IS GROQ? =========================
            sectionTitle('5. What Is Groq? How Is It Different from Other AI Agents?'),
            
            bodyText('Okay, imagine you have a really smart friend named Groq. Groq is not a human. Groq is a computer brain that lives in the cloud. Groq can read, write, think, and answer questions faster than almost any other computer brain.'),
            
            subTitle('What is Groq, in simple words?'),
            
            bodyText('Groq is a company that makes super-fast AI chips. These chips run AI models (like Llama, Mixtral, and Gemma) incredibly fast. Think of it like this:'),
            
            bulletText('Other AI companies (like OpenAI) use regular cars to drive your questions to the answer.'),
            bulletText('Groq uses a rocket ship. It gets you the answer in milliseconds.'),
            
            bodyText('Groq is not just a chatbot. Groq is an AI engine that developers can connect to. We connect to it using an API key (like a password). We send it a question, and it sends back an answer.'),
            
            subTitle('How is Groq different from other AI agents?'),
            
            bodyText('There are many AI tools out there. Here is how Groq is different:'),
            
            new Table({
                width: { size: 100, type: WidthType.PERCENTAGE },
                rows: [
                    new TableRow({
                        children: [
                            new TableCell({ children: [new Paragraph({ children: [new TextRun({ text: 'Feature', bold: true, size: 22 })] })], width: { size: 25, type: WidthType.PERCENTAGE } }),
                            new TableCell({ children: [new Paragraph({ children: [new TextRun({ text: 'Other AI Agents', bold: true, size: 22 })] })], width: { size: 37, type: WidthType.PERCENTAGE } }),
                            new TableCell({ children: [new Paragraph({ children: [new TextRun({ text: 'Groq', bold: true, size: 22 })] })], width: { size: 38, type: WidthType.PERCENTAGE } }),
                        ],
                    }),
                    new TableRow({ children: [new TableCell({ children: [new Paragraph({ children: [new TextRun({ text: 'Speed', size: 22 })] })] }), new TableCell({ children: [new Paragraph({ children: [new TextRun({ text: '2-5 seconds per answer', size: 22 })] })] }), new TableCell({ children: [new Paragraph({ children: [new TextRun({ text: '0.5-1 second per answer', size: 22 })] })] })] }),
                    new TableRow({ children: [new TableCell({ children: [new Paragraph({ children: [new TextRun({ text: 'Cost', size: 22 })] })] }), new TableCell({ children: [new Paragraph({ children: [new TextRun({ text: 'Usually expensive ($$$)', size: 22 })] })] }), new TableCell({ children: [new Paragraph({ children: [new TextRun({ text: 'Very cheap ($)', size: 22 })] })] })] }),
                    new TableRow({ children: [new TableCell({ children: [new Paragraph({ children: [new TextRun({ text: 'Models', size: 22 })] })] }), new TableCell({ children: [new Paragraph({ children: [new TextRun({ text: 'Only their own models', size: 22 })] })] }), new TableCell({ children: [new Paragraph({ children: [new TextRun({ text: 'Llama, Mixtral, Gemma (open models)', size: 22 })] })] })] }),
                    new TableRow({ children: [new TableCell({ children: [new Paragraph({ children: [new TextRun({ text: 'Privacy', size: 22 })] })] }), new TableCell({ children: [new Paragraph({ children: [new TextRun({ text: 'Data might be used for training', size: 22 })] })] }), new TableCell({ children: [new Paragraph({ children: [new TextRun({ text: 'Your data is private (not used for training)', size: 22 })] })] })] }),
                    new TableRow({ children: [new TableCell({ children: [new Paragraph({ children: [new TextRun({ text: 'API', size: 22 })] })] }), new TableCell({ children: [new Paragraph({ children: [new TextRun({ text: 'Complex setup', size: 22 })] })] }), new TableCell({ children: [new Paragraph({ children: [new TextRun({ text: 'Simple OpenAI-compatible API', size: 22 })] })] })] }),
                ],
            }),
            new Paragraph({ text: '', spacing: { after: 300 } }),

            subTitle('What is the use case for Groq in our tool?'),
            
            bodyText('We use Groq as the "brain" of our robot. When you paste a Jira ticket description, Groq reads it and thinks: "What should I test here?" Then it writes 5 test cases.'),
            
            bodyText('Here is exactly what happens:'),
            
            bulletText('You give the robot a ticket: "User login with OAuth"'),
            bulletText('The robot sends this to Groq with a special prompt: "You are a QA engineer. Write 5 test cases for this feature."'),
            bulletText('Groq thinks for 0.8 seconds and sends back:'),
            
            codeBlock('Test Case 1: Login with Google\nTest Case 2: Login with GitHub\nTest Case 3: Login with invalid email\nTest Case 4: Login with expired token\nTest Case 5: Logout after login'),
            
            bodyText('Each test case has steps, expected results, and a priority. Groq writes all of this in perfect JSON format so our robot can read it and create Jira issues.'),
            
            bodyText('If we used a slower AI, you would wait 5 seconds per ticket. With 20 tickets, that is 100 seconds. With Groq, it is 20 seconds. That is why we chose Groq.'),
            
            imgPlaceholder('Diagram showing the flow: User input → Groq AI → JSON test cases → Jira issues created'),
            new Paragraph({ text: '', spacing: { after: 400 } }),

            // ========================= CHAPTER 6: DEMO =========================
            sectionTitle('6. Step-by-Step Demo: How to Use the Generator'),
            
            bodyText('This is the fun part! I will show you exactly what to click, what to type, and what to expect. Follow me!'),
            
            subTitle('Step 1: Open the Website'),
            
            bodyText('Open your web browser (Chrome, Edge, Firefox, whatever you like). Type this in the address bar:'),
            
            codeBlock('http://localhost:3001'),
            
            bodyText('You will see the JiraTestPlan GeneratorBuddy homepage. It looks like this:'),
            
            imgPlaceholder('Screenshot: The dark-themed homepage with the rocket logo, "Jira → Test Plan Generator" title, and Generate/Settings buttons in the top right'),
            new Paragraph({ text: '', spacing: { after: 300 } }),

            subTitle('Step 2: Go to Settings (First Time Only)'),
            
            bodyText('Click the "Settings" button in the top right. You will see a form with 4 fields:'),
            
            bulletText('Jira Base URL: https://shroffeshhh.atlassian.net'),
            bulletText('Jira Email: shroffeshhh@gmail.com'),
            bulletText('Jira API Token: ATATT... (your secret token)'),
            bulletText('GROQ API Key: gsk_E6K7... (your secret key)'),
            
            bodyText('Fill in these fields. Click "Save settings." The website stores them in your browser, so you do not need to type them again.'),
            
            bodyText('Below the form, you will see "Server .env status" with green dots. If you see green dots, everything is connected!'),
            
            imgPlaceholder('Screenshot: The Settings panel showing the 4 filled input fields and the green status dots below'),
            new Paragraph({ text: '', spacing: { after: 300 } }),

            subTitle('Step 3: Click "Generate" Tab'),
            
            bodyText('Click the "Generate" button in the top right. Now you are in the main workspace. You will see 4 cards:'),
            
            bulletText('Card 1: Auto-Generate from Jira IDs (the magic card)'),
            bulletText('Card 2: AI Assistant (Groq)'),
            bulletText('Card 3: Project selector'),
            bulletText('Card 4: Test Plan Details + Test Cases'),
            
            imgPlaceholder('Screenshot: The Generate view showing the 4 cards stacked vertically on the dark background'),
            new Paragraph({ text: '', spacing: { after: 300 } }),

            subTitle('Step 4: Paste Your Jira List'),
            
            bodyText('In the "Auto-Generate from Jira IDs" card, there is a big textarea. Paste your list of Jira tickets. It can be ANY format. The robot is smart and will find the IDs.'),
            
            bodyText('Here is an example:'),
            
            codeBlock('Sprint 26 Features\n- DA-100: User login with OAuth\n- DA-101: Password reset via email\n- DA-102: Dark mode toggle\n- DA-103: Payment gateway integration\n- DA-104: Email notifications\n\nThese are the tickets we need to test.'),
            
            bodyText('Click the purple "Parse Jira IDs" button.'),
            
            imgPlaceholder('Screenshot: The Auto-Generate card with the markdown text pasted and the "Parse Jira IDs" button highlighted'),
            new Paragraph({ text: '', spacing: { after: 300 } }),

            subTitle('Step 5: See the Jira IDs Appear'),
            
            bodyText('After 1 second, the robot shows you the Jira IDs it found. They appear as small blue badges:'),
            
            codeBlock('DA-100   DA-101   DA-102   DA-103   DA-104'),
            
            bodyText('It says: "Found 5 Jira ID(s)." Now click the "Fetch Issue Details" button.'),
            
            imgPlaceholder('Screenshot: The 5 Jira ID badges (DA-100, DA-101, etc.) and the "Fetch Issue Details" button below them'),
            new Paragraph({ text: '', spacing: { after: 300 } }),

            subTitle('Step 6: Review the Ticket Details'),
            
            bodyText('The robot goes to Jira and reads each ticket. It comes back with a list:'),
            
            codeBlock('[✓] DA-100 — User login with OAuth (Status: In Progress, Priority: High)\n[✓] DA-101 — Password reset via email (Status: To Do, Priority: Medium)\n[✓] DA-102 — Dark mode toggle (Status: To Do, Priority: Critical)\n[✓] DA-103 — Payment gateway integration (Status: In Progress, Priority: High)\n[✓] DA-104 — Email notifications (Status: To Do, Priority: Medium)'),
            
            bodyText('Each ticket has a checkbox. You can uncheck any ticket you do not want to generate a test plan for. By default, they are all checked.'),
            
            bodyText('You can also click "Select All" or "Deselect All" if you want to choose quickly.'),
            
            imgPlaceholder('Screenshot: The ticket list with checkboxes, summaries, status badges, and priority labels. "Select All" and "Deselect All" buttons are visible.'),
            new Paragraph({ text: '', spacing: { after: 300 } }),

            subTitle('Step 7: Click "Auto-Generate"'),
            
            bodyText('Click the big purple button: "Auto-Generate 5 Test Plan(s)."'),
            
            bodyText('The robot does this for EACH ticket:'),
            
            bulletText('1. Reads the ticket summary and description'),
            bulletText('2. Sends the description to Groq AI with the prompt: "Write 5 test cases"'),
            bulletText('3. Groq thinks and sends back a JSON list of test cases'),
            bulletText('4. The robot creates a Jira Task called "Test Plan: [Ticket Summary]"'),
            bulletText('5. The robot creates 5 Jira Subtasks linked to the Task, each with test steps'),
            
            bodyText('This takes about 10 seconds per ticket. For 5 tickets, it takes about 50 seconds.'),
            
            bodyText('You will see a loading spinner while it works. Do not close the page!'),
            
            imgPlaceholder('Screenshot: The "Auto-Generate" button with a loading spinner and the text "Generating 3 of 5..."'),
            new Paragraph({ text: '', spacing: { after: 300 } }),

            subTitle('Step 8: See the Results'),
            
            bodyText('When it is done, you see a green results section:'),
            
            codeBlock('✓ DA-100 — Created DA-42 with 5 test cases → Open in Jira\n✓ DA-101 — Created DA-43 with 5 test cases → Open in Jira\n✓ DA-102 — Created DA-44 with 5 test cases → Open in Jira\n✓ DA-103 — Created DA-45 with 5 test cases → Open in Jira\n✓ DA-104 — Created DA-46 with 5 test cases → Open in Jira'),
            
            bodyText('Each result has a link. Click "Open in Jira" to see the test plan in Jira.'),
            
            imgPlaceholder('Screenshot: The results section showing 5 green success cards with Jira links'),
            new Paragraph({ text: '', spacing: { after: 300 } }),

            subTitle('Step 9: Review in Jira'),
            
            bodyText('Click the first link. In Jira, you see:'),
            
            codeBlock('DA-42 — Test Plan: User login with OAuth\n  Description: This test plan verifies the OAuth login functionality...\n  Labels: test-plan, auto-generated\n\n  Subtasks:\n    DA-43 — Validate OAuth login with Google\n    DA-44 — Validate OAuth login with GitHub\n    DA-45 — Validate OAuth error handling\n    DA-46 — Validate session persistence after login\n    DA-47 — Validate logout flow'),
            
            bodyText('Click on any subtask. You see the test steps:'),
            
            codeBlock('Test Case: Validate OAuth login with Google\nPriority: High\n\nSteps:\n  1. Navigate to the login page\n  2. Click the "Sign in with Google" button\n  3. Enter a valid Google email address\n  4. Click Allow on the permissions screen\n\nExpected Result: The user is redirected to the dashboard and sees their profile.'),
            
            bodyText('Sarah reviews these. If something is wrong, she edits it in Jira. If everything is right, she tells her team: "All test plans are ready!"'),
            
            imgPlaceholder('Screenshot: The Jira issue page showing the parent Task DA-42 and its 5 Subtasks with detailed test steps'),
            new Paragraph({ text: '', spacing: { after: 400 } }),

            // ========================= CHAPTER 7: FILES =========================
            sectionTitle('7. All the Files and What They Do'),
            
            bodyText('Here is the complete folder structure, explained like a 10-year-old:'),
            
            codeBlock('jiraTestPlan_generatorBuddy/          ← The main folder (like a backpack)\n│\n├── .env                              ← Your secret diary (passwords, tokens)\n│   • JIRA_BASE_URL                   ← Where Jira lives\n│   • JIRA_EMAIL                      ← Your Jira email\n│   • JIRA_API_TOKEN                  ← Your secret Jira password\n│   • GROQ_API_KEY                    ← Your secret AI brain password\n│\n├── server/                           ← The robot\'s brain (backend)\n│   ├── server.js                     ← The main robot. It listens for requests.\n│   ├── jira_proxy.js                 ← The robot\'s hands. It talks to Jira.\n│   ├── groq_proxy.js                 ← The robot\'s thinking. It talks to AI.\n│   └── package.json                  ← A list of tools the robot needs\n│\n├── client/                           ← The pretty face (frontend website)\n│   ├── index.html                    ← The front door of the website\n│   ├── vite.config.js                ← The construction plan for the website\n│   ├── package.json                  ← A list of tools the website needs\n│   └── src/                          ← The website\'s rooms\n│       ├── main.jsx                  ← Where the website wakes up\n│       ├── App.jsx                   ← The main room (layout, header, tabs)\n│       ├── index.css                 ← The paint and colors (dark theme)\n│       └── components/               ← The furniture (small pieces)\n│           ├── ProjectSelector.jsx   ← The project dropdown\n│           ├── TestPlanForm.jsx      ← The name/description form\n│           ├── TestCaseList.jsx      ← The list of test cases\n│           ├── TestCaseItem.jsx      ← One single test case editor\n│           ├── StatusBanner.jsx      ← The green/red toast messages\n│           ├── AiGenerator.jsx     ← The AI magic panel\n│           └── JiraIdUploader.jsx    ← The auto-generate feature\n│\n└── README.md                         ← The instruction manual (how to start)'),
            
            bodyText('That is it. Every file has a job. Nothing is random.'),
            
            new Paragraph({ text: '', spacing: { after: 400 } }),

            // ========================= CHAPTER 8: SUMMARY =========================
            sectionTitle('8. Summary'),
            
            bodyText('Let us review everything we learned:'),
            
            bulletText('The JiraTestPlan GeneratorBuddy is a robot that writes test plans for you.'),
            bulletText('It connects to Jira, reads your tickets, thinks with AI, and creates test plans automatically.'),
            bulletText('We used the B.L.A.S.T. Framework to plan, connect, build, style, and launch the tool.'),
            bulletText('We used Groq AI because it is fast, cheap, and private.'),
            bulletText('Sarah the QA Engineer saves 6 hours every Monday.'),
            bulletText('You can use it by pasting a list of Jira IDs and clicking 3 buttons.'),
            
            boldText('The robot does the boring work. You do the fun work.'),
            
            bodyText('That is the power of the JiraTestPlan GeneratorBuddy.'),
            
            imgPlaceholder('Final image: The team celebrating because all test plans are done in 15 minutes'),
            
            // ========================= END =========================
            new Paragraph({
                children: [new TextRun({ text: '— End of Document —', size: 22, italics: true, color: '8888AA' })],
                alignment: AlignmentType.CENTER,
                spacing: { before: 800 },
            }),
            new Paragraph({
                children: [new TextRun({ text: 'Built with ❤️ using the B.L.A.S.T. Framework', size: 20, color: '8888AA' })],
                alignment: AlignmentType.CENTER,
                spacing: { after: 200 },
            }),
            new Paragraph({
                children: [new TextRun({ text: 'JiraTestPlan GeneratorBuddy v1.0 | June 2026', size: 18, color: '8888AA' })],
                alignment: AlignmentType.CENTER,
            }),
        ],
    }],
});

const outputPath = path.resolve(__dirname, '..', 'JiraTestPlan_GeneratorBuddy_Documentation.docx');

Packer.toBuffer(doc).then(buffer => {
    fs.writeFileSync(outputPath, buffer);
    console.log('✅ Documentation created successfully!');
    console.log('📁 File saved to:', outputPath);
    console.log('📄 File size:', (buffer.length / 1024).toFixed(2), 'KB');
});
