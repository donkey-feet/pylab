# Test: Task 4, attempt 1
Note: Task 4 was built in the same commit as Task 3 (c3f15ad); there is no separate diff to inspect, so the checks below read from that diff.
- [PASS] signOut() removes bungie_session, clears #user-name and #error, shows #sign-in, hides #sign-out — script.js signOut(), matches plan Change bullet 1
- [PASS] #sign-out click wired to signOut() — document.getElementById('sign-out').addEventListener('click', signOut), matches plan Change bullet 1
- [PASS] storage listener resets the page when bungie_session is removed (e.newValue === null) — window 'storage' listener, matches plan Change bullet 2
- [PASS] node --check script.js passes
- [UNTESTED] Clicking "Sign out" on the live site clears the session and brings back the "Sign in with Bungie" button (requires a real signed-in session)
- [UNTESTED] Signing out in one tab resets other open tabs (storage event, requires two tabs with a live session)
Console errors: none (syntax check only; no browser available)
You check:
1. Push with Sync Changes, wait 2 minutes, then open https://donkey-feet.github.io/pylab/D2/index.html
2. Click "Sign in with Bungie", approve on bungie.net.
   Expected: your Bungie name (e.g. Name#1234) is shown and the button now reads "Sign out".
3. Click "Sign out".
   Expected: the name and any error text disappear, the "Sign in with Bungie" button is back, "Sign out" is gone; DevTools, Application, Local Storage has no bungie_session.
4. Open a second tab on the same site (both showing your signed-in name), then click "Sign out" in one tab.
   Expected: the other tab updates by itself — name gone, "Sign in with Bungie" button back.
All as expected → the task passes. Anything else → start a Diagnose session with what you saw.
Next: none (Task 4 is the last task in final.md)
Status: NEEDS YOU

# Test: Task 3, attempt 1
- [PASS] getSession() parses bungie_session, returns null if missing, removes expired session and shows "Session expired, please sign in again" in #error — matches plan Change bullet 1
- [PASS] showUser() fetches GetMembershipsForCurrentUser with X-API-Key and Bearer token, shows Message on ErrorCode !== 1, sets #user-name to Response.bungieNetUser.uniqueName, hides #sign-in, shows #sign-out — matches plan Change bullet 2
- [PASS] showUser() called after exchangeCode succeeds and on window load when getSession() returns a session — matches plan Change bullet 3
- [PASS] storage listener on bungie_session: newValue null resets page, newValue non-null calls showUser() — matches plan Change bullet 4
- [PASS] node --check script.js passes
- [UNTESTED] After approving in the new tab, the original tab shows the user's Bungie name (requires live OAuth flow)
- [UNTESTED] Refreshing the page still shows the user's name (requires a saved session in localStorage)
Console errors: none (syntax check only; no browser available)
You check:
1. Push with Sync Changes, wait 2 minutes, then open https://donkey-feet.github.io/pylab/D2/index.html
2. Click "Sign in with Bungie" — a new tab opens on bungie.net. Log in and approve.
   Expected: the new tab shows your Bungie name (e.g. Name#1234) and a "Sign out" button; the original tab also shows the same name and "Sign out" button (updates automatically via storage event).
3. Refresh the original tab.
   Expected: your name and the "Sign out" button are still shown without re-signing-in.
All as expected → the task passes. Anything else → start a Diagnose session with what you saw.
Status: NEEDS YOU

# Test: Task 2, attempt 1
- [PASS] error and state-mismatch paths show a message in #error: read in the diff
- [UNTESTED] token exchange after a real Bungie sign-in: needs the live site
Console errors: not checked
You check:
1. Push with Sync Changes, wait 2 minutes, then open https://donkey-feet.github.io/pylab/D2/index.html?code=bogus&state=x
   Expected: "Sign in failed: state mismatch" under the button; the address bar shows plain index.html
2. Open https://donkey-feet.github.io/pylab/D2/index.html?error=access_denied
   Expected: "access_denied" in the error line (it may read "access_denied null", see Issues)
3. Open the site, click Sign in with Bungie, approve on Bungie
   Expected: the new tab returns to the site with no error; DevTools, Application, Local Storage has bungie_session with accessToken and expiresAt
4. DevTools, Console
   Expected: no red errors except favicon.ico 404
Issues: without error_description in the URL, the error line reads "access_denied null"
Note: the planner replied with this test in chat as Status PASS and didn't save it; the reviewer saved it with the status corrected
Status: NEEDS YOU

# Test: Task 1, attempt 1
- [PASS] index.html has #sign-in, #user-name, #sign-out (hidden), #error before the script tag — verified in the diff
- [PASS] script.js has API_KEY and CLIENT_ID constants, no scope or redirect_uri sent — verified in the diff
- [PASS] signIn() uses crypto.randomUUID(), saves state to localStorage key bungie_oauth_state, opens https://www.bungie.net/en/OAuth/Authorize?client_id=42903&response_type=code&state=<uuid> with target _blank — simulated the click in Node: URL and storage both correct
- [PASS] #sign-in click is wired to signIn() — diff and Node simulation
- [PASS] node --check script.js passes
- [UNTESTED] Real click in a browser opening bungie.net in a new tab — I have no browser tools; Node simulation covers the code path but not the real window.open behavior
Console errors: none (Node simulation ran clean)
You check:
- [ ] Open https://donkey-feet.github.io/pylab/D2/index.html (already pushed in 1834a08), click "Sign in with Bungie": a new tab opens on the Bungie sign-in page and the state saved in localStorage (DevTools → Application → Local Storage → bungie_oauth_state) is a UUID
Status: NEEDS YOU
