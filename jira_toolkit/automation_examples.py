"""
Jira Automation & Webhook Examples
Scripts and configurations for automating Jira workflows

This file includes:
    1. Webhook handlers
    2. Automation rule scripts
    3. Bulk operation scripts
    4. Integration examples (Slack, GitHub, etc.)
"""

import json
import hmac
import hashlib
from datetime import datetime, timedelta
from typing import Dict, List, Callable


# ==================== WEBHOOK HANDLER ====================

class JiraWebhookHandler:
    """Handle incoming Jira webhooks."""
    
    def __init__(self, secret: str = None):
        self.secret = secret
        self.handlers = {}
    
    def on(self, event: str, callback: Callable):
        """Register a handler for a specific event."""
        if event not in self.handlers:
            self.handlers[event] = []
        self.handlers[event].append(callback)
        return self
    
    def verify_signature(self, payload: bytes, signature: str) -> bool:
        """Verify webhook signature if secret is configured."""
        if not self.secret:
            return True
        
        expected = hmac.new(
            self.secret.encode(),
            payload,
            hashlib.sha256
        ).hexdigest()
        return hmac.compare_digest(f"sha256={expected}", signature)
    
    def process(self, event_type: str, payload: Dict) -> List[any]:
        """Process a webhook event."""
        results = []
        handlers = self.handlers.get(event_type, [])
        
        for handler in handlers:
            try:
                result = handler(payload)
                results.append({"success": True, "result": result})
            except Exception as e:
                results.append({"success": False, "error": str(e)})
        
        return results


# Example webhook event handlers
def handle_issue_created(payload: Dict):
    """Handle issue created event."""
    issue = payload.get("issue", {})
    fields = issue.get("fields", {})
    print(f"Issue created: {issue.get('key')} - {fields.get('summary')}")
    
    # Example: Auto-assign based on component
    component = fields.get("components", [{}])[0].get("name", "")
    assignee_map = {
        "Frontend": "frontend-lead@company.com",
        "Backend": "backend-lead@company.com",
        "DevOps": "devops-lead@company.com"
    }
    
    if component in assignee_map:
        # You would call your Jira API client here
        print(f"Would auto-assign to: {assignee_map[component]}")
    
    return {"action": "processed", "issue_key": issue.get("key")}


def handle_issue_transitioned(payload: Dict):
    """Handle issue status change."""
    issue = payload.get("issue", {})
    changelog = payload.get("changelog", {})
    
    # Find status change
    for item in changelog.get("items", []):
        if item.get("field") == "status":
            from_status = item.get("fromString")
            to_status = item.get("toString")
            print(f"Issue {issue.get('key')} moved from {from_status} to {to_status}")
            
            # Example: Notify on "Done"
            if to_status == "Done":
                print(f"Would notify stakeholders that {issue.get('key')} is complete")
    
    return {"action": "processed"}


def handle_comment_added(payload: Dict):
    """Handle new comment."""
    issue = payload.get("issue", {})
    comment = payload.get("comment", {})
    
    body = comment.get("body", "")
    # Example: Check for escalation keywords
    escalation_keywords = ["urgent", "escalate", "critical", "blocker"]
    
    if any(keyword in body.lower() for keyword in escalation_keywords):
        print(f"ESCALATION detected on {issue.get('key')}: {body[:100]}...")
        # Would trigger notification to managers
    
    return {"action": "processed", "escalation": False}


# ==================== AUTOMATION SCRIPTS ====================

