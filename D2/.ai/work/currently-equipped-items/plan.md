# Plan: currently-equipped-items
Goal: after sign-in, the page lists every Destiny account in a dropdown and, for the selected account, shows all three characters with cards for their currently equipped items (icon, name, tier, power level).
Done when:
- [ ] After signing in, below the name there is a dropdown listing all Destiny accounts; the primary account is preselected, and the last-used account is remembered across refreshes.
- [ ] Below the dropdown there is one section per character (three, each headed by the character's name), each listing cards for the currently equipped armor and weapons.
- [ ] Each card shows the item's icon, name, tier, and power level, built with `createElement`/`textContent`/`src`, no `innerHTML` with API data.
- [ ] Choosing a different account in the dropdown replaces the sections with that account's characters and equipped items.
- [ ] If the profile or manifest fetch fails, the real error message is shown in `#error`; no sample or fake data anywhere.
Task 1: Account dropdown
Files: index.html, script.js
Change:
- index.html: after `#user-name` add `<select id="account-select" hidden></select>` and a container `<div id="characters"></div>`.
- script.js: in `showUser()`, build options from `data.Response.destinyMemberships` (option value = `membershipId` + `:` + `membershipType`, label = `displayName`), one per account. Preselect the account matching `primaryMembershipId`, or the one saved under `localStorage` key `bungie_account` if present. Show `#account-select`.
- Store the selected `{ membershipId, membershipType }` in a `let currentAccount` variable and in `localStorage` `bungie_account` (JSON) so later tasks can use it.
Check: covers "dropdown listing all Destiny accounts, primary preselected, remembered across refreshes".
NEEDS CHECK: none
Task 2: Load profile and render one section per character
Files: script.js
Change:
- `async loadProfile()`: `fetch('https://www.bungie.net/Platform/Destiny2/' + currentAccount.membershipType + '/Profile/' + currentAccount.membershipId + '/?components=102,200,201,205,300', { headers: { 'X-API-Key': API_KEY, 'Authorization': 'Bearer ' + getSession().accessToken } })`. If `ErrorCode !== 1` show `Message` in `#error` and stop.
- Store `data.Response` in `let profileData` (used by Task 3).
- For each entry in `profileData.characters.data` (component 200), create a `<section>` in `#characters` with an `<h2>` set to the character's display name; clear `#characters` first.
- Call `loadProfile()` at the end of `showUser()` (only after a successful account selection).
Check: covers "one section per character, each headed by the character's name".
NEEDS CHECK:
- The character display-name field inside component 200 entries (AGENTS.md lists component 200 as "characters" but not the JSON field for the name).
Task 3: Render equipped-item cards with manifest data and power
Files: script.js
Change:
- `async getManifest(itemHash)`: if `localStorage` key `manifest_<itemHash>` exists, use it; else `GET https://www.bungie.net/Platform/Destiny2/Manifest/DestinyInventoryItemDefinition/<itemHash>/` with `X-API-Key`, show `Message` in `#error` on `ErrorCode !== 1`, cache the `Response` JSON in `localStorage`.
- For each character, read its equipped `itemHash` list from component 205 (`profileData.equipment.data` keyed by character id). For each hash: fetch the manifest, create a card in that character's section with an `<img>` (manifest icon), the name, the tier, and the power level. Power: find the matching instance (entry with that `itemHash`) in component 201 or 102, take its instance id, read the power from component 300 (`itemInstances.data` keyed by instance id); if no power is found, omit the power line rather than inventing one.
- Build everything with `createElement`/`textContent`/`src`.
Check: covers "each card shows icon, name, tier, power level" and "no sample or fake data".
NEEDS CHECK:
- The manifest response JSON field names for icon, name, tier label, and `itemType` (AGENTS.md says the endpoint returns name/icon/type/tier and that `itemType` 2 = armor, 3 = weapon, but not the exact field paths).
- Component 205 entry structure (does it contain only `itemHash`, or also an instance id?), the instance-id + `itemHash` field names in components 201/102 entries, and the power field name in component 300 entries.
Task 4: Switch account
Files: script.js
Change:
- `#account-select` `change` handler: update `currentAccount` from the selected option, save it to `localStorage` `bungie_account`, clear `#characters` and `#error`, call `loadProfile()` (Task 2) so it re-renders with Task 3's cards.
Check: covers "choosing a different account replaces the sections with that account's characters and equipped items".
NEEDS CHECK: none
Status: NEEDS CHECK
