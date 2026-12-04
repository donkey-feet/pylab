const API_KEY = 'a9f4c23a44744d78ac61aa7e0afcd815';
const CLIENT_ID = '42903';

let currentAccount = null;
let profileData = null;

const CLASS_NAMES = ['Titan', 'Hunter', 'Warlock'];

function getSession() {
    const sessionStr = localStorage.getItem('bungie_session');
    if (!sessionStr) return null;
    
    const session = JSON.parse(sessionStr);
    
    if (session.expiresAt <= Date.now()) {
        localStorage.removeItem('bungie_session');
        document.getElementById('error').textContent = 'Session expired, please sign in again';
        return null;
    }
    
    return session;
}

async function showUser() {
    const session = getSession();
    if (!session) return;
    
    const response = await fetch('https://www.bungie.net/Platform/User/GetMembershipsForCurrentUser/', {
        headers: {
            'X-API-Key': API_KEY,
            'Authorization': 'Bearer ' + session.accessToken
        }
    });
    
    const data = await response.json();
    
    if (data.ErrorCode !== 1) {
        document.getElementById('error').textContent = data.Message;
        return;
    }
    
    document.getElementById('user-name').textContent = data.Response.bungieNetUser.uniqueName;
    document.getElementById('sign-in').hidden = true;
    document.getElementById('sign-out').hidden = false;
    
    // Clear the account select
    const select = document.getElementById('account-select');
    select.replaceChildren();
    
    // Add accounts to the dropdown
    for (const m of data.Response.destinyMemberships) {
        const option = document.createElement('option');
        option.value = m.membershipId + ':' + m.membershipType;
        option.textContent = m.displayName;
        
        // Handle cross save
        if (m.crossSaveOverride !== 0 && m.crossSaveOverride !== m.membershipType) {
            option.textContent += ' (cross save: inactive)';
        }
        
        select.appendChild(option);
    }
    
    // Determine preselected account
    let preselected = null;
    const savedAccount = localStorage.getItem('bungie_account');
    if (savedAccount) {
        const parsed = JSON.parse(savedAccount);
        for (const option of select.options) {
            if (option.value === parsed.membershipId + ':' + parsed.membershipType) {
                preselected = option;
                break;
            }
        }
    }
    
    // If no saved account or saved account not found, use primary membership
    if (!preselected && data.Response.primaryMembershipId) {
        for (const option of select.options) {
            if (option.value.startsWith(data.Response.primaryMembershipId + ':')) {
                preselected = option;
                break;
            }
        }
    }
    
    // If no primary membership or no match, use first option
    if (!preselected) {
        preselected = select.options[0];
    }
    
    // Select the preselected account and save it
    preselected.selected = true;
    const parts = preselected.value.split(':');
    currentAccount = { 
        membershipId: parts[0], 
        membershipType: Number(parts[1]) 
    };
    localStorage.setItem('bungie_account', JSON.stringify(currentAccount));
    
    // Show the account dropdown
    select.hidden = false;
    
    // Load profile data for the selected account
    await loadProfile();
}

async function exchangeCode(code) {
    const response = await fetch('https://www.bungie.net/Platform/App/OAuth/Token/', {
        method: 'POST',
        headers: {
            'Content-Type': 'application/x-www-form-urlencoded'
        },
        body: new URLSearchParams({
            grant_type: 'authorization_code',
            code,
            client_id: CLIENT_ID
        })
    });
    
    if (!response.ok) {
        const errorData = await response.json();
        document.getElementById('error').textContent = `${errorData.error} ${errorData.error_description}`;
        return;
    }
    
    const data = await response.json();
    localStorage.setItem('bungie_session', JSON.stringify({
        accessToken: data.access_token,
        expiresAt: Date.now() + data.expires_in * 1000
    }));
    
    // Show the user after successful token exchange
    showUser();
}

function handleAuthReturn() {
    const params = new URLSearchParams(location.search);
    
    // Remove the code and state from the URL
    if (params.has('code') || params.has('error')) {
        history.replaceState(null, '', location.pathname);
    }
    
    if (params.has('error')) {
        document.getElementById('error').textContent = `${params.get('error')} ${params.get('error_description')}`;
        return;
    }
    
    if (params.has('code')) {
        const state = params.get('state');
        const savedState = localStorage.getItem('bungie_oauth_state');
        
        if (state !== savedState) {
            document.getElementById('error').textContent = 'Sign in failed: state mismatch';
            return;
        }
        
        // Remove the saved state
        localStorage.removeItem('bungie_oauth_state');
        
        // Exchange the code for a token
        exchangeCode(params.get('code'));
    }
}

