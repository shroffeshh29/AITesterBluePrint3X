"""
JQL Query Builder & Library
Comprehensive Jira Query Language helper for Python

Usage:
    from jql_queries import JQLBuilder
    
    # Build queries programmatically
    query = (JQLBuilder()
             .project("MYPROJ")
             .status("In Progress")
             .assigned_to_me()
             .created_after("2024-01-01")
             .build())
    
    # Or use pre-built query templates
    from jql_queries import get_overdue_issues, get_my_open_bugs
"""

from typing import List, Optional
from datetime import datetime, timedelta


class JQLBuilder:
    """Fluent JQL query builder."""
    
    def __init__(self):
        self.conditions = []
        self.order_by_field = None
        self.order_direction = "DESC"
    
    def project(self, project_key: str):
        self.conditions.append(f"project = {project_key}")
        return self
    
    def status(self, status: str):
        self.conditions.append(f"status = \"{status}\"")
        return self
    
    def status_in(self, statuses: List[str]):
        status_list = ", ".join([f"\"{s}\"" for s in statuses])
        self.conditions.append(f"status in ({status_list})")
        return self
    
    def status_not_in(self, statuses: List[str]):
        status_list = ", ".join([f"\"{s}\"" for s in statuses])
        self.conditions.append(f"status not in ({status_list})")
        return self
    
    def issue_type(self, issue_type: str):
        self.conditions.append(f"issuetype = {issue_type}")
        return self
    
    def issue_type_in(self, types: List[str]):
        type_list = ", ".join([f"\"{t}\"" for t in types])
        self.conditions.append(f"issuetype in ({type_list})")
        return self
    
    def assigned_to(self, user: str):
        self.conditions.append(f"assignee = \"{user}\"")
        return self
    
    def assigned_to_me(self):
        self.conditions.append("assignee = currentUser()")
        return self
    
    def unassigned(self):
        self.conditions.append("assignee is EMPTY")
        return self
    
    def reported_by(self, user: str):
        self.conditions.append(f"reporter = \"{user}\"")
        return self
    
    def reported_by_me(self):
        self.conditions.append("reporter = currentUser()")
        return self
    
    def created_after(self, date: str):
        self.conditions.append(f"created >= \"{date}\"")
        return self
    
    def created_before(self, date: str):
        self.conditions.append(f"created <= \"{date}\"")
        return self
    
    def created_last_days(self, days: int):
        date = (datetime.now() - timedelta(days=days)).strftime("%Y-%m-%d")
        return self.created_after(date)
    
    def updated_after(self, date: str):
        self.conditions.append(f"updated >= \"{date}\"")
        return self
    
    def updated_last_days(self, days: int):
        date = (datetime.now() - timedelta(days=days)).strftime("%Y-%m-%d")
        return self.updated_after(date)
    
    def due_before(self, date: str):
        self.conditions.append(f"duedate <= \"{date}\"")
        return self
    
    def overdue(self):
        today = datetime.now().strftime("%Y-%m-%d")
        self.conditions.append(f"duedate <= \"{today}\" AND duedate is not EMPTY")
        return self
    
    def priority(self, priority: str):
        self.conditions.append(f"priority = {priority}")
        return self
    
    def priority_in(self, priorities: List[str]):
        prio_list = ", ".join(priorities)
        self.conditions.append(f"priority in ({prio_list})")
        return self
    
    def high_priority(self):
        return self.priority_in(["High", "Highest", "Critical"])
    
    def label(self, label: str):
        self.conditions.append(f"labels = \"{label}\"")
        return self
    
    def has_label(self, label: str):
        return self.label(label)
    
    def text_search(self, text: str):
        self.conditions.append(f"text ~ \"{text}\"")
        return self
    
    def summary_contains(self, text: str):
        self.conditions.append(f"summary ~ \"{text}\"")
        return self
    
    def description_contains(self, text: str):
        self.conditions.append(f"description ~ \"{text}\"")
        return self
    
    def component(self, component: str):
        self.conditions.append(f"component = \"{component}\"")
        return self
    
    def fix_version(self, version: str):
        self.conditions.append(f"fixVersion = \"{version}\"")
        return self
    
    def sprint(self, sprint_name: str):
        self.conditions.append(f"sprint = \"{sprint_name}\"")
        return self
    
    def in_open_sprint(self):
        self.conditions.append("sprint in openSprints()")
        return self
    
    def watched_by_me(self):
        self.conditions.append("watcher = currentUser()")
        return self
    
    def voted_by_me(self):
        self.conditions.append("voter = currentUser()")
        return self
    
    def with_attachments(self):
        self.conditions.append("attachments is not EMPTY")
        return self
    
    def without_attachments(self):
        self.conditions.append("attachments is EMPTY")
        return self
    
    def with_comments(self):
        self.conditions.append("comment is not EMPTY")
        return self
    
    def subtasks_of(self, parent_key: str):
        self.conditions.append(f"parent = {parent_key}")
        return self
    
    def linked_to(self, issue_key: str):
        self.conditions.append(f"issue in linkedIssues({issue_key})")
        return self
    
    def order_by(self, field: str, direction: str = "DESC"):
        self.order_by_field = field
        self.order_direction = direction
        return self
    
    def build(self) -> str:
        query = " AND ".join(self.conditions)
        if self.order_by_field:
            query += f" ORDER BY {self.order_by_field} {self.order_direction}"
        return query
    
    def __str__(self):
        return self.build()


