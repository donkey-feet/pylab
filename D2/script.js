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

// Load configuration from config.js
// For GitHub Pages deployment, we'll use a fallback approach since direct imports may not work properly
let BUNGIE_API_KEY = 'a9f4c23a44744d78ac61aa7e0afcd815';
let CLIENT_ID = '42903';
let REDIRECT_URL = 'https://donkey-feet.github.io/pylab/D2/index.html';

// Try to load from config.js if available (this works in local development but not always on GitHub Pages)
// Note: This approach may not work reliably on GitHub Pages due to module loading issues
// For production, the actual configuration should be in a separate file or loaded via other means
console.log('Using fallback configuration for GitHub Pages compatibility');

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
            console.log('=== STARTING APPLICATION INITIALIZATION ===');
            console.log('Current hostname:', window.location.hostname);
            
            // Set credentials from config.js (or fallback values)
            bungieApiKey = BUNGIE_API_KEY;
            clientId = CLIENT_ID;
            
            // For local development, we'll use localhost instead of GitHub Pages
            if (window.location.hostname === 'localhost' || window.location.hostname === '127.0.0.1') {
                redirectUrl = 'http://localhost:8080/index.html';
            } else {
                // For GitHub Pages deployment, use the actual GitHub Pages URL from config
                redirectUrl = REDIRECT_URL;
            }
            
            console.log('Configuration loaded successfully');
            console.log('Client ID:', clientId);
            console.log('Redirect URL:', redirectUrl);
            
            // Check for OAuth authorization code in URL parameters (this is where we debug)
            console.log('About to check for auth code...');
            checkForAuthCode();
            console.log('Finished checking for auth code.');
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
        
        // Set up event listeners after DOM is ready
        if (loginBtn) {
            console.log('Setting up login button event listener');
            loginBtn.addEventListener('click', handleLogin);
        } else {
            console.error('Login button not found');
        }
        
        if (logoutBtn) {
            console.log('Setting up logout button event listener');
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
    console.log('Checking for authorization code in URL');
    const urlParams = new URLSearchParams(window.location.search);
    const code = urlParams.get('code');
    
    console.log('URL search params:', window.location.search);
    console.log('Authorization code found:', code);
    
    if (code) {
        console.log('Authorization code received:', code);
        // Exchange the code for a token (this would normally be done on a backend)
        // For now, we'll just store it in localStorage as a demonstration
        localStorage.setItem('bungie_auth_code', code);
        // Show the user that they're logged in
        simulateLogin();
        // Remove the code from URL to prevent re-processing
        window.history.replaceState({}, document.title, window.location.pathname);
    } else {
        console.log('No authorization code found in URL');
    }
}

// Simulate login after receiving authorization code
function simulateLogin() {
    console.log('Simulating login with received authorization code');
    console.log('userInfo element:', userInfo);
    console.log('loginSection element:', loginSection);
    console.log('inventorySection element:', inventorySection);
    console.log('loadingSection element:', loadingSection);
    
    // Show user info section
    if (userInfo) {
        console.log('Showing userInfo section');
        userInfo.style.display = 'block';
    } else {
        console.log('userInfo element not found');
    }
    
    if (loginSection) {
        console.log('Hiding loginSection');
        loginSection.style.display = 'none';
    } else {
        console.log('loginSection element not found');
    }
    
    if (inventorySection) {
        console.log('Showing inventorySection');
        inventorySection.style.display = 'block';
    } else {
        console.log('inventorySection element not found');
    }
    
    if (loadingSection) {
        console.log('Hiding loadingSection');
        loadingSection.style.display = 'none';
    } else {
        console.log('loadingSection element not found');
    }
    
    // Set a fake username for demonstration purposes
    if (usernameSpan) {
        console.log('Setting username to Demo User');
        usernameSpan.textContent = 'Demo User';
    } else {
        console.log('usernameSpan element not found');
    }
    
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
    // Note: Bungie doesn't allow specifying scope parameter, it's configured on the app registration
    const authUrl = `https://www.bungie.net/en/OAuth/Authorize?client_id=${clientId}&response_type=code&redirect_uri=${encodeURIComponent(redirectUrl)}`;
    
    console.log('Redirecting to:', authUrl);
    
    // Add a small delay to ensure logs are visible before redirect
    setTimeout(() => {
        window.location.href = authUrl;
    }, 200);
}

// Handle logout button click
function handleLogout() {
    console.log('Logout clicked');
    
    // Clear any stored authentication data
    localStorage.removeItem('bungie_auth_code');
    
    // Show login section
    if (loginSection) loginSection.style.display = 'block';
    if (inventorySection) inventorySection.style.display = 'none';
    if (userInfo) userInfo.style.display = 'none';
    if (loadingSection) loadingSection.style.display = 'block';
    
    console.log('User logged out successfully');
}

// Filter inventory items
function filterInventory() {
    // Implementation for filtering inventory items
    console.log('Filtering inventory...');
}