function signIn() {
    const state = crypto.randomUUID();
    localStorage.setItem('bungie_oauth_state', state);
    
    const url = new URL('https://www.bungie.net/en/OAuth/Authorize');
    url.searchParams.set('client_id', CLIENT_ID);
    url.searchParams.set('response_type', 'code');
    url.searchParams.set('state', state);
    
    window.open(url, '_blank');
}

function signOut() {
    localStorage.removeItem('bungie_session');
    document.getElementById('user-name').textContent = '';
    document.getElementById('error').textContent = '';
    document.getElementById('sign-in').hidden = false;
    document.getElementById('sign-out').hidden = true;
    
    // Clear account dropdown and characters
    const select = document.getElementById('account-select');
    select.replaceChildren();
    select.hidden = true;
    
    document.getElementById('characters').replaceChildren();
    
    currentAccount = null;
}

// Handle storage events for session changes across tabs
window.addEventListener('storage', e => {
    if (e.key === 'bungie_session') {
        if (e.newValue === null) {
            // Session was removed, reset the page
            document.getElementById('user-name').textContent = '';
            document.getElementById('error').textContent = '';
            document.getElementById('sign-in').hidden = false;
            document.getElementById('sign-out').hidden = true;
            
            // Clear account dropdown and characters
            const select = document.getElementById('account-select');
            select.replaceChildren();
            select.hidden = true;
            
            document.getElementById('characters').replaceChildren();
            document.getElementById('vault').replaceChildren();
            
            currentAccount = null;
        } else {
            // Session was updated, show the user
            showUser();
        }
    }
});

document.getElementById('sign-in').addEventListener('click', signIn);
document.getElementById('sign-out').addEventListener('click', signOut);

// Handle account selection change
document.getElementById('account-select').addEventListener('change', function() {
    const parts = this.value.split(':');
    currentAccount = { 
        membershipId: parts[0], 
        membershipType: Number(parts[1]) 
    };
    localStorage.setItem('bungie_account', JSON.stringify(currentAccount));
    loadProfile();
});

// Handle authentication return on page load
handleAuthReturn();

// Show user if already signed in
window.addEventListener('load', () => {
    const session = getSession();
    if (session) {
        showUser();
    }
});

async function loadProfile() {
    const session = getSession();
    if (!session || !currentAccount) return;
    
    const account = currentAccount;
    
    // Clear error and characters display
    document.getElementById('error').textContent = '';
    document.getElementById('characters').replaceChildren();
    document.getElementById('vault').replaceChildren();
    
    try {
        const response = await fetch('https://www.bungie.net/Platform/Destiny2/' + account.membershipType + '/Profile/' + account.membershipId + '/?components=102,200,201,205,300', { 
            headers: { 
                'X-API-Key': API_KEY, 
                'Authorization': 'Bearer ' + session.accessToken 
            } 
        });
        
        const data = await response.json();
        
        if (data.ErrorCode !== 1) {
            document.getElementById('error').textContent = data.Message;
            return;
        }
        
        // If user switched accounts meanwhile, stop
        if (currentAccount !== account) {
            return;
        }
        
        profileData = data.Response;
        
        // Create character sections
        for (const [characterId, character] of Object.entries(profileData.characters.data)) {
            const section = document.createElement('section');
            section.dataset.characterId = characterId;
            
            const h2 = document.createElement('h2');
            h2.textContent = CLASS_NAMES[character.classType] + ' ' + character.light;
            section.appendChild(h2);
            
            document.getElementById('characters').appendChild(section);
        }
        
        // Render equipment for the characters
        await renderEquipment(account);
        
        // Render vault items
        await renderVault(account);
    } catch (err) {
        document.getElementById('error').textContent = err.message;
    }
}

async function renderEquipment(account) {
    if (!profileData) return;
    
    const characterSections = document.querySelectorAll('#characters section');
    
    for (const section of characterSections) {
        const characterId = section.dataset.characterId;
        
        // Get the equipped items for this character
        const characterEquipment = profileData.characterEquipment.data[characterId];
        if (!characterEquipment || !characterEquipment.items) continue;
        
        const equippedItems = characterEquipment.items;
        
        // Get manifest data for each item
        const defs = await Promise.all(equippedItems.map(async (item) => {
            return await getManifest(item.itemHash);
        }));
        
        // If user switched accounts meanwhile, stop
        if (currentAccount !== account) {
            return;
        }
        
        // Create cards for each equipped item
        for (let i = 0; i < equippedItems.length; i++) {
            const item = equippedItems[i];
            const def = defs[i];
            
            if (def.itemType !== 2 && def.itemType !== 3) continue;
            
            const card = document.createElement('div');
            card.className = 'item-card';
            
            // Create image
            const img = document.createElement('img');
            img.src = 'https://www.bungie.net' + def.icon;
            img.alt = def.name;
            card.appendChild(img);
            
            // Create name div
            const nameDiv = document.createElement('div');
            nameDiv.textContent = def.name;
            card.appendChild(nameDiv);
            
            // Create tier div
            const tierDiv = document.createElement('div');
            tierDiv.textContent = def.tier;
            card.appendChild(tierDiv);
            
            // Create power level div if available
            const instanceData = profileData.itemComponents.instances.data[item.itemInstanceId];
            if (instanceData && instanceData.primaryStat) {
                const powerDiv = document.createElement('div');
                powerDiv.textContent = instanceData.primaryStat.value;
                card.appendChild(powerDiv);
            }
            
            section.appendChild(card);
        }
    }
}

