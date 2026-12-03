# Plan: currently-equipped-items
Goal: after sign-in, the page lists every Destiny account in a dropdown and, for the selected account, shows each character with cards for its currently equipped armor and weapons (icon, name, tier, power level).
Done when:
- [ ] After signing in, below the name there is a dropdown listing all Destiny accounts; the primary account is preselected, and the last-used account is remembered across refreshes.
- [ ] Below the dropdown there is one section per character (up to three), each headed by the character's class (Titan / Hunter / Warlock; Destiny 2 characters have no names), each listing cards for the currently equipped armor and weapons only.
- [ ] Each card shows the item's icon, name, tier, and power level, built with `createElement`/`textContent`/`src`, no `innerHTML` with API data.
- [ ] Choosing a different account in the dropdown replaces the sections with that account's characters and equipped items.
- [ ] If the profile or manifest fetch fails, the real error message is shown in `#error`; no sample or fake data anywhere.
- [ ] Signing out hides the dropdown and removes the character sections.

Task 1: Account dropdown
Files: index.html, script.js
Change:
- index.html: after `#user-name` add `<select id="account-select" hidden></select>`; after `#error` add `<div id="characters"></div>`.
- script.js: top-level `let currentAccount = null;`.
- In `showUser()`, after the name is shown: clear the select first (`select.replaceChildren()`; `showUser()` can run more than once). For each entry `m` of `data.Response.destinyMemberships` add an `<option>`: `value` = `m.membershipId + ':' + m.membershipType`, `textContent` = `m.displayName`. Membership IDs are strings in the JSON (e.g. `'4611686018467284386'`); keep them as strings, never `Number()` them (too big for JS numbers).
- Cross save: if `m.crossSaveOverride !== 0 && m.crossSaveOverride !== m.membershipType`, the account is overridden by another platform; its profile returns ErrorCode 1601 `DestinyAccountNotFound`. Still list it, but append ` (cross save: inactive)` to its label.
- Preselect: the saved `localStorage` `bungie_account` (JSON `{ membershipId, membershipType }`) if it matches an option; else the membership whose `membershipId === data.Response.primaryMembershipId`; else the first option. (`primaryMembershipId` is only set for some users, e.g. cross save; it can be missing.)
- Set `currentAccount` = `{ membershipId, membershipType }` of the preselected option (membershipType as a number), save it to `localStorage` `bungie_account` as JSON, show `#account-select`.
- In `signOut()` and in the `storage` listener's `e.newValue === null` branch, also: `#account-select` `replaceChildren()` and `hidden = true`, `#characters` `replaceChildren()`, `currentAccount = null`. Leave `bungie_account` in localStorage (it is the remembered choice).
Check: covers "dropdown listing all Destiny accounts, primary preselected, remembered across refreshes" and "Signing out hides the dropdown".
NEEDS CHECK: none

