# Linear-1 Task Scheduler Setup
# Run this PowerShell script to register the daily 09:00 automation trigger

$Action = New-ScheduledTaskAction -Execute "node.exe" -Argument "tools/generate_digest.js" -WorkingDirectory "C:\Users\Admin\OneDrive\Desktop\AI3xBluePrintTester"

$Trigger = New-ScheduledTaskTrigger -Daily -At "09:00"

$Principal = New-ScheduledTaskPrincipal -UserId "$env:USERNAME" -LogonType Interactive

$Settings = New-ScheduledTaskSettingsSet -AllowStartIfOnBatteries -DontStopIfGoingOnBatteries -StartWhenAvailable

Register-ScheduledTask -TaskName "Linear1_DailyDigest" -Action $Action -Trigger $Trigger -Principal $Principal -Settings $Settings -Description "Linear-1: Daily Jira Digest Report Generation at 09:00"

Write-Output "Task 'Linear1_DailyDigest' registered successfully."
Write-Output "It will run daily at 09:00 from: C:\Users\Admin\OneDrive\Desktop\AI3xBluePrintTester"
