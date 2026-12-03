// Global variables
let currentUser = null;
let inventoryData = [];
let bungieApiKey = '';
let clientId = '';
let redirectUrl = '';

// DOM Elements - Define them here so they're available throughout the script
const loginSection = document.getElementById('login-section');
const inventorySection = document.getElementById('inventory-section');
const loadingSection = document.getElementById('loading-section');
const loginBtn = document.getElementById('login-btn');
const logoutBtn = document.getElementById('logout-btn');
const userInfo = document.getElementById('user-info');
const usernameSpan = document.getElementById('username');
const inventoryItems = document.getElementById('inventory-items');
const itemTypeFilter = document.getElementById('item-type-filter');
const itemTierFilter = document.getElementById('item-tier-filter');

// Set API credentials - these should come from your secure configuration
function setCredentials(apiKey, client, redirect) {
    bungieApiKey = apiKey;
    clientId = client;
    redirectUrl = redirect;
}

// Initialize the app
document.addEventListener('DOMContentLoaded', function() {
    // Load configuration when script loads
    function initializeApp() {
        try {
            // Set fallback values for GitHub Pages deployment
            // These are the default values that will work with the current setup
            bungieApiKey = 'a9f4c23a44744d78ac61aa7e0afcd815';
            clientId = '42903';
            // For local development, we'll use localhost instead of GitHub Pages
            if (window.location.hostname === 'localhost' || window.location.hostname === '127.0.0.1') {
                redirectUrl = 'http://localhost:8080/index.html';
            } else {
                redirectUrl = 'https://donkey-feet.github.io/pylab/D2/index.html';
            }
            
            console.log('Configuration loaded successfully');
            console.log('Client ID:', clientId);
            console.log('Redirect URL:', redirectUrl);
        } catch (error) {
            console.error('Failed to load configuration, using fallback values:', error);
            // Fallback - these should be replaced with actual values for your app
            bungieApiKey = 'a9f4c23a44744d78ac61aa7e0afcd815';
            clientId = '42903';
            redirectUrl = 'https://donkey-feet.github.io/pylab/D2/index.html';
        }
        
        // Add error handling for missing configuration
        if (!clientId || !redirectUrl) {
            console.error('Missing Bungie API configuration. Please check your config.js file.');
            alert('Configuration error: Missing Bungie API credentials. Please check the console for details.');
        }
        
        // Check if we have a code parameter in the URL (OAuth callback)
        checkForAuthCode();
        
        // Set up event listeners after DOM is ready
        if (loginBtn) {
            loginBtn.addEventListener('click', handleLogin);
        } else {
            console.error('Login button not found');
        }
        
        if (logoutBtn) {
            logoutBtn.addEventListener('click', handleLogout);
        } else {
            console.error('Logout button not found');
        }
        
        if (itemTypeFilter) {
            itemTypeFilter.addEventListener('change', filterInventory);
        } else {
            console.error('Item type filter not found');
        }
        
        if (itemTierFilter) {
            itemTierFilter.addEventListener('change', filterInventory);
        } else {
            console.error('Item tier filter not found');
        }
    }
    
    initializeApp();
});

// Check for OAuth authorization code in URL parameters
function checkForAuthCode() {
    const urlParams = new URLSearchParams(window.location.search);
    const code = urlParams.get('code');
    
    if (code) {
        console.log('Authorization code received:', code);
        // Exchange the code for a token (this would normally be done on a backend)
        // For now, we'll just store it in localStorage as a demonstration
        localStorage.setItem('bungie_auth_code', code);
        // Show the user that they're logged in
        simulateLogin();
        // Remove the code from URL to prevent re-processing
        window.history.replaceState({}, document.title, window.location.pathname);
    }
}

// Simulate login after receiving authorization code
function simulateLogin() {
    console.log('Simulating login with received authorization code');
    
    // Show user info section
    userInfo.style.display = 'block';
    loginSection.style.display = 'none';
    inventorySection.style.display = 'block';
    loadingSection.style.display = 'none';
    
    // Set a fake username for demonstration purposes
    usernameSpan.textContent = 'Demo User';
    
    // In a real implementation, you would:
    // 1. Exchange the authorization code for an access token via your backend
    // 2. Store the token securely
    // 3. Fetch user data from Bungie API
    // 4. Load inventory items
    
    console.log('User logged in successfully');
}

// Handle login button click - redirect to Bungie OAuth
function handleLogin() {
    console.log('Login button clicked');
    console.log('Client ID:', clientId);
    console.log('Redirect URL:', redirectUrl);
    
    // Check if we have credentials configured
    if (!clientId || !redirectUrl) {
        alert('Please configure your Bungie API credentials in config.js');
        console.error('Missing credentials for login');
        return;
    }
    
    // Redirect to Bungie's OAuth endpoint with your credentials
    const authUrl = `https://www.bungie.net/en/OAuth/Authorize?client_id=${clientId}&response_type=code&redirect_uri=${encodeURIComponent(redirectUrl)}&scope=ReadUserData`;
    
    console.log('Redirecting to:', authUrl);
    window.location.href = authUrl;
}

