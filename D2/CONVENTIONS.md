# Project conventions — Destiny 2 Armor & Weapons Manager

Read this before every task. These are verified facts. If something you remember
contradicts this file, this file wins.

## What this project is

- A static site on GitHub Pages: https://donkey-feet.github.io/pylab/D2/index.html
- Three files do the work: `index.html`, `script.js`, `styles.css`.
- **There is no server and there will not be one.** Everything runs in the browser.
- Deploying = committing and pushing `main`. GitHub Pages publishes it in 1–2 minutes.

## Verified facts about the Bungie API

- **Browsers can call the Bungie API directly.** Bungie allows it for origins set in
  the app's "Origin Header" setting, which is `https://donkey-feet.github.io`.
  Do not say a backend, proxy or server is needed. It is not.
- OAuth client type is **Public**: no client secret. The token exchange is a POST from
  the browser to `https://www.bungie.net/Platform/App/OAuth/Token/`.
- Do not send a `scope` parameter to the authorize URL. Bungie rejects it.
  Scopes are set on the app at bungie.net/en/Application.
- Every API request needs the `X-API-Key` header. Requests for a user's data also need
  `Authorization: Bearer <access token>`.
- Bungie responses are `{ ErrorCode, ErrorStatus, Message, Response }`. `ErrorCode === 1`
  means success; the data is in `Response`.
- Endpoints the site uses:
  - `GET /Platform/User/GetMembershipsForCurrentUser/`: user name and Destiny accounts.
  - `GET /Platform/Destiny2/{membershipType}/Profile/{membershipId}/?components=102,200,201,205,300`:
    vault (102), characters (200), character inventories (201), equipped items (205),
    item instances with power level (300).
  - `GET /Platform/Destiny2/Manifest/DestinyInventoryItemDefinition/{itemHash}/`:
    an item's name, icon, type and tier. Results are cached in `localStorage`.
- Item types: `itemType` 2 = armor, 3 = weapon. Tiers: Common, Uncommon, Rare,
  Legendary, Exotic (there is no "Epic").

## How script.js is organized

- `start()`: runs on page load. Handles the OAuth return (`?code=`), then `loadEverything()`.
- `handleLogin()` / `handleLogout()` / `exchangeCodeForToken()` / `getToken()`: login.
- `bungieGet(path)`: every Bungie GET goes through this. Use it; don't write raw `fetch` calls.
- `loadEverything()`: memberships, then profile, then item definitions; fills `inventoryData`.
- `displayInventory()`: renders `inventoryData` with the current filters.
- `showView('login' | 'loading' | 'inventory')` switches what's on screen.
  `showError(err)` shows an error on the page.

## Rules

1. **Never add sample, demo, placeholder or fake data.** If real data can't be loaded,
   show the real error with `showError()`.
2. Never put secrets in the code. (The API key and client ID are public by design.)
3. `config.js` is in `.gitignore`, so it never reaches GitHub Pages. Don't load or import it.
4. Make the smallest change that does the task. Don't rewrite or reformat code you weren't asked to touch.
5. Build page content with `textContent` / `createElement`, not `innerHTML` with API data.
6. After editing `script.js`, check it parses: `node --check script.js`.
7. If you are not sure something is true, say so and say how to check it. Do not guess.
   Never claim something "can't be done" without a source or a test that shows it.

## Who does what

Roles: `.ai/planner.md`, `.ai/builder.md`, `.ai/reviewer.md`. Work files: `.ai/work/<feature>/`.
Start a fresh session for every step. Lean on the local models; the cloud is for the flagged cases only.

1. You + planner (`planner-32k`, Mode 1) agree on the plan and its "Done when" → `plan.md`.
2. `Status: NEEDS CHECK` → cloud reviewer writes `final.md` and updates this file.
   `Status: READY` → copy `plan.md` to `final.md`.
3. Builder (`coder-64k`) does one task, commits, reports in `build.md`.
4. Planner (Mode 2) tests it → `test.md`. `NEEDS YOU` → you do the "You check" list.
5. FAIL → planner (Mode 3) diagnoses → builder retries.
   Second failure, or `ESCALATE` → cloud reviewer diagnoses → builder.
6. Next task. All "Done when" items checked = MVP done.

Status words: plan READY | NEEDS CHECK | QUESTIONS · build DONE | BLOCKED ·
test PASS | FAIL | NEEDS YOU · diagnosis READY | NEEDS CHECK | ESCALATE
