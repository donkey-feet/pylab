# Project conventions — Destiny 2 Armor & Weapons Manager

Read this before every task. These are verified facts. If something you remember
contradicts this file, this file wins.

## What this project is

- A static site on GitHub Pages: https://donkey-feet.github.io/pylab/D2/index.html
- Three files do the work: `index.html`, `script.js`, `styles.css`. They start blank; the site is being rebuilt.
- **There is no server and there will not be one.** Everything runs in the browser.
- Deploying = committing and pushing `main`. GitHub Pages publishes it in 1–2 minutes.
- Bungie app values (public by design, put them directly in `script.js`): API key
  `a9f4c23a44744d78ac61aa7e0afcd815`, client ID `42903`, redirect URL = the site URL above.

## Verified facts about the Bungie API

- **Browsers can call the Bungie API directly.** Bungie allows it for origins set in
  the app's "Origin Header" setting, which is `https://donkey-feet.github.io`.
  Do not say a backend, proxy or server is needed. It is not.
- OAuth client type is **Public**: no client secret. The token exchange is a POST from
  the browser to `https://www.bungie.net/Platform/App/OAuth/Token/`.
- Do not send a `scope` parameter to the authorize URL. Bungie rejects it.
  Scopes are set on the app at bungie.net/en/Application.
- Authorize URL: `https://www.bungie.net/en/OAuth/Authorize?client_id=42903&response_type=code&state=<random>`.
  `redirect_uri` is optional; if sent it must exactly match the registered URL, so leave it out. Bungie
  redirects to the registered URL (the site URL above) with `?code=...&state=...`. Check that `state` matches.
- Token exchange: `POST https://www.bungie.net/Platform/App/OAuth/Token/`, `Content-Type: application/x-www-form-urlencoded`,
  body `grant_type=authorization_code&code=<code>&client_id=42903`. No client secret, no X-API-Key needed.
  It answers in plain OAuth JSON, not the `{ ErrorCode, Response }` wrapper: success is `{ access_token, token_type,
  expires_in (3600), membership_id }`; failure is HTTP 400 `{ error, error_description }`, e.g. `invalid_grant` /
  `AuthorizationCodeInvalid`. CORS for `https://donkey-feet.github.io` was tested and works.
- Public clients get **no refresh token**. When the token expires (1 hour), the user signs in again.
- `GetMembershipsForCurrentUser` returns `Response.{ destinyMemberships, primaryMembershipId, bungieNetUser }`.
  The display name is `bungieNetUser.uniqueName` (e.g. `Name#1234`); `bungieNetUser.displayName` has no `#code`.
  Without a token it returns `ErrorCode` 99 `WebAuthRequired`.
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
- 64-bit IDs (`membershipId`, `characterId`, `itemInstanceId`, `primaryMembershipId`) are JSON strings. Keep them as strings.
  Hashes (`itemHash`, `classHash`) and enums (`membershipType`, `classType`) are numbers.
- `destinyMemberships[]` entries: `membershipId`, `membershipType`, `displayName`, `crossSaveOverride`,
  `bungieGlobalDisplayName`, `bungieGlobalDisplayNameCode`. `primaryMembershipId` can be missing.
  If `crossSaveOverride !== 0 && crossSaveOverride !== membershipType`, that account is overridden by cross save
  and its Profile returns ErrorCode 1601 `DestinyAccountNotFound`.
- membershipType: 1 Xbox, 2 PlayStation, 3 Steam, 5 Stadia, 6 Epic, 10 Demon, 254 BungieNext.
- Profile components come wrapped as `{ data, privacy }`. Without access, only `privacy` is present (no `data`).
  Paths in `Response`: 102 `profileInventory.data.items[]`; 200 `characters.data[characterId]`;
  201 `characterInventories.data[characterId].items[]`; 205 `characterEquipment.data[characterId].items[]`;
  300 `itemComponents.instances.data[itemInstanceId]`. `*.data` dictionaries are objects keyed by ID, not arrays.
- Item entries (102/201/205): `itemHash`, `itemInstanceId`, `bucketHash`, `location`, `state`, `quantity`.
- Character (200): no name field. Use `classType` 0 Titan, 1 Hunter, 2 Warlock; `light` = character power;
  also `emblemPath`, `emblemBackgroundPath`, `dateLastPlayed`.
- Item instance (300): power is `primaryStat.value` (armor and weapons); also `isEquipped`, `damageType`, `gearTier`.
- Equipped items (205) also include ghost, sparrow, ship, subclass, emblem, emotes, finishers, clan banner.
  Filter by the definition's `itemType`.
- Item definition: `displayProperties.name`, `displayProperties.icon` (path; prefix `https://www.bungie.net`),
  `inventory.tierTypeName` (e.g. `Legendary`, `Exotic`), `itemType`, `itemTypeDisplayName` (e.g. `Rocket Launcher`).
  The definition endpoint needs only `X-API-Key`. An unknown hash returns ErrorCode 1 with no `Response`.

## How the code is organized

The site is being rebuilt from a blank page. When a task creates a new function, file or
pattern that other tasks will rely on, the planner adds one line for it here.

## Rules

1. **Never add sample, demo, placeholder or fake data.** If real data can't be loaded,
   show the real error on the page.
2. Never put secrets in the code. (The API key and client ID are public by design.)
3. Don't create a `config.js` or any other config file. It would be git-ignored and never reach GitHub Pages.
4. Make the smallest change that does the task. Don't rewrite or reformat code you weren't asked to touch.
5. Build page content with `textContent` / `createElement`, not `innerHTML` with API data.
6. After editing `script.js`, check it parses: `node --check script.js`.
7. If you are not sure something is true, say so and say how to check it. Do not guess.
   Never claim something "can't be done" without a source or a test that shows it.

## Who does what

Roles: the Planner and Builder agents (`.github/agents/`, picked in the Copilot chat's agent dropdown)
and the reviewer (`CLAUDE.md`, loaded by Claude Code). Work files: `.ai/work/<feature>/`.
Start a fresh session for every step. Lean on the local models; the cloud is for the flagged cases only.

1. You + planner (`planner-64k`, Mode 1) agree on the plan and its "Done when" → `plan.md`.
2. `Status: NEEDS CHECK` → cloud reviewer writes `final.md` and updates this file.
   `Status: READY` → copy `plan.md` to `final.md`.
3. Builder (`coder-64k`) does one task, commits, reports in `build.md`.
   Or planner Mode 4 ("Do Task N") runs the Builder as a subagent, then tests it: steps 3 and 4 in one chat.
   Or planner Mode 5 ("Run <feature>") does steps 3 to 5 for every task in one chat, pausing for your checks.
   Reports and commits go through `python3 .ai/finish.py`; a Stop hook (`.ai/hooks/stop.py`) commits anything left over.
4. Planner (Mode 2) tests it → `test.md`. `NEEDS YOU` → you do the "You check" list.
5. FAIL → planner (Mode 3) diagnoses → builder retries.
   Second failure, or `ESCALATE` → cloud reviewer diagnoses → builder.
6. Next task. All "Done when" items checked = MVP done.

Status words: plan READY | NEEDS CHECK | QUESTIONS · build DONE | BLOCKED ·
test PASS | FAIL | NEEDS YOU · diagnosis READY | NEEDS CHECK | ESCALATE
