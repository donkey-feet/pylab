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
