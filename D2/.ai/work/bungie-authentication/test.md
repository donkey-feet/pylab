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