// Handle logout button click
function handleLogout() {
    currentUser = null;
    showLoginSection();
    // Clear any stored tokens or session data
    localStorage.removeItem('bungie_token');
    localStorage.removeItem('bungie_auth_code');
    console.log('Logged out successfully');
}

// Show login section and hide inventory
function showLoginSection() {
    loginSection.style.display = 'block';
    inventorySection.style.display = 'none';
    loadingSection.style.display = 'none';
    userInfo.style.display = 'none';
}

// Placeholder functions for inventory filtering (not implemented yet)
function filterInventory() {
    // This would be implemented to filter the inventory items
    console.log('Filtering inventory...');
}

// Show inventory section
function showInventorySection() {
    loginSection.style.display = 'none';
    inventorySection.style.display = 'block';
    loadingSection.style.display = 'none';
    userInfo.style.display = 'block';
}

// Filter inventory items
function filterInventory() {
    // Implementation would go here
    console.log('Filtering inventory...');
}

// Show loading section
function showLoadingSection() {
    loginSection.style.display = 'none';
    inventorySection.style.display = 'none';
    loadingSection.style.display = 'block';
}

// Simulate logged in user for demo purposes (remove this in production)
// function simulateLoggedInUser() {
//     currentUser = { displayName: 'Demo User' };
//     usernameSpan.textContent = currentUser.displayName;
//     showInventorySection();
// }

// Handle login button click - redirect to Bungie OAuth
function handleLogin() {
    console.log('Login button clicked');
    console.log('Client ID:', clientId);
    console.log('Redirect URL:', redirectUrl);
    
    // Check if we have credentials configured
    if (!clientId || !redirectUrl) {
        alert('Please configure your Bungie API credentials in config.js');
        console.error('Missing credentials for login');
        return;
    }
    
    // Redirect to Bungie's OAuth endpoint with your credentials
    const authUrl = `https://www.bungie.net/en/OAuth/Authorize?client_id=${clientId}&response_type=code&redirect_uri=${encodeURIComponent(redirectUrl)}&scope=ReadUserData`;
    
    console.log('Redirecting to:', authUrl);
    window.location.href = authUrl;
}

// Handle logout button click
function handleLogout() {
    currentUser = null;
    showLoginSection();
    // Clear any stored tokens or session data
    localStorage.removeItem('bungie_token');
}

// Show inventory section and hide login section
function showInventorySection() {
    loginSection.style.display = 'none';
    inventorySection.style.display = 'block';
    loadingSection.style.display = 'none';
    
    usernameSpan.textContent = currentUser.name;
    userInfo.style.display = 'block';
}

// Show login section and hide inventory section
function showLoginSection() {
    loginSection.style.display = 'block';
    inventorySection.style.display = 'none';
    loadingSection.style.display = 'none';
    userInfo.style.display = 'none';
}

// Show loading section
function showLoadingSection() {
    loginSection.style.display = 'none';
    inventorySection.style.display = 'none';
    loadingSection.style.display = 'block';
}

// Load inventory data from Bungie API (real implementation)
function loadInventoryData() {
    // In a real app, this would make an API call to Bungie's API
    // This is where you'd use your actual API key and token
    
    showLoadingSection();
    
    // Simulate API delay
    setTimeout(() => {
        inventoryData = [
            {
                id: '1',
                name: 'Voidwalker Armor',
                type: 'armor',
                tier: 'legendary',
                icon: 'armor-icon.png',
                stats: [
                    { name: 'Mobility', value: 30 },
                    { name: 'Resilience', value: 45 },
                    { name: 'Recovery', value: 25 }
                ]
            },
            {
                id: '2',
                name: 'Arc Storm Rifle',
                type: 'weapons',
                tier: 'epic',
                icon: 'weapon-icon.png',
                stats: [
                    { name: 'Damage', value: 85 },
                    { name: 'Range', value: 60 },
                    { name: 'Rate of Fire', value: 70 }
                ]
            },
            {
                id: '3',
                name: 'Solar Shield',
                type: 'armor',
                tier: 'rare',
                icon: 'armor-icon.png',
                stats: [
                    { name: 'Mobility', value: 25 },
                    { name: 'Resilience', value: 50 },
                    { name: 'Recovery', value: 30 }
                ]
            },
            {
                id: '4',
                name: 'Kinetic Blaster',
                type: 'weapons',
                tier: 'uncommon',
                icon: 'weapon-icon.png',
                stats: [
                    { name: 'Damage', value: 70 },
                    { name: 'Range', value: 75 },
                    { name: 'Rate of Fire', value: 65 }
                ]
            },
            {
                id: '5',
                name: 'Void Helmet',
                type: 'armor',
                tier: 'epic',
                icon: 'armor-icon.png',
                stats: [
                    { name: 'Mobility', value: 35 },
                    { name: 'Resilience', value: 40 },
                    { name: 'Recovery', value: 20 }
                ]
            },
            {
                id: '6',
                name: 'Arc Rifle',
                type: 'weapons',
                tier: 'legendary',
                icon: 'weapon-icon.png',
                stats: [
                    { name: 'Damage', value: 95 },
                    { name: 'Range', value: 50 },
                    { name: 'Rate of Fire', value: 80 }
                ]
            }
        ];
        
        displayInventory();
    }, 1000);
}