Task 2: Load profile and render one section per character
Files: script.js
Change:
- `const CLASS_NAMES = ['Titan', 'Hunter', 'Warlock'];` (character `classType` 0, 1, 2).
- `async loadProfile()`:
  - `const session = getSession(); if (!session || !currentAccount) return;`
  - `const account = currentAccount;` Clear `#error` and `#characters`.
  - Wrap the body in `try { ... } catch (err) { document.getElementById('error').textContent = err.message; }` so network failures show a real error.
  - `fetch('https://www.bungie.net/Platform/Destiny2/' + account.membershipType + '/Profile/' + account.membershipId + '/?components=102,200,201,205,300', { headers: { 'X-API-Key': API_KEY, 'Authorization': 'Bearer ' + session.accessToken } })`, then `.json()`. If `ErrorCode !== 1` show `Message` in `#error` and stop.
  - If `currentAccount !== account` after the await (user switched accounts meanwhile), stop without rendering.
  - Store `data.Response` in top-level `let profileData`.
  - `profileData.characters.data` is an object keyed by character id (string), not an array: `for (const [characterId, character] of Object.entries(profileData.characters.data))`. For each, create `<section>` with `dataset.characterId = characterId` and an `<h2>` with `textContent` = `CLASS_NAMES[character.classType] + ' ' + character.light` (e.g. `Hunter 547`; `light` is the character's power). Append to `#characters`.
  - Then call `renderEquipment(account)` (Task 3).
- Call `loadProfile()` at the end of `showUser()`, after `currentAccount` is set.
Check: covers "one section per character, each headed by the character's class".
NEEDS CHECK: none

Task 3: Render equipped-item cards with manifest data and power
Files: script.js
Change:
- `async getManifest(itemHash)`:
  - If `localStorage` key `manifest_<itemHash>` exists, return its parsed JSON.
  - Else `GET https://www.bungie.net/Platform/Destiny2/Manifest/DestinyInventoryItemDefinition/<itemHash>/` with header `X-API-Key`. If `ErrorCode !== 1` throw `new Error(data.Message)`. An unknown hash returns `ErrorCode 1` with **no `Response`**: if `!data.Response` throw `new Error('Item definition not found: ' + itemHash)`.
  - Cache only the fields used, not the whole definition (full definitions are large; the vault later would fill localStorage): `{ name: r.displayProperties.name, icon: r.displayProperties.icon, tier: r.inventory.tierTypeName, itemType: r.itemType }`. Save it under `manifest_<itemHash>` and return it.
  - `icon` is a path like `/common/destiny2_content/icons/....jpg`; the image URL is `'https://www.bungie.net' + icon`.
- `async renderEquipment(account)` (inside Task 2's `try`, so thrown errors land in `#error`):
  - Equipped items: `profileData.characterEquipment.data[characterId].items` (key is `characterEquipment`, not `equipment`). Each item has `itemHash` (number) and `itemInstanceId` (string) directly; no lookup in components 201/102 is needed.
  - For each character section: `const defs = await Promise.all(items.map(i => getManifest(i.itemHash)));` If `currentAccount !== account` stop.
  - Keep only items whose `def.itemType === 2` (armor) or `3` (weapon). Equipment also contains ghost, sparrow, ship, subclass, emblem, emotes, finishers, clan banner; skip those.
  - Power: `profileData.itemComponents.instances.data[item.itemInstanceId]?.primaryStat?.value` (component 300; key is `itemComponents.instances`, not `itemInstances`). If missing, omit the power line.
  - Card: `<div class="item-card">` containing `<img>` (`src` = `'https://www.bungie.net' + def.icon`, `alt` = `def.name`), and `<div>`s with `textContent` = `def.name`, `def.tier` (e.g. `Legendary`, `Exotic`), and the power number. Append to that character's section.
Check: covers "each card shows icon, name, tier, power level" and "no sample or fake data".
NEEDS CHECK: none

Task 4: Switch account
Files: script.js
Change:
- `#account-select` `change` handler: split `select.value` on `:` → `currentAccount = { membershipId: parts[0], membershipType: Number(parts[1]) }`, save it to `localStorage` `bungie_account` as JSON, call `loadProfile()` (it clears `#characters` and `#error` itself and ignores a stale load).
Check: covers "choosing a different account replaces the sections with that account's characters and equipped items".
NEEDS CHECK: none

Notes for testing:
- Verified (2026-12-03, live API + Bungie OpenAPI spec): component field paths above; an equipped weapon's instance has `primaryStat: { statHash: 1480404414, value: 550 }`; equipped armor also has `primaryStat.value` (power); `tierTypeName` is `Legendary`/`Exotic` for armor and weapons.
- Components 102 and 201 (vault, inventories) come back as `{ privacy }` with no `data` without the owner's token; this feature does not use them. They are requested now for later features.
- To see the error path: pick an account labelled `(cross save: inactive)` if the user has one → `#error` shows "We were unable to find your Destiny account information...".
Status: READY
