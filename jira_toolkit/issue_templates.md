# Jira Issue Templates
# Copy these templates when creating issues via API or web interface

## Epic Template

```markdown
## Background / Context
[Provide the business context and why this epic is needed]

## Objective
[Clear statement of what this epic aims to achieve]

## Success Criteria
- [ ] Criterion 1
- [ ] Criterion 2
- [ ] Criterion 3

## Related Documentation
- [Link to PRD/Spec]
- [Link to Designs]
- [Link to Architecture Doc]

## Stakeholders
- Product Owner: @name
- Tech Lead: @name
- Designer: @name

## Notes
[Any additional context, constraints, or dependencies]
```

---

## Story Template (User Story)

```markdown
## User Story
As a [type of user],
I want [some goal],
So that [some reason/benefit].

## Acceptance Criteria
- [ ] Criteria 1: Given [context], When [action], Then [expected result]
- [ ] Criteria 2: Given [context], When [action], Then [expected result]
- [ ] Criteria 3: Given [context], When [action], Then [expected result]

## Technical Notes
[Any technical implementation details, API endpoints, database changes, etc.]

## Design
[Figma link or design description]

## Definition of Done
- [ ] Code implemented and reviewed
- [ ] Unit tests written and passing
- [ ] Integration tests passing
- [ ] Documentation updated
- [ ] Design QA complete
- [ ] Product acceptance sign-off

## Estimation
Story Points: [1 / 2 / 3 / 5 / 8 / 13]
```

---

## Bug Report Template

```markdown
## Bug Summary
[Brief description of the issue]

## Environment
- **App Version:** [e.g., v2.1.0]
- **OS/Browser:** [e.g., Chrome 120, iOS 17, Windows 11]
- **Device:** [e.g., iPhone 15 Pro, Desktop]
- **Environment:** [Production / Staging / Development]

## Steps to Reproduce
1. Go to '...'
2. Click on '...'
3. Scroll down to '...'
4. See error

## Expected Behavior
[What should have happened]

## Actual Behavior
[What actually happened]

## Severity
- [ ] Critical - System down / Data loss / Security issue
- [ ] High - Major feature broken / Workaround difficult
- [ ] Medium - Feature partially broken / Workaround exists
- [ ] Low - Minor issue / Cosmetic / Nice to have

## Screenshots / Videos
[Attach media showing the issue]

## Logs / Stack Trace
```
[Paste any relevant error logs or stack traces]
```

## Additional Context
[Any other information that might help with debugging]

## Reproducibility
- [ ] Always
- [ ] Sometimes
- [ ] Once
- [ ] Unable to Reproduce
```

---

## Task / Technical Task Template

```markdown
## Description
[Clear description of the technical task]

## Why
[Business or technical reason for this task]

## Scope
- [ ] Sub-task 1
- [ ] Sub-task 2
- [ ] Sub-task 3

## Technical Details
[Implementation approach, libraries to use, architecture decisions]

## Dependencies
- Blocked by: [Issue keys if any]
- Blocks: [Issue keys if any]

## Risks
[Potential risks and mitigation strategies]

## Estimated Effort
[Time estimate or story points]
```

---

## Sub-task Template

```markdown
## Parent
[Link to parent Story/Epic]

## Description
[What needs to be done]

## Acceptance Criteria
- [ ] Specific deliverable 1
- [ ] Specific deliverable 2

## Notes
[Any specific implementation notes]
```

---

## Spike / Research Task Template

```markdown
## Objective
[What question needs to be answered or technology evaluated]

## Context
[Why this research is needed]

## Questions to Answer
1. [Question 1]
2. [Question 2]
3. [Question 3]

## Timebox
[Maximum time to spend on this spike, e.g., 3 days]

## Deliverables
- [ ] Documentation of findings
- [ ] Proof of concept (if applicable)
- [ ] Recommendation with pros/cons
- [ ] Estimated effort for implementation

## Success Criteria
[How we know the spike is complete]
```

---

## Retrospective / Improvement Template

```markdown
## Area
[Process / Tool / Team / Technical]

## Current State
[What is the problem or current situation]

## Desired State
[What should the improved state look like]

## Proposed Changes
- [ ] Change 1
- [ ] Change 2

## Expected Impact
[How will this improve velocity/quality/morale]

## Measurement
[How to measure if this improvement worked]

## Owner
[Who will drive this improvement]
```

---

## Release / Deployment Task Template

```markdown
## Release Version
[Version number, e.g., v2.1.0]

## Release Date
[Scheduled date]

## Changes Included
[Link to issues/PRs included in this release]

## Deployment Steps
- [ ] Step 1: [e.g., Database migrations]
- [ ] Step 2: [e.g., Deploy API changes]
- [ ] Step 3: [e.g., Deploy frontend changes]
- [ ] Step 4: [e.g., Verify in production]

## Rollback Plan
[Steps to rollback if something goes wrong]

## Monitoring
- [ ] Health checks pass
- [ ] Error rates normal
- [ ] Key metrics stable

## Communication
- [ ] Team notified
- [ ] Stakeholders notified
- [ ] Users notified (if needed)

## Post-Deployment Verification
- [ ] Smoke tests passed
- [ ] Critical paths verified
```

---

## Quick Reference: Issue Types & When to Use Them

| Type | Use When | Example |
|------|----------|---------|
| **Epic** | Large body of work spanning multiple sprints | "Implement User Authentication System" |
| **Story** | User-facing feature or requirement | "As a user, I want to reset my password" |
| **Bug** | Something is broken or not working as expected | "Login button doesn't work on mobile" |
| **Task** | Technical work without direct user value | "Set up CI/CD pipeline" |
| **Sub-task** | Breakdown of a Story into smaller pieces | "Create password validation logic" |
| **Spike** | Research or investigation needed | "Evaluate GraphQL vs REST for API" |
| **Improvement** | Enhancement to existing functionality | "Optimize database query performance" |
| **New Feature** | New capability (use Story instead when possible) | "Add dark mode support" |

---

## Priority Guidelines

| Priority | Response Time | Description |
|----------|---------------|-------------|
| **Blocker** | Immediate | Production down, security breach, data loss |
| **Critical** | 4 hours | Major feature broken for all users |
| **Major** | 24 hours | Significant impact, workaround available |
| **Minor** | 1 week | Limited impact, easy workaround |
| **Trivial** | Next sprint | Cosmetic, enhancement, nice-to-have |
