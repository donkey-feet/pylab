# Test: Task 3, attempt 1 (no builder run — code already landed in commit f098322 "Build currently-equipped-items task 2 (includes task 3)", fixed by reviewer per build.md; testing directly)
- [PASS] `getManifest(itemHash)`: returns parsed JSON from `localStorage` key `manifest_<itemHash>` if present — seen in file.
- [PASS] `getManifest`: GET `https://www.bungie.net/Platform/Destiny2/Manifest/DestinyInventoryItemDefinition/<itemHash>/` with only `X-API-Key`; `ErrorCode !== 1` → `throw new Error(data.Message)`; `!data.Response` → `throw new Error('Item definition not found: ' + itemHash)` — seen in file.
- [PASS] `getManifest`: caches only `{ name, icon, tier, itemType }` under `manifest_<itemHash>` (not the whole definition) — seen in file.
- [PASS] `renderEquipment(account)` is called from inside Task 2's `try` (`await renderEquipment(account)` in `loadProfile`), so thrown errors land in `#error` — seen in file.
- [PASS] Equipped items from `profileData.characterEquipment.data[characterId].items`; per character `const defs = await Promise.all(items.map(i => getManifest(i.itemHash)))`; `if (currentAccount !== account) return;` after the await — seen in file.
- [PASS] Keeps only `def.itemType === 2 || def.itemType === 3` (filter is on the definition, not the raw item entry — the reviewer's fix from build.md) — seen in file.
- [PASS] Power: `profileData.itemComponents.instances.data[item.itemInstanceId]`, power line shown only if `primaryStat` exists, otherwise omitted — seen in file.
- [PASS] Card built as `<div class="item-card">` with `<img>` (`src = 'https://www.bungie.net' + def.icon`, `alt = def.name`) and `<div>`s for `def.name`, `def.tier`, power number; appended to that character's section — seen in file.
- [PASS] No `innerHTML` with API data anywhere; only `createElement`/`textContent`/`src` — grepped, `innerHTML` absent from script.js.
- [PASS] `node --check script.js` passes.
Console errors: UNTESTED (no browser tools available in this session)
You check:
1. Push with Sync Changes, wait 2 minutes, then open https://donkey-feet.github.io/pylab/D2/index.html
2. Click "Sign in with Bungie" and complete the Bungie sign-in, then look at the character sections below the dropdown
   Expected: under each character heading (e.g. `Hunter 547`) a row of cards, one per equipped armor and weapon only (no ghost/sparrow/ship/subclass/emblem cards); each card shows the item's icon, its name, its tier (`Legendary`/`Exotic`/etc.) and a power number (e.g. `550`).
All as expected → the task passes. Anything else → start a Diagnose session with what you saw.
Next: Task 4
Status: NEEDS YOU

# Diagnosis: Task 1
Cause: The builder added the Task 2 step "call `loadProfile()` at the end of `showUser()`" to Task 1, but `loadProfile` does not exist yet, so every `showUser()` run ends in `ReferenceError: loadProfile is not defined`.
Evidence: script.js:showUser, last line `await loadProfile();` (line 102); `grep loadProfile script.js` finds only that call, no definition. Task 1 in final.md does not ask for this call; Task 2 does.
Fix:
- In script.js `showUser()`, delete the last two lines: the comment `// Load profile for the preselected account` and `await loadProfile();`. Leave everything else in `showUser()` as it is; `showUser()` then ends with `select.hidden = false;`.
- Change nothing else. Task 2 adds the `loadProfile()` call together with the function.
- Run `node --check script.js`.
NEEDS CHECK: none
Status: READY

# Test: Task 1, attempt 1
- [PASS] index.html has `<select id="account-select" hidden>` after `#user-name` — seen in diff.
- [PASS] index.html has `<div id="characters"></div>` after `#error` — seen in diff.
- [PASS] `let currentAccount = null;` at top level of script.js — seen in file.
- [PASS] `showUser()` clears the select with `replaceChildren()` before adding options (safe for repeated calls) — seen in file.
- [PASS] Each option: `value` = `membershipId + ':' + membershipType`, label = `displayName`; membershipId kept as a string — seen in file.
- [PASS] Cross save: label gets ` (cross save: inactive)` when `crossSaveOverride !== 0 && crossSaveOverride !== membershipType`; account still listed — seen in file.
- [PASS] Preselect order: saved `bungie_account` match → `primaryMembershipId` match → first option; `currentAccount` set with `membershipType` as number and saved to `localStorage` `bungie_account` as JSON; `select.hidden = false` — seen in file.
- [PASS] `signOut()` and the storage `e.newValue === null` branch: select `replaceChildren()` + `hidden = true`, `#characters` `replaceChildren()`, `currentAccount = null`; `bungie_account` left in localStorage — seen in file.
- [PASS] `node --check script.js` passes.
- [FAIL] `showUser()` ends with `await loadProfile();` but `loadProfile` is not defined until Task 2. Any real sign-in (or refresh while signed in) throws `ReferenceError: loadProfile is not defined` in `showUser`, so the dropdown/sign-in flow is broken on the deployed page until Task 2 lands. Not caught by `node --check` (syntax only).
Console errors: UNTESTED (no browser tools available in this session)
You check:
1. Push with Sync Changes, wait 2 minutes, then open https://donkey-feet.github.io/pylab/D2/index.html
2. Click "Sign in with Bungie" and complete the Bungie sign-in
   Expected: below your name a dropdown appears listing your Destiny accounts (any cross-saved one labelled "(cross save: inactive)"), primary or last-used account preselected. In practice expect an error: the page currently calls `loadProfile()` which does not exist yet, so the console will show `ReferenceError: loadProfile is not defined` and the page may look broken.
All as expected → the task passes. Anything else → start a Diagnose session with what you saw.
Next: Task 2
Status: FAIL

# Test: Task 1, attempt 2
- [PASS] The stray `await loadProfile();` call (and its comment) is gone from `showUser()`; `grep loadProfile script.js` finds no references — diagnosis Fix applied exactly.
- [PASS] `showUser()` now ends with `select.hidden = false;`; diff shows only the 2-line deletion, nothing else changed.
- [PASS] All attempt-1 PASS checks still hold (index.html elements, option values/labels, cross save label, preselect order, `currentAccount`, `signOut()` and storage cleanup).
- [PASS] `node --check script.js` passes.
Console errors: UNTESTED (no browser tools available in this session)
You check:
1. Push with Sync Changes, wait 2 minutes, then open https://donkey-feet.github.io/pylab/D2/index.html
2. Click "Sign in with Bungie" and complete the Bungie sign-in
   Expected: below your name a dropdown appears listing all your Destiny accounts (any cross-saved one labelled "(cross save: inactive)"), with your primary or last-used account preselected; no error shown; no character sections yet (those come in Task 2).
All as expected → the task passes. Anything else → start a Diagnose session with what you saw.
Next: Task 2
Status: NEEDS YOU