class JiraAutomation:
    """Common automation patterns for Jira."""
    
    def __init__(self, jira_client):
        """Initialize with a JiraClient instance."""
        self.jira = jira_client
    
    def auto_assign_by_component(self, project_key: str):
        """Auto-assign unassigned issues based on component."""
        unassigned = self.jira.search_issues(
            f"project = {project_key} AND assignee is EMPTY"
        )
        
        results = []
        for issue in unassigned.get("issues", []):
            fields = issue.get("fields", {})
            components = fields.get("components", [])
            
            if components:
                # Get first component lead
                # In real implementation, you'd map components to assignees
                pass
        
        return results
    
    def close_stale_issues(self, project_key: str, days: int = 30):
        """Auto-close issues that haven't been updated in N days."""
        stale_date = (datetime.now() - timedelta(days=days)).strftime("%Y-%m-%d")
        
        stale_issues = self.jira.search_issues(
            f"project = {project_key} AND status = 'Waiting for feedback' "
            f"AND updated <= '{stale_date}'"
        )
        
        results = []
        for issue in stale_issues.get("issues", []):
            key = issue["key"]
            try:
                # Get available transitions
                transitions = self.jira.get_transitions(key)
                close_transition = next(
                    (t for t in transitions if t["name"] in ["Close", "Done"]),
                    None
                )
                
                if close_transition:
                    self.jira.transition_issue(
                        key,
                        close_transition["id"],
                        f"Auto-closed due to {days} days of inactivity"
                    )
                    results.append({"key": key, "action": "closed"})
                else:
                    results.append({"key": key, "action": "no_close_transition"})
                    
            except Exception as e:
                results.append({"key": key, "error": str(e)})
        
        return results
    
    def notify_overdue(self, project_key: str):
        """Find and comment on overdue issues."""
        overdue = self.jira.search_issues(
            f"project = {project_key} AND duedate < now() AND duedate is not EMPTY "
            f"AND status not in (Done, Closed, Resolved)"
        )
        
        results = []
        for issue in overdue.get("issues", []):
            key = issue["key"]
            try:
                self.jira.add_comment(
                    key,
                    f"⚠️ This issue is now overdue. Original due date was exceeded. "
                    f"Please update the due date or provide a status update."
                )
                results.append({"key": key, "action": "notified"})
            except Exception as e:
                results.append({"key": key, "error": str(e)})
        
        return results
    
    def sync_parent_status(self, parent_key: str):
        """Auto-update epic status based on child issues."""
        # This would require custom field access for Epic Link
        children = self.jira.search_issues(
            f"'Epic Link' = {parent_key}"
        )
        
        statuses = [child["fields"]["status"]["name"] 
                   for child in children.get("issues", [])]
        
        # Logic: If all children are Done, mark Epic as Done
        if statuses and all(s == "Done" for s in statuses):
            transitions = self.jira.get_transitions(parent_key)
            done_transition = next(
                (t for t in transitions if t["name"] == "Done"),
                None
            )
            if done_transition:
                self.jira.transition_issue(
                    parent_key, 
                    done_transition["id"],
                    "All child issues completed"
                )
        
        return {"parent": parent_key, "child_count": len(statuses)}
    
    def daily_standup_report(self, project_key: str, user_email: str = None):
        """Generate daily standup summary for a user."""
        if not user_email:
            user = self.jira.get_current_user()
            user_email = user.get("emailAddress", "")
        
        # Yesterday's completed work
        yesterday = (datetime.now() - timedelta(days=1)).strftime("%Y-%m-%d")
        done_yesterday = self.jira.search_issues(
            f"assignee = '{user_email}' AND status changed TO Done DURING ('{yesterday}', now())"
        )
        
        # In Progress
        in_progress = self.jira.search_issues(
            f"assignee = '{user_email}' AND status = 'In Progress'"
        )
        
        # Blocked / Waiting
        blocked = self.jira.search_issues(
            f"assignee = '{user_email}' AND status = 'Blocked'"
        )
        
        return {
            "done_yesterday": [i["key"] for i in done_yesterday.get("issues", [])],
            "in_progress": [i["key"] for i in in_progress.get("issues", [])],
            "blocked": [i["key"] for i in blocked.get("issues", [])]
        }


# ==================== INTEGRATION EXAMPLES ====================

class SlackIntegration:
    """Example Slack integration for Jira notifications."""
    
    @staticmethod
    def format_issue_notification(issue: Dict, event: str) -> Dict:
        """Format a Jira issue for Slack webhook."""
        fields = issue.get("fields", {})
        
        color_map = {
            "created": "#36a64f",
            "updated": "#2196f3",
            "transitioned": "#ff9800",
            "commented": "#9c27b0"
        }
        
        return {
            "attachments": [{
                "color": color_map.get(event, "#757575"),
                "title": f"[{issue.get('key')}] {fields.get('summary', '')}",
                "title_link": f"{issue.get('self', '').split('/rest')[0]}/browse/{issue.get('key')}",
                "fields": [
                    {"title": "Status", "value": fields.get("status", {}).get("name", ""), "short": True},
                    {"title": "Priority", "value": fields.get("priority", {}).get("name", ""), "short": True},
                    {"title": "Assignee", "value": fields.get("assignee", {}).get("displayName", "Unassigned"), "short": True},
                    {"title": "Reporter", "value": fields.get("reporter", {}).get("displayName", ""), "short": True}
                ],
                "footer": event.upper(),
                "ts": datetime.now().timestamp()
            }]
        }


