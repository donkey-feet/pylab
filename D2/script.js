// Destiny 2 Armor & Weapons Manager
// Browser-only Bungie OAuth (public client) + Destiny 2 Profile API.

const BUNGIE_API_KEY = 'a9f4c23a44744d78ac61aa7e0afcd815';
const CLIENT_ID = '42903';
const REDIRECT_URL = (location.hostname === 'localhost' || location.hostname === '127.0.0.1')
    ? 'http://localhost:8080/index.html'
    : 'https://donkey-feet.github.io/pylab/D2/index.html';

const BUNGIE = 'https://www.bungie.net';
const API = `${BUNGIE}/Platform`;
const TOKEN_KEY = 'bungie_token';
const STATE_KEY = 'bungie_oauth_state';
const DEF_CACHE_PREFIX = 'd2def:';

// Destiny enums
const ITEM_TYPE = { ARMOR: 2, WEAPON: 3 };
const CLASS_NAMES = { 0: 'Titan', 1: 'Hunter', 2: 'Warlock', 3: 'Any class' };
const VAULT_BUCKET = 138197802;

// DOM
const $ = (id) => document.getElementById(id);
const loginSection = $('login-section');
const inventorySection = $('inventory-section');
const loadingSection = $('loading-section');
const loginBtn = $('login-btn');
const logoutBtn = $('logout-btn');
const userInfo = $('user-info');
const usernameSpan = $('username');
const inventoryItems = $('inventory-items');
const itemTypeFilter = $('item-type-filter');
const itemTierFilter = $('item-tier-filter');

let inventoryData = [];

document.addEventListener('DOMContentLoaded', () => {
    loginBtn.addEventListener('click', handleLogin);
    logoutBtn.addEventListener('click', handleLogout);
    itemTypeFilter.addEventListener('change', displayInventory);
    itemTierFilter.addEventListener('change', displayInventory);
    start().catch(showError);
});

async function start() {
    const params = new URLSearchParams(location.search);
    const code = params.get('code');

    if (code) {
        // Clean the URL first so a refresh doesn't try to reuse a one-time code.
        history.replaceState({}, document.title, location.pathname);
        const expectedState = sessionStorage.getItem(STATE_KEY);
        sessionStorage.removeItem(STATE_KEY);
        if (expectedState && params.get('state') !== expectedState) {
            throw new Error('OAuth state mismatch. Please log in again.');
        }
        showView('loading');
        await exchangeCodeForToken(code);
    }

    if (getToken()) {
        await loadEverything();
    } else {
        showView('login');
    }
}

// ---------- OAuth ----------

function handleLogin() {
    const state = crypto.randomUUID();
    sessionStorage.setItem(STATE_KEY, state);
    const url = new URL(`${BUNGIE}/en/OAuth/Authorize`);
    url.searchParams.set('client_id', CLIENT_ID);
    url.searchParams.set('response_type', 'code');
    url.searchParams.set('state', state);
    // Bungie only accepts the redirect registered on the app; it is sent for clarity.
    url.searchParams.set('redirect_uri', REDIRECT_URL);
    location.href = url.toString();
}

function handleLogout() {
    sessionStorage.removeItem(TOKEN_KEY);
    inventoryData = [];
    inventoryItems.innerHTML = '';
    showView('login');
}

async function exchangeCodeForToken(code) {
    // Public OAuth client: no client_secret. If your Bungie app is "Confidential",
    // this call fails with invalid_client — switch the app to "Public".
    const res = await fetch(`${API}/App/OAuth/Token/`, {
        method: 'POST',
        headers: {
            'Content-Type': 'application/x-www-form-urlencoded',
            'X-API-Key': BUNGIE_API_KEY,
        },
        body: new URLSearchParams({
            grant_type: 'authorization_code',
            code,
            client_id: CLIENT_ID,
        }),
    });
    const body = await res.json().catch(() => ({}));
    if (!res.ok || !body.access_token) {
        throw new Error(`Token exchange failed (${res.status}): ${body.error_description || body.error || 'unknown error'}`);
    }
    sessionStorage.setItem(TOKEN_KEY, JSON.stringify({
        accessToken: body.access_token,
        expiresAt: Date.now() + (body.expires_in - 60) * 1000,
    }));
}