async function renderVault(account) {
    if (!profileData) return;
    
    // Clear the vault display
    const vaultElement = document.getElementById('vault');
    vaultElement.replaceChildren();
    
    // Add vault heading
    const h2 = document.createElement('h2');
    h2.textContent = 'Vault';
    vaultElement.appendChild(h2);
    
    // Get all vault items (component 102)
    const vaultItems = profileData.profileInventory.data.items;
    
    if (!vaultItems || vaultItems.length === 0) {
        return;
    }
    
    // Collect unique item hashes to fetch definitions
    const itemHashes = [...new Set(vaultItems.map(item => item.itemHash))];
    
    // Fetch all definitions in parallel
    const defs = await Promise.all(itemHashes.map(async (hash) => {
        return await getManifest(hash);
    }));
    
    // Create a hash map for quick lookup
    const defMap = {};
    for (let i = 0; i < itemHashes.length; i++) {
        defMap[itemHashes[i]] = defs[i];
    }
    
    // If user switched accounts meanwhile, stop
    if (currentAccount !== account) {
        return;
    }
    
    // Build cards for each vault item
    for (const item of vaultItems) {
        const def = defMap[item.itemHash];
        
        // Skip non-armor and non-weapon items
        if (def.itemType !== 2 && def.itemType !== 3) {
            continue;
        }
        
        const card = document.createElement('div');
        card.className = 'item-card';
        
        // Create image
        const img = document.createElement('img');
        img.src = 'https://www.bungie.net' + def.icon;
        img.alt = def.name;
        card.appendChild(img);
        
        // Create name div
        const nameDiv = document.createElement('div');
        nameDiv.textContent = def.name;
        card.appendChild(nameDiv);
        
        // Create tier div
        const tierDiv = document.createElement('div');
        tierDiv.textContent = def.tier;
        card.appendChild(tierDiv);
        
        // Create power level div if available
        const instanceData = profileData.itemComponents.instances.data[item.itemInstanceId];
        if (instanceData && instanceData.primaryStat) {
            const powerDiv = document.createElement('div');
            powerDiv.textContent = instanceData.primaryStat.value;
            card.appendChild(powerDiv);
        }
        
        vaultElement.appendChild(card);
    }
}

async function getManifest(itemHash) {
    const cacheKey = 'manifest_' + itemHash;
    
    // Check if already cached
    const cached = localStorage.getItem(cacheKey);
    if (cached) {
        return JSON.parse(cached);
    }
    
    // Fetch from API
    const response = await fetch('https://www.bungie.net/Platform/Destiny2/Manifest/DestinyInventoryItemDefinition/' + itemHash + '/', { 
        headers: { 'X-API-Key': API_KEY } 
    });
    
    const data = await response.json();
    
    if (data.ErrorCode !== 1) {
        throw new Error(data.Message);
    }
    
    // Handle case where definition is not found
    if (!data.Response) {
        throw new Error('Item definition not found: ' + itemHash);
    }
    
    const r = data.Response;
    
    // Cache only the fields we need
    const manifestData = {
        name: r.displayProperties.name,
        icon: r.displayProperties.icon,
        tier: r.inventory.tierTypeName,
        itemType: r.itemType
    };
    
    localStorage.setItem(cacheKey, JSON.stringify(manifestData));
    
    return manifestData;
}

function signOut() {
    localStorage.removeItem('bungie_session');
    document.getElementById('user-name').textContent = '';
    document.getElementById('error').textContent = '';
    document.getElementById('sign-in').hidden = false;
    document.getElementById('sign-out').hidden = true;
    
    // Clear account dropdown and characters
    const select = document.getElementById('account-select');
    select.replaceChildren();
    select.hidden = true;
    
    document.getElementById('characters').replaceChildren();
    document.getElementById('vault').replaceChildren();
    
    currentAccount = null;
}