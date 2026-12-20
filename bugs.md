BUG-01: Dashboard checkbox not working
- Steps: Open dashboard and click a task's checkbox.
- Expected: Task should change to completed or pending.
- Actual: Checkbox changes visually, but task status is not saved.
- Fix: Add a checkbox change event listener on the dashboard.
BUG-02: LocalStorage saving failure
- Steps: Disable browser storage or simulate a storage quota error and add a task.
- Expected: Show an error without changing the application's task state.
- Actual: The in-memory task array is modified before saving succeeds.
- Fix: Update the in-memory array only after successful storage.
BUG-03: Incorrect dashboard statistics
- Steps: Put invalid JSON in LocalStorage and open the dashboard.
- Expected: Show a clear data error.
- Actual: The dashboard displays zero statistics alongside the error.
- Fix: Do not display normal statistics when task data cannot be loaded.
BUG-04: Task form unavailable with corrupted data
- Steps: Put invalid JSON in LocalStorage and open My Tasks.
- Expected: Show a recovery message and allow the user to recover safely.
- Actual: The task form has no working submit handler because initialization stops early.
- Fix: Add a safe recovery mechanism for corrupted task data.
BUG-05: Hardcoded login credentials
- Steps: Inspect script.js in the browser.
- Expected: Authentication credentials should be protected by a secure backend.
- Actual: Demo credentials are visible in JavaScript.
- Fix: Implement backend authentication with securely hashed passwords. The current login should remain labelled as a demo.
Commit messages for fixing these bugs
Use these when you actually implement and test the fixes.
git add .
git commit -m "fix: enable dashboard task completion"

git add .
git commit -m "fix: handle local storage save failures"

git add .
git commit -m "fix: handle corrupted task statistics"

git add .
git commit -m "fix: recover from invalid task storage"

git add .
git commit -m "security: replace demo login with secure authentication"