function getToken() {
    try {
        const t = JSON.parse(sessionStorage.getItem(TOKEN_KEY));
        if (t && t.expiresAt > Date.now()) return t.accessToken;
    } catch { /* ignore */ }
    sessionStorage.removeItem(TOKEN_KEY);
    return null;
}

// ---------- Bungie API ----------

async function bungieGet(path, { auth = true } = {}) {
    const headers = { 'X-API-Key': BUNGIE_API_KEY };
    if (auth) {
        const token = getToken();
        if (!token) throw new Error('Your Bungie session expired. Please log in again.');
        headers.Authorization = `Bearer ${token}`;
    }
    const res = await fetch(`${API}${path}`, { headers });
    const body = await res.json().catch(() => null);
    if (res.status === 401) {
        sessionStorage.removeItem(TOKEN_KEY);
        throw new Error('Bungie rejected the login token (401). Please log in again.');
    }
    if (!body || body.ErrorCode !== 1) {
        throw new Error(`Bungie API error on ${path}: ${body ? `${body.ErrorStatus} – ${body.Message}` : `HTTP ${res.status}`}`);
    }
    return body.Response;
}

async function loadEverything() {
    showView('loading');

    // 1. Who is logged in, and which Destiny account to use.
    const user = await bungieGet('/User/GetMembershipsForCurrentUser/');
    const memberships = user.destinyMemberships || [];
    if (memberships.length === 0) throw new Error('No Destiny 2 account is linked to this Bungie.net profile.');
    const membership =
        memberships.find((m) => m.membershipId === user.primaryMembershipId) ||
        memberships.find((m) => m.crossSaveOverride === m.membershipType) ||
        memberships[0];

    usernameSpan.textContent =
        user.bungieNetUser?.uniqueName || user.bungieNetUser?.displayName || membership.displayName;

    // 2. Profile: 102 vault/profile inventory, 200 characters, 201 character inventories,
    //    205 equipped items, 300 item instances (power level).
    const profile = await bungieGet(
        `/Destiny2/${membership.membershipType}/Profile/${membership.membershipId}/?components=102,200,201,205,300`
    );

    const characters = profile.characters?.data || {};
    const instances = profile.itemComponents?.instances?.data || {};
    const raw = [];
    for (const item of profile.profileInventory?.data?.items || []) {
        raw.push({ ...item, where: item.bucketHash === VAULT_BUCKET ? 'Vault' : 'Account' });
    }
    for (const [charId, inv] of Object.entries(profile.characterInventories?.data || {})) {
        const name = CLASS_NAMES[characters[charId]?.classType] || 'Character';
        for (const item of inv.items) raw.push({ ...item, where: name });
    }
    for (const [charId, inv] of Object.entries(profile.characterEquipment?.data || {})) {
        const name = CLASS_NAMES[characters[charId]?.classType] || 'Character';
        for (const item of inv.items) raw.push({ ...item, where: `${name} (equipped)` });
    }

    if (raw.length === 0 && !profile.profileInventory?.data) {
        throw new Error('Bungie returned no inventory. Make sure your Bungie app has the "Read your Destiny 2 vault and character inventory" OAuth scope.');
    }

    // 3. Turn item hashes into names / types / tiers.
    const defs = await getItemDefinitions([...new Set(raw.map((i) => i.itemHash))]);

    inventoryData = raw
        .map((item) => {
            const def = defs[item.itemHash];
            if (!def || (def.itemType !== ITEM_TYPE.ARMOR && def.itemType !== ITEM_TYPE.WEAPON)) return null;
            return {
                id: item.itemInstanceId || `${item.itemHash}-${item.where}`,
                name: def.name,
                icon: def.icon,
                kind: def.itemType === ITEM_TYPE.ARMOR ? 'armor' : 'weapons',
                type: def.typeName,
                tier: def.tier,
                power: instances[item.itemInstanceId]?.primaryStat?.value,
                where: item.where,
            };
        })
        .filter(Boolean)
        .sort((a, b) => (b.power || 0) - (a.power || 0));

    showView('inventory');
    displayInventory();
}