class GitHubIntegration:
    """Example GitHub-Jira integration helpers."""
    
    @staticmethod
    def extract_issue_keys(text: str) -> List[str]:
        """Extract Jira issue keys from commit messages or PR titles."""
        import re
        pattern = r'[A-Z][A-Z0-9]+-\d+'
        return re.findall(pattern, text)
    
    @staticmethod
    def generate_branch_name(issue_key: str, summary: str) -> str:
        """Generate a git branch name from a Jira issue."""
        # Clean summary for branch name
        clean = summary.lower().replace(" ", "-").replace("/", "-")
        clean = "".join(c for c in clean if c.isalnum() or c == "-")
        clean = clean[:50].strip("-")
        return f"{issue_key.lower()}-{clean}"
    
    @staticmethod
    def format_pr_description(issue: Dict) -> str:
        """Generate a PR description from a Jira issue."""
        fields = issue.get("fields", {})
        return f"""## Jira Issue
[{issue.get('key')}]({issue.get('self', '').split('/rest')[0]}/browse/{issue.get('key')})

**Summary:** {fields.get('summary', '')}

**Type:** {fields.get('issuetype', {}).get('name', '')}

**Priority:** {fields.get('priority', {}).get('name', '')}

### Description
{fields.get('description', 'No description provided')}

### Checklist
- [ ] Code follows style guidelines
- [ ] Tests added/updated
- [ ] Documentation updated
- [ ] Jira issue linked
"""


# ==================== EXAMPLE FLASK WEBHOOK SERVER ====================

"""
# Save this as webhook_server.py and run with Flask

from flask import Flask, request, jsonify
from automation_examples import JiraWebhookHandler, handle_issue_created, handle_issue_transitioned

app = Flask(__name__)
handler = JiraWebhookHandler(secret="your-webhook-secret")

# Register handlers
handler.on("jira:issue_created", handle_issue_created)
handler.on("jira:issue_updated", handle_issue_transitioned)

@app.route("/webhook/jira", methods=["POST"])
def jira_webhook():
    # Verify signature if configured
    signature = request.headers.get("X-Hub-Signature-256", "")
    if not handler.verify_signature(request.data, signature):
        return jsonify({"error": "Invalid signature"}), 401
    
    event_type = request.headers.get("X-Atlassian-Webhook-Identifier", "")
    payload = request.get_json()
    
    results = handler.process(event_type, payload)
    return jsonify({"processed": results})

if __name__ == "__main__":
    app.run(port=5000)
"""

# ==================== EXAMPLE USAGE ====================

if __name__ == "__main__":
    print("Jira Automation Examples")
    print("=" * 50)
    
    # Example: GitHub branch naming
    branch = GitHubIntegration.generate_branch_name("PROJ-123", "Add user authentication")
    print(f"\nGit Branch Name: {branch}")
    
    # Example: Extract keys from commit
    keys = GitHubIntegration.extract_issue_keys("PROJ-123: Fix login bug and PROJ-456: Update docs")
    print(f"Extracted Keys: {keys}")
    
    # Example: Slack notification format
    example_issue = {
        "key": "PROJ-123",
        "self": "https://shroffeshhh.atlassian.net/rest/api/3/issue/PROJ-123",
        "fields": {
            "summary": "Fix critical login bug",
            "status": {"name": "In Progress"},
            "priority": {"name": "High"},
            "assignee": {"displayName": "John Doe"},
            "reporter": {"displayName": "Jane Smith"}
        }
    }
    
    slack_msg = SlackIntegration.format_issue_notification(example_issue, "created")
    print(f"\nSlack Notification:\n{json.dumps(slack_msg, indent=2)}")
    
    print("\n" + "=" * 50)
    print("To use automation, import and initialize with your JiraClient")
    print("from python_client import JiraClient")
    print("from automation_examples import JiraAutomation")
    print("")
    print("jira = JiraClient()")
    print("automation = JiraAutomation(jira)")
    print("automation.close_stale_issues('MYPROJ', days=30)")
