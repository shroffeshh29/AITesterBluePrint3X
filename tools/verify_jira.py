"""
Linear-1 Phase 2: Link — Jira API Handshake Verification
Tests connectivity, credentials, and basic JQL execution.
DO NOT proceed to Phase 3 until this script reports all green.
"""

import os
import sys
import requests
import base64
from dotenv import load_dotenv
from datetime import datetime, timedelta

# Load credentials from jira_toolkit/.env
current_dir = os.path.dirname(os.path.abspath(__file__))
project_root = os.path.dirname(current_dir)
env_path = os.path.join(project_root, "jira_toolkit", ".env")

if not os.path.exists(env_path):
    print(f"[FAIL] .env file not found at: {env_path}")
    sys.exit(1)

load_dotenv(env_path)

JIRA_BASE_URL = os.getenv("JIRA_BASE_URL", "").rstrip("/")
JIRA_EMAIL = os.getenv("JIRA_EMAIL", "")
JIRA_API_TOKEN = os.getenv("JIRA_API_TOKEN", "")

print("=" * 60)
print("Linear-1: Jira API Handshake Verification")
print("=" * 60)

# ---- CHECK 1: Credentials present ----
print("\n[1/5] Checking credentials...")
missing = []
if not JIRA_BASE_URL:
    missing.append("JIRA_BASE_URL")
if not JIRA_EMAIL:
    missing.append("JIRA_EMAIL")
if not JIRA_API_TOKEN:
    missing.append("JIRA_API_TOKEN")

if missing:
    print(f"  [FAIL] Missing env vars: {', '.join(missing)}")
    sys.exit(1)
else:
    print(f"  [PASS] All credentials found")
    print(f"  [INFO] Base URL: {JIRA_BASE_URL}")
    print(f"  [INFO] Email: {JIRA_EMAIL}")
    print(f"  [INFO] Token: {'*' * min(len(JIRA_API_TOKEN), 8)}...")

# ---- CHECK 2: API Reachability ----
print("\n[2/5] Testing API reachability...")
api_base = f"{JIRA_BASE_URL}/rest/api/3"
auth_str = base64.b64encode(f"{JIRA_EMAIL}:{JIRA_API_TOKEN}".encode()).decode()
headers = {
    "Authorization": f"Basic {auth_str}",
    "Content-Type": "application/json",
    "Accept": "application/json"
}

try:
    resp = requests.get(f"{api_base}/myself", headers=headers, timeout=15)
    resp.raise_for_status()
    user = resp.json()
    print(f"  [PASS] Connected as: {user.get('displayName', 'Unknown')} ({user.get('emailAddress', 'N/A')})")
except requests.exceptions.RequestException as e:
    print(f"  [FAIL] Could not connect: {e}")
    sys.exit(1)

# ---- CHECK 3: List accessible projects ----
print("\n[3/5] Listing accessible projects...")
try:
    resp = requests.get(f"{api_base}/project", headers=headers, timeout=15)
    resp.raise_for_status()
    projects = resp.json()
    print(f"  [PASS] Found {len(projects)} accessible project(s):")
    for p in projects:
        print(f"    - {p.get('key')}: {p.get('name')}")
except requests.exceptions.RequestException as e:
    print(f"  [FAIL] Could not list projects: {e}")
    sys.exit(1)

# ---- CHECK 4: JQL Execution Test ----
print("\n[4/5] Testing JQL query execution...")
# Use a safe query: issues assigned to current user, limited to 1 result
test_jql = "assignee = currentUser() ORDER BY updated DESC"
try:
    resp = requests.post(
        f"{api_base}/search",
        headers=headers,
        json={"jql": test_jql, "maxResults": 1},
        timeout=15
    )
    resp.raise_for_status()
    result = resp.json()
    total = result.get("total", 0)
    print(f"  [PASS] JQL works. Total issues matching query: {total}")
except requests.exceptions.RequestException as e:
    print(f"  [FAIL] JQL test failed: {e}")
    sys.exit(1)

# ---- CHECK 5: Verify Required Issue Statuses ----
print("\n[5/5] Checking for required issue statuses...")
required_statuses = ["Done", "In Progress", "Blocked"]
try:
    # Get all statuses available on the instance
    resp = requests.get(f"{api_base}/status", headers=headers, timeout=15)
    resp.raise_for_status()
    all_statuses = [s.get("name") for s in resp.json()]
    missing_statuses = [s for s in required_statuses if s not in all_statuses]
    
    if missing_statuses:
        print(f"  [WARN] These statuses are NOT found on your Jira instance: {missing_statuses}")
        print(f"  [WARN] You may need to adjust JQL in gemini.md")
    else:
        print(f"  [PASS] All required statuses found: {required_statuses}")
    
    print(f"  [INFO] Available statuses: {all_statuses}")
except requests.exceptions.RequestException as e:
    print(f"  [FAIL] Could not fetch statuses: {e}")
    sys.exit(1)

print("\n" + "=" * 60)
print("All checks passed! Jira link is healthy.")
print("Ready to proceed to Phase 3: Architect")
print("=" * 60)