// Fetches DestinyInventoryItemDefinition one hash at a time (with a localStorage cache)
// so we don't have to download the full ~100 MB manifest.
async function getItemDefinitions(hashes) {
    const result = {};
    const missing = [];
    for (const h of hashes) {
        const cached = localStorage.getItem(DEF_CACHE_PREFIX + h);
        if (cached) result[h] = JSON.parse(cached);
        else missing.push(h);
    }

    let done = 0;
    const worker = async () => {
        while (missing.length) {
            const h = missing.pop();
            try {
                const d = await bungieGet(`/Destiny2/Manifest/DestinyInventoryItemDefinition/${h}/`, { auth: false });
                const slim = {
                    name: d.displayProperties?.name || 'Unknown item',
                    icon: d.displayProperties?.icon || '',
                    itemType: d.itemType,
                    typeName: d.itemTypeDisplayName || '',
                    tier: d.inventory?.tierTypeName || '',
                };
                result[h] = slim;
                try { localStorage.setItem(DEF_CACHE_PREFIX + h, JSON.stringify(slim)); } catch { /* quota */ }
            } catch (e) {
                console.warn('Definition lookup failed for', h, e);
            }
            done++;
            setLoadingText(`Looking up item details… ${done} / ${hashes.length}`);
        }
    };
    await Promise.all(Array.from({ length: 8 }, worker));
    return result;
}

// ---------- UI ----------

function displayInventory() {
    const type = itemTypeFilter.value;
    const tier = itemTierFilter.value;
    const items = inventoryData.filter(
        (i) => (type === 'all' || i.kind === type) && (tier === 'all' || i.tier.toLowerCase() === tier)
    );

    inventoryItems.innerHTML = '';
    if (items.length === 0) {
        inventoryItems.innerHTML = '<p>No matching items found.</p>';
        return;
    }

    for (const item of items) {
        const card = document.createElement('div');
        card.className = 'item-card';

        if (item.icon) {
            const img = document.createElement('img');
            img.src = BUNGIE + item.icon;
            img.alt = '';
            img.width = 64;
            img.height = 64;
            card.appendChild(img);
        }

        const name = document.createElement('h3');
        name.className = 'item-name';
        name.textContent = item.name;
        card.appendChild(name);

        const typeTag = document.createElement('span');
        typeTag.className = 'item-type';
        typeTag.textContent = item.type;
        card.appendChild(typeTag);

        const tierTag = document.createElement('span');
        tierTag.className = `item-tier tier-${item.tier.toLowerCase()}`;
        tierTag.textContent = item.tier;
        card.appendChild(document.createTextNode(' '));
        card.appendChild(tierTag);

        const stats = document.createElement('div');
        stats.className = 'item-stats';
        stats.innerHTML = '<div class="stat"><span>Power</span><span class="stat-value"></span></div>'
            + '<div class="stat"><span>Location</span><span class="stat-value"></span></div>';
        const values = stats.querySelectorAll('.stat-value');
        values[0].textContent = item.power ?? '—';
        values[1].textContent = item.where;
        card.appendChild(stats);

        inventoryItems.appendChild(card);
    }
}

function showView(view) {
    loginSection.style.display = view === 'login' || view === 'inventory' ? 'block' : 'none';
    loginBtn.style.display = view === 'login' ? 'inline-block' : 'none';
    userInfo.style.display = view === 'inventory' ? 'block' : 'none';
    inventorySection.style.display = view === 'inventory' ? 'block' : 'none';
    loadingSection.style.display = view === 'loading' ? 'block' : 'none';
    if (view === 'loading') setLoadingText('Please wait while we fetch your inventory data.');
}

function setLoadingText(text) {
    const p = loadingSection.querySelector('p');
    if (p) p.textContent = text;
}

function showError(err) {
    console.error(err);
    showView('login');
    let box = $('error-box');
    if (!box) {
        box = document.createElement('p');
        box.id = 'error-box';
        box.style.color = '#ff6b6b';
        loginSection.querySelector('.container').appendChild(box);
    }
    box.textContent = err.message || String(err);
}
