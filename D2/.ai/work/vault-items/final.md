# Plan: vault-items
Goal: After sign-in, the page shows a separate "Vault" section below the character sections, listing the selected account's vault armor and weapons as cards.
Done when:
- [ ] After signing in, below the character sections there is a "Vault" section holding one card per vault armor and weapon.
- [ ] Each card shows the item's icon, name, tier, and power level (power omitted if the item has no instance power), built with `createElement`/`textContent`/`src`, no `innerHTML` with API data.
- [ ] Choosing a different account in the dropdown re-renders the Vault section with that account's vault items.
- [ ] Signing out (or the session being cleared in another tab) empties the Vault section.
- [ ] If the profile fetch or a manifest fetch fails, the real error is shown in `#error`; no sample or fake data anywhere.
Task 1: Vault section and render function
Files: index.html, script.js
Change:
- index.html: after `<div id="characters"></div>`, add `<div id="vault"></div>`.
- script.js: add `async renderVault(account)` that first clears `#vault`, adds an `<h2>` with text "Vault", then iterates `profileData.profileInventory.data.items` (component 102); for each item get `def` via the existing `getManifest(item.itemHash)`, skip if `def.itemType` is not 2 or 3, and build a card the same way `renderEquipment` does (img src `'https://www.bungie.net' + def.icon`, name, tier, and power from `profileData.itemComponents.instances.data[item.itemInstanceId].primaryStat.value` when present); guard with `if (currentAccount !== account) return;` after the await, like `renderEquipment`.
- script.js: in `renderVault`, fetch the definitions in parallel: `await Promise.all(...)` over the unique `itemHash` values, then build the cards in vault order.
- script.js: call `await renderVault(account)` in `loadProfile()` right after the existing `await renderEquipment(account)`; and in `signOut()` and the `storage` session-removed handler, clear `#vault` alongside the existing `#characters` clearing.
Check: covers all five "Done when" items (section present, card contents, account switch, sign-out clearing, real errors only).
NEEDS CHECK: none
Status: READY
