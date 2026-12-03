const API_KEY = 'a9f4c23a44744d78ac61aa7e0afcd815';
const CLIENT_ID = '42903';

function signIn() {
    const state = crypto.randomUUID();
    localStorage.setItem('bungie_oauth_state', state);
    
    const url = new URL('https://www.bungie.net/en/OAuth/Authorize');
    url.searchParams.set('client_id', CLIENT_ID);
    url.searchParams.set('response_type', 'code');
    url.searchParams.set('state', state);
    
    window.open(url, '_blank');
}

document.getElementById('sign-in').addEventListener('click', signIn);