# ==================== PRE-BUILT QUERY FUNCTIONS ====================

def get_my_open_issues(project_key: str = None) -> str:
    """Get all open issues assigned to current user."""
    builder = JQLBuilder().assigned_to_me().status_not_in(["Done", "Closed", "Resolved"])
    if project_key:
        builder.project(project_key)
    return builder.order_by("updated").build()

def get_overdue_issues(project_key: str = None) -> str:
    """Get all overdue issues."""
    builder = JQLBuilder().overdue().status_not_in(["Done", "Closed", "Resolved"])
    if project_key:
        builder.project(project_key)
    return builder.order_by("duedate").build()

def get_my_open_bugs(project_key: str = None) -> str:
    """Get open bugs assigned to current user."""
    builder = (JQLBuilder()
               .assigned_to_me()
               .issue_type("Bug")
               .status_not_in(["Done", "Closed", "Resolved"]))
    if project_key:
        builder.project(project_key)
    return builder.order_by("priority").build()

def get_recently_created(project_key: str = None, days: int = 7) -> str:
    """Get issues created in last N days."""
    builder = JQLBuilder().created_last_days(days)
    if project_key:
        builder.project(project_key)
    return builder.order_by("created", "DESC").build()

def get_recently_updated(project_key: str = None, days: int = 7) -> str:
    """Get issues updated in last N days."""
    builder = JQLBuilder().updated_last_days(days)
    if project_key:
        builder.project(project_key)
    return builder.order_by("updated", "DESC").build()

def get_unassigned_issues(project_key: str = None) -> str:
    """Get open unassigned issues."""
    builder = JQLBuilder().unassigned().status_not_in(["Done", "Closed", "Resolved"])
    if project_key:
        builder.project(project_key)
    return builder.order_by("priority").build()

def get_high_priority_open(project_key: str = None) -> str:
    """Get high priority open issues."""
    builder = (JQLBuilder()
               .high_priority()
               .status_not_in(["Done", "Closed", "Resolved"]))
    if project_key:
        builder.project(project_key)
    return builder.order_by("created").build()

def get_issues_by_label(label: str, project_key: str = None) -> str:
    """Get issues with specific label."""
    builder = JQLBuilder().label(label).status_not_in(["Done", "Closed", "Resolved"])
    if project_key:
        builder.project(project_key)
    return builder.build()

def get_backlog_issues(project_key: str) -> str:
    """Get backlog issues (not in any sprint)."""
    return (JQLBuilder()
            .project(project_key)
            .status_not_in(["Done", "Closed", "Resolved"])
            .build() + " AND sprint is EMPTY ORDER BY priority DESC, created DESC")

def get_sprint_issues(sprint_name: str) -> str:
    """Get issues in a specific sprint."""
    return JQLBuilder().sprint(sprint_name).order_by("priority").build()

def get_epic_stories(epic_key: str) -> str:
    """Get all stories in an epic."""
    # Note: This requires the Epic Link custom field
    return f"\"Epic Link\" = {epic_key} ORDER BY created DESC"

def get_my_watch_list() -> str:
    """Get issues current user is watching."""
    return JQLBuilder().watched_by_me().order_by("updated", "DESC").build()

def get_stale_issues(days: int = 14, project_key: str = None) -> str:
    """Get issues not updated in N days."""
    stale_date = (datetime.now() - timedelta(days=days)).strftime("%Y-%m-%d")
    builder = (JQLBuilder()
               .updated_before(stale_date)
               .status_not_in(["Done", "Closed", "Resolved"]))
    if project_key:
        builder.project(project_key)
    return builder.order_by("updated").build()

# ==================== COMMON JQL REFERENCE ====================

COMMON_QUERIES = {
    "all_my_open": "assignee = currentUser() AND status != Done ORDER BY updated DESC",
    "all_my_closed_last_month": "assignee = currentUser() AND status = Done AND updated >= -30d ORDER BY updated DESC",
    "unassigned_open": "assignee is EMPTY AND status != Done ORDER BY created DESC",
    "recently_created_bugs": "issuetype = Bug AND created >= -7d ORDER BY created DESC",
    "high_priority_unresolved": "priority in (High, Highest, Critical) AND status != Done ORDER BY created ASC",
    "needs_attention": "status = \"In Progress\" AND updated <= -7d ORDER BY updated ASC",
    "waiting_for_feedback": "status = \"Waiting for feedback\" ORDER BY updated ASC",
    "ready_for_review": "status = \"Ready for Review\" ORDER BY priority DESC, created ASC",
    "my_reported_open": "reporter = currentUser() AND status != Done ORDER BY created DESC",
    "overdue_tasks": "duedate <= now() AND duedate is not EMPTY AND status != Done ORDER BY duedate ASC",
}

# ==================== EXAMPLE USAGE ====================

if __name__ == "__main__":
    # Example: Build a complex query
    query = (JQLBuilder()
             .project("MYPROJ")
             .issue_type_in(["Bug", "Task"])
             .high_priority()
             .assigned_to_me()
             .created_last_days(30)
             .order_by("created", "DESC")
             .build())
    
    print("Custom Query:")
    print(query)
    print()
    
    # Example: Use pre-built query
    print("Overdue Issues Query:")
    print(get_overdue_issues("MYPROJ"))
    print()
    
    # Print all common queries
    print("Common Queries Reference:")
    for name, q in COMMON_QUERIES.items():
        print(f"\n{name}:")
        print(f"  {q}")
