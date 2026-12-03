const API_KEY = 'a9f4c23a44744d78ac61aa7e0afcd815';
const CLIENT_ID = '42903';

let currentAccount = null;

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
    
    // Load profile for the preselected account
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
            
            currentAccount = null;
        } else {
            // Session was updated, show the user
            showUser();
        }
    }
});

document.getElementById('sign-in').addEventListener('click', signIn);
document.getElementById('sign-out').addEventListener('click', signOut);

// Handle authentication return on page load
handleAuthReturn();

// Show user if already signed in
window.addEventListener('load', () => {
    const session = getSession();
    if (session) {
        showUser();
    }
});