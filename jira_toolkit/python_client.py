"""
Jira Python API Client
Full CRUD operations for Jira Cloud

Setup:
    1. Generate API token: https://id.atlassian.com/manage-profile/security/api-tokens
    2. Set environment variables or pass directly:
       - JIRA_BASE_URL (e.g., https://shroffeshhh.atlassian.net)
       - JIRA_EMAIL (your Atlassian email)
       - JIRA_API_TOKEN (your API token)
    3. pip install requests python-dotenv

Usage:
    from jira_client import JiraClient
    jira = JiraClient()
    issues = jira.search_issues("project = MYPROJ")
"""

import os
import json
import base64
import requests
from urllib.parse import urljoin, quote
from typing import List, Dict, Optional, Any
from datetime import datetime


class JiraClient:
    """Complete Jira Cloud REST API client."""
    
    def __init__(self, base_url: str = None, email: str = None, api_token: str = None):
        self.base_url = (base_url or os.getenv("JIRA_BASE_URL", "")).rstrip("/")
        self.email = email or os.getenv("JIRA_EMAIL", "")
        self.api_token = api_token or os.getenv("JIRA_API_TOKEN", "")
        
        if not all([self.base_url, self.email, self.api_token]):
            raise ValueError("Missing Jira credentials. Set env vars or pass parameters.")
        
        self.api_base = f"{self.base_url}/rest/api/3"
        self.auth_str = base64.b64encode(
            f"{self.email}:{self.api_token}".encode()
        ).decode()
        
        self.session = requests.Session()
        self.session.headers.update({
            "Authorization": f"Basic {self.auth_str}",
            "Content-Type": "application/json",
            "Accept": "application/json"
        })
    
    # ==================== ISSUE OPERATIONS ====================
    
    def create_issue(self, project_key: str, summary: str, issue_type: str = "Task",
                     description: str = None, assignee: str = None, 
                     priority: str = None, labels: List[str] = None,
                     custom_fields: Dict[str, Any] = None) -> Dict:
        """Create a new Jira issue."""
        fields = {
            "project": {"key": project_key},
            "summary": summary,
            "issuetype": {"name": issue_type}
        }
        
        if description:
            fields["description"] = {
                "type": "doc",
                "version": 1,
                "content": [
                    {
                        "type": "paragraph",
                        "content": [{"type": "text", "text": description}]
                    }
                ]
            }
        
        if assignee:
            fields["assignee"] = {"emailAddress": assignee}
        
        if priority:
            fields["priority"] = {"name": priority}
        
        if labels:
            fields["labels"] = labels
        
        if custom_fields:
            fields.update(custom_fields)
        
        payload = {"fields": fields}
        response = self.session.post(f"{self.api_base}/issue", json=payload)
        response.raise_for_status()
        return response.json()
    
    def get_issue(self, issue_key: str, expand: str = None) -> Dict:
        """Get issue details by key (e.g., PROJ-123)."""
        url = f"{self.api_base}/issue/{issue_key}"
        if expand:
            url += f"?expand={expand}"
        response = self.session.get(url)
        response.raise_for_status()
        return response.json()
    
    def update_issue(self, issue_key: str, fields: Dict[str, Any]) -> bool:
        """Update issue fields."""
        response = self.session.put(f"{self.api_base}/issue/{issue_key}", json={"fields": fields})
        response.raise_for_status()
        return response.status_code == 204
    
    def delete_issue(self, issue_key: str, delete_subtasks: bool = False) -> bool:
        """Delete an issue."""
        url = f"{self.api_base}/issue/{issue_key}?deleteSubtasks={str(delete_subtasks).lower()}"
        response = self.session.delete(url)
        response.raise_for_status()
        return response.status_code == 204
    
    def transition_issue(self, issue_key: str, transition_id: str, comment: str = None) -> bool:
        """Transition issue to a new status."""
        payload = {"transition": {"id": transition_id}}
        if comment:
            payload["update"] = {
                "comment": [{"add": {"body": {"type": "doc", "version": 1,
                    "content": [{"type": "paragraph", "content": [{"type": "text", "text": comment}]}]}}}]
            }
        response = self.session.post(f"{self.api_base}/issue/{issue_key}/transitions", json=payload)
        response.raise_for_status()
        return response.status_code == 204
    
    def get_transitions(self, issue_key: str) -> List[Dict]:
        """Get available transitions for an issue."""
        response = self.session.get(f"{self.api_base}/issue/{issue_key}/transitions")
        response.raise_for_status()
        return response.json().get("transitions", [])
    
    def add_comment(self, issue_key: str, comment: str) -> Dict:
        """Add a comment to an issue."""
        payload = {
            "body": {
                "type": "doc",
                "version": 1,
                "content": [
                    {"type": "paragraph", "content": [{"type": "text", "text": comment}]}
                ]
            }
        }
        response = self.session.post(f"{self.api_base}/issue/{issue_key}/comment", json=payload)
        response.raise_for_status()
        return response.json()
    
    def assign_issue(self, issue_key: str, account_id: str) -> bool:
        """Assign issue to a user by account ID."""
        payload = {"accountId": account_id}
        response = self.session.put(f"{self.api_base}/issue/{issue_key}/assignee", json=payload)
        response.raise_for_status()
        return response.status_code == 204
    
    def link_issues(self, inward_issue: str, outward_issue: str, 
                    link_type: str = "Relates") -> Dict:
        """Link two issues together."""
        payload = {
            "type": {"name": link_type},
            "inwardIssue": {"key": inward_issue},
            "outwardIssue": {"key": outward_issue}
        }
        response = self.session.post(f"{self.api_base}/issueLink", json=payload)
        response.raise_for_status()
        return response.json() if response.text else {}
    
    def attach_file(self, issue_key: str, file_path: str) -> Dict:
        """Attach a file to an issue."""
        with open(file_path, "rb") as f:
            response = self.session.post(
                f"{self.api_base}/issue/{issue_key}/attachments",
                files={"file": (os.path.basename(file_path), f)},
                headers={"X-Atlassian-Token": "no-check"}  # Required for attachments
            )
        response.raise_for_status()
        return response.json()
    
    # ==================== SEARCH & QUERY ====================
    
    def search_issues(self, jql: str, start_at: int = 0, max_results: int = 50,
                      fields: List[str] = None, expand: List[str] = None) -> Dict:
        """Search issues using JQL."""
        payload = {
            "jql": jql,
            "startAt": start_at,
            "maxResults": max_results
        }
        if fields:
            payload["fields"] = fields
        if expand:
            payload["expand"] = expand
        
        response = self.session.post(f"{self.api_base}/search", json=payload)
        response.raise_for_status()
        return response.json()
    
    def get_all_issues(self, jql: str, fields: List[str] = None) -> List[Dict]:
        """Get all issues matching JQL (handles pagination)."""
        all_issues = []
        start_at = 0
        page_size = 100
        
        while True:
            result = self.search_issues(jql, start_at, page_size, fields)
            issues = result.get("issues", [])
            all_issues.extend(issues)
            
            if start_at + len(issues) >= result.get("total", 0):
                break
            start_at += page_size
        
        return all_issues
    
    def search_by_text(self, text: str, project_key: str = None) -> Dict:
        """Full-text search across issues."""
        jql = f'text ~ "{text}"'
        if project_key:
            jql = f'project = {project_key} AND {jql}'
        return self.search_issues(jql)
    
    # ==================== PROJECT OPERATIONS ====================
    
    def get_projects(self, expand: str = None) -> List[Dict]:
        """Get all accessible projects."""
        url = f"{self.api_base}/project"
        if expand:
            url += f"?expand={expand}"
        response = self.session.get(url)
        response.raise_for_status()
        return response.json()
    
    def get_project(self, project_key: str) -> Dict:
        """Get project details."""
        response = self.session.get(f"{self.api_base}/project/{project_key}")
        response.raise_for_status()
        return response.json()
    
    def get_project_issues(self, project_key: str, issue_type: str = None) -> List[Dict]:
        """Get all issues in a project."""
        jql = f"project = {project_key}"
        if issue_type:
            jql += f" AND issuetype = {issue_type}"
        return self.get_all_issues(jql)
    
    # ==================== USER OPERATIONS ====================
    
    def get_current_user(self) -> Dict:
        """Get current authenticated user."""
        response = self.session.get(f"{self.api_base}/myself")
        response.raise_for_status()
        return response.json()
    
    def search_users(self, query: str) -> List[Dict]:
        """Search for users."""
        response = self.session.get(
            f"{self.api_base}/user/search?query={quote(query)}"
        )
        response.raise_for_status()
        return response.json()
    
    # ==================== DASHBOARD & REPORTING ====================
    
    def get_dashboards(self) -> List[Dict]:
        """Get all dashboards."""
        response = self.session.get(f"{self.api_base}/dashboard")
        response.raise_for_status()
        return response.json().get("dashboards", [])
    
    def get_filters(self) -> List[Dict]:
        """Get saved filters."""
        response = self.session.get(f"{self.api_base}/filter/favourite")
        response.raise_for_status()
        return response.json()
    
    # ==================== EXPORT FUNCTIONS ====================
    
    def export_to_json(self, issues: List[Dict], filename: str = None) -> str:
        """Export issues to JSON file."""
        if not filename:
            filename = f"jira_export_{datetime.now().strftime('%Y%m%d_%H%M%S')}.json"
        with open(filename, "w", encoding="utf-8") as f:
            json.dump(issues, f, indent=2, ensure_ascii=False)
        return filename
    
    def export_to_csv(self, issues: List[Dict], filename: str = None) -> str:
        """Export issues to CSV file."""
        import csv
        if not filename:
            filename = f"jira_export_{datetime.now().strftime('%Y%m%d_%H%M%S')}.csv"
        
        if not issues:
            return filename
        
        # Extract common fields
        fieldnames = ["key", "summary", "status", "assignee", "reporter", 
                      "created", "updated", "priority", "issuetype"]
        
        with open(filename, "w", newline="", encoding="utf-8") as f:
            writer = csv.DictWriter(f, fieldnames=fieldnames)
            writer.writeheader()
            
            for issue in issues:
                fields = issue.get("fields", {})
                row = {
                    "key": issue.get("key", ""),
                    "summary": fields.get("summary", ""),
                    "status": fields.get("status", {}).get("name", ""),
                    "assignee": fields.get("assignee", {}).get("displayName", "Unassigned"),
                    "reporter": fields.get("reporter", {}).get("displayName", ""),
                    "created": fields.get("created", ""),
                    "updated": fields.get("updated", ""),
                    "priority": fields.get("priority", {}).get("name", ""),
                    "issuetype": fields.get("issuetype", {}).get("name", "")
                }
                writer.writerow(row)
        
        return filename
    
    # ==================== BULK OPERATIONS ====================
    
    def bulk_create_issues(self, issues_data: List[Dict]) -> Dict:
        """Create multiple issues in one call."""
        # Jira doesn't have native bulk create via REST, so we simulate it
        results = []
        for issue_data in issues_data:
            try:
                result = self.create_issue(**issue_data)
                results.append({"success": True, "data": result})
            except Exception as e:
                results.append({"success": False, "error": str(e), "data": issue_data})
        return {"total": len(issues_data), "results": results}
    
    def bulk_transition(self, issue_keys: List[str], transition_id: str, 
                        comment: str = None) -> List[Dict]:
        """Transition multiple issues."""
        results = []
        for key in issue_keys:
            try:
                self.transition_issue(key, transition_id, comment)
                results.append({"key": key, "success": True})
            except Exception as e:
                results.append({"key": key, "success": False, "error": str(e)})
        return results
    
    def bulk_update(self, issue_keys: List[str], fields: Dict[str, Any]) -> List[Dict]:
        """Update multiple issues with the same fields."""
        results = []
        for key in issue_keys:
            try:
                self.update_issue(key, fields)
                results.append({"key": key, "success": True})
            except Exception as e:
                results.append({"key": key, "success": False, "error": str(e)})
        return results


# ==================== EXAMPLE USAGE ====================

if __name__ == "__main__":
    # Example usage (requires environment variables to be set)
    try:
        jira = JiraClient()
        
        # Get current user
        user = jira.get_current_user()
        print(f"Connected as: {user['displayName']}")
        
        # List projects
        projects = jira.get_projects()
        print(f"\nFound {len(projects)} projects:")
        for proj in projects:
            print(f"  - {proj['key']}: {proj['name']}")
        
        # Search for issues assigned to you
        my_issues = jira.search_issues("assignee = currentUser() AND status != Done")
        print(f"\nYour open issues: {my_issues['total']}")
        
    except Exception as e:
        print(f"Error: {e}")
        print("\nMake sure to set these environment variables:")
        print("  JIRA_BASE_URL=https://shroffeshhh.atlassian.net")
        print("  JIRA_EMAIL=your-email@example.com")
        print("  JIRA_API_TOKEN=your-api-token")
