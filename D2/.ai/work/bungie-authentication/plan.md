# Plan: bungie-authentication
Goal: the page lets the user sign in with Bungie (OAuth, Public client, no secret), remembers the session in localStorage, and shows who is signed in with a sign out button.
Done when:
- [ ] Clicking "Sign in with Bungie" opens the Bungie auth page in a new tab; after approving, the original tab shows the user's Bungie name.
- [ ] Refreshing the page still shows the user's name (session was saved in localStorage).
- [ ] Clicking "Sign out" clears the session and the "Sign in with Bungie" button is back.
- [ ] If the user cancels approval or no code comes back, the page shows a real error message, not fake data.

Task 1: Sign in button and auth tab
Files: index.html, script.js
Change:
- Add a button with `textContent` (no innerHTML with API data).
- On click, open `https://www.bungie.net/en/OAuth/Authorize` in a new tab, URL with `client_id=42903` and `redirect_uri` set to the site URL (no `scope` parameter).
- The tab returns to the site URL with a `?code=` in the address; on load, `script.js` reads that code and stores it (this task only stores it, does not exchange it yet — or exchanges it if you prefer one task; see NEEDS CHECK).
Check: covers "opens the Bungie auth page in a new tab".
NEEDS CHECK:
- The exact token exchange endpoint (AGENTS.md gives `https://www.bungie.net/Platform/App/OAuth/Token/` — need to confirm it is a POST and what fields it takes, e.g. `grant_type`, `code`, `client_id`).
- What URL the auth tab lands on after approval (does it return to the site with `?code=` in the query, or does Bungie show its own "you can close this tab" page?).
Status: NEEDS CHECK
