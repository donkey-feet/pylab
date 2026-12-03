# Plan: bungie-authentication
Goal: the page lets the user sign in with Bungie (OAuth, Public client, no secret), remembers the session in localStorage, and shows who is signed in with a sign out button.
Done when:
- [ ] Clicking "Sign in with Bungie" opens the Bungie auth page in a new tab; after approving, the original tab shows the user's Bungie name.
- [ ] Refreshing the page still shows the user's name (session was saved in localStorage). The token lasts 1 hour and Public clients get no refresh token, so after 1 hour the page shows "Session expired, please sign in again" and the sign in button.
- [ ] Clicking "Sign out" clears the session and the "Sign in with Bungie" button is back.
- [ ] If the user cancels approval or no code comes back, the page shows a real error message, not fake data.

Task 1: Sign in button opens Bungie in a new tab
Files: index.html, script.js
Change:
- index.html: before the script tag add `<button id="sign-in">Sign in with Bungie</button>`, `<span id="user-name"></span>`, `<button id="sign-out" hidden>Sign out</button>`, `<p id="error"></p>`.
- script.js: constants `API_KEY = 'a9f4c23a44744d78ac61aa7e0afcd815'`, `CLIENT_ID = '42903'`. Function `signIn()`: `state = crypto.randomUUID()`, save it with `localStorage.setItem('bungie_oauth_state', state)` (localStorage, not sessionStorage: the new tab must read it), then `window.open(url, '_blank')` where url is `https://www.bungie.net/en/OAuth/Authorize?client_id=42903&response_type=code&state=<state>`. Build it with `new URL` + `searchParams.set`. Do not send `scope` or `redirect_uri`.
- Wire `#sign-in` click to `signIn()`.
Check: covers "opens the Bungie auth page in a new tab" (clicking the button opens bungie.net in a new tab).
NEEDS CHECK: none

Task 2: Handle the return from Bungie and get the token
Files: script.js
Change:
- On load, read `new URLSearchParams(location.search)`. If it has `code` or `error`, first call `history.replaceState(null, '', location.pathname)` (a code works only once). If `error` is present, show `error` and `error_description` in `#error`. If `code` is present but `state` does not equal `localStorage.getItem('bungie_oauth_state')`, show "Sign in failed: state mismatch". Then remove `bungie_oauth_state`.
- `async exchangeCode(code)`: `fetch('https://www.bungie.net/Platform/App/OAuth/Token/', { method: 'POST', headers: { 'Content-Type': 'application/x-www-form-urlencoded' }, body: new URLSearchParams({ grant_type: 'authorization_code', code, client_id: CLIENT_ID }) })`. This endpoint does NOT use the `{ ErrorCode, Response }` wrapper: success is HTTP 200 with JSON `{ access_token, token_type, expires_in, membership_id }`; failure is HTTP 400 with `{ error, error_description }` (shown in `#error`).
- On success save `localStorage.setItem('bungie_session', JSON.stringify({ accessToken: access_token, expiresAt: Date.now() + expires_in * 1000 }))`.
Check: covers "If the user cancels approval or no code comes back, the page shows a real error message" (open `index.html?code=bogus&state=x` on the live site: `#error` shows a state mismatch; with a matching state it shows `invalid_grant AuthorizationCodeInvalid`).
NEEDS CHECK: none

Task 3: Show the signed-in user's name
Files: script.js
Change:
- `getSession()`: parse `bungie_session`; if missing return null; if `expiresAt <= Date.now()`, remove it, show "Session expired, please sign in again" in `#error` and return null.
- `async showUser()`: `fetch('https://www.bungie.net/Platform/User/GetMembershipsForCurrentUser/', { headers: { 'X-API-Key': API_KEY, Authorization: 'Bearer ' + accessToken } })`; if `ErrorCode !== 1` show `Message` in `#error`; else set `#user-name` `textContent` to `Response.bungieNetUser.uniqueName` (e.g. `Name#1234`), hide `#sign-in`, show `#sign-out`.
- Call `showUser()` on load after Task 2's exchange (and on load when `getSession()` returns a session). Also `window.addEventListener('storage', e => { if (e.key === 'bungie_session') ... })` so the original tab updates when the new tab saves the session.
Check: covers "after approving, the original tab shows the user's Bungie name" and "Refreshing the page still shows the user's name".
NEEDS CHECK: none

Task 4: Sign out
Files: script.js
Change:
- `signOut()`: `localStorage.removeItem('bungie_session')`, clear `#user-name` and `#error`, show `#sign-in`, hide `#sign-out`. Wire it to `#sign-out` click.
- In the Task 3 `storage` listener, when `bungie_session` is removed (`e.newValue === null`), reset the page the same way so other open tabs sign out too.
Check: covers "Clicking Sign out clears the session and the Sign in with Bungie button is back".
NEEDS CHECK: none

Notes for testing:
- Login only completes on the live site: Bungie always redirects to the registered URL `https://donkey-feet.github.io/pylab/D2/index.html`, so push before testing. The new tab lands there with `?code=...&state=...`, finishes sign-in itself and also shows the name; the original tab updates via the `storage` event. The user can close the new tab.
- Unverified: what Bungie does when the user clicks Cancel. OAuth 2.0 says it redirects with `?error=access_denied&state=...` (Task 2 handles that), but Bungie's docs don't say so. Test it by hand: if Bungie doesn't redirect, nothing changes on the site and Done-when item 4 only applies to the error cases that can be tested.
Status: READY