// Process the OAuth callback and get user data
function processOAuthCallback() {
    const urlParams = new URLSearchParams(window.location.search);
    const code = urlParams.get('code');
    
    if (code) {
        // Exchange authorization code for access token
        // In a real app, you'd make an API call to Bungie's token endpoint
        // This would involve your client_id and client_secret
        
        showLoadingSection();
        
        // Simulate getting the token
        setTimeout(() => {
            // Mock user data (in a real app, this would come from Bungie API)
            currentUser = {
                name: 'DestinyPlayer',
                membershipId: '123456789',
                platform: 'Xbox'
            };
            
            localStorage.setItem('bungie_token', 'mock_token_12345');
            showInventorySection();
            loadInventoryData();
        }, 1000);
    }
}

// Check if we're on the callback page
if (window.location.search.includes('code=')) {
    processOAuthCallback();
}

// Display inventory items
function displayInventory() {
    inventoryItems.innerHTML = '';
    
    if (inventoryData.length === 0) {
        inventoryItems.innerHTML = '<p>No items found in your inventory.</p>';
        return;
    }
    
    inventoryData.forEach(item => {
        const itemCard = createItemCard(item);
        inventoryItems.appendChild(itemCard);
    });
}

// Create item card element
function createItemCard(item) {
    const card = document.createElement('div');
    card.className = 'item-card';
    
    // Get tier class for styling
    const tierClass = `tier-${item.tier}`;
    
    // Build stats HTML
    let statsHtml = '';
    if (item.stats && item.stats.length > 0) {
        statsHtml = '<div class="item-stats">';
        item.stats.forEach(stat => {
            statsHtml += `
                <div class="stat">
                    <span>${stat.name}</span>
                    <span class="stat-value">${stat.value}</span>
                </div>
            `;
        });
        statsHtml += '</div>';
    }
    
    card.innerHTML = `
        <h3 class="item-name">${item.name}</h3>
        <span class="item-type">${item.type.charAt(0).toUpperCase() + item.type.slice(1)}</span>
        <span class="item-tier ${tierClass}">${item.tier.charAt(0).toUpperCase() + item.tier.slice(1)}</span>
        ${statsHtml}
    `;
    
    return card;
}

// Filter inventory based on selections
function filterInventory() {
    const itemType = itemTypeFilter.value;
    const itemTier = itemTierFilter.value;
    
    // In a real app, this would filter the actual data
    // For now, we'll just reload with mock data
    displayInventory();
}

// Mock Bungie API functions (these would be replaced with real API calls)
const BungieAPI = {
    // This would normally handle authentication and API calls to Bungie's servers
    getMembershipData: function() {
        return new Promise((resolve) => {
            setTimeout(() => {
                resolve({
                    membershipId: '123456789',
                    platform: 'Xbox',
                    displayName: 'DestinyPlayer'
                });
            }, 500);
        });
    },
    
    getInventory: function(membershipId, platform) {
        return new Promise((resolve) => {
            setTimeout(() => {
                // Return mock inventory data
                resolve(inventoryData);
            }, 1000);
        });
    }
};

// In a real implementation, you would set up the actual Bungie API integration like this:
/*
function authenticateWithBungie() {
    // Redirect to Bungie's OAuth endpoint
    window.location.href = 'https://www.bungie.net/en/OAuth/Authorize?client_id=YOUR_CLIENT_ID&response_type=code&redirect_uri=YOUR_REDIRECT_URI';
}

// After successful authentication, get user data and inventory
async function fetchUserData() {
    try {
        const userData = await BungieAPI.getMembershipData();
        currentUser = userData;
        
        // Load inventory data
        const inventory = await BungieAPI.getInventory(userData.membershipId, userData.platform);
        inventoryData = inventory;
        
        displayInventory();
        showInventorySection();
    } catch (error) {
        console.error('Error fetching user data:', error);
        alert('Failed to fetch user data. Please try again.');
    }
}
*/