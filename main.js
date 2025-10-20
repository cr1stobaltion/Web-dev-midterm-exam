// Main application module for Omega Sentinel
const Main = {
    // Initialize the application
    init: function() {
        Utils.initializeDefaultUser();
        
        // Check authentication status on page load
        const currentUser = Auth.getCurrentUser();
        if (currentUser) {
            this.updateUIForLoggedInUser(currentUser);
        }
        
        this.setupEventListeners();
    },

    // Update UI for logged in user
    updateUIForLoggedInUser: function(user) {
        const usernameDisplay = document.getElementById('usernameDisplay');
        const userAvatar = document.getElementById('userAvatar');
        const logoutBtn = document.getElementById('logoutBtn');

        if (usernameDisplay) usernameDisplay.textContent = user.username;
        if (userAvatar) userAvatar.textContent = user.username.charAt(0).toUpperCase();
        if (logoutBtn) logoutBtn.textContent = 'Logout';
    },

    // Load leaderboard data
    loadLeaderboard: function() {
        const topSurvivorsContainer = document.getElementById('top-survivors');
        const mostAtomizedContainer = document.getElementById('most-atomized');

        if (!topSurvivorsContainer || !mostAtomizedContainer) return;

        // Generate fake leaderboard data
        const survivors = [
            { username: 'CriticalThinker', score: 98, atoms: 45, brainrot: 1 },
            { username: 'LogicMaster', score: 95, atoms: 38, brainrot: 2 },
            { username: 'RationalOne', score: 92, atoms: 32, brainrot: 3 },
            { username: 'MindfulPoster', score: 89, atoms: 29, brainrot: 4 },
            { username: 'ThoughtLeader', score: 87, atoms: 26, brainrot: 5 }
        ];
        
        const atomized = [
            { username: 'SigmaGrindset', score: 12, atoms: 2, brainrot: 28 },
            { username: 'SkibidiFan', score: 15, atoms: 3, brainrot: 25 },
            { username: 'OhioResident', score: 18, atoms: 4, brainrot: 22 },
            { username: 'RizzMaster', score: 21, atoms: 5, brainrot: 19 },
            { username: 'GyattEnthusiast', score: 24, atoms: 6, brainrot: 16 }
        ];
        
        topSurvivorsContainer.innerHTML = '';
        mostAtomizedContainer.innerHTML = '';
        
        survivors.forEach((user, index) => {
            const item = document.createElement('div');
            item.className = 'leaderboard-item';
            item.innerHTML = `
                <div class="rank ${index < 3 ? `rank-${index+1}` : ''}">${index+1}</div>
                <div class="avatar">${user.username.charAt(0)}</div>
                <div>
                    <div class="post-author">${user.username}</div>
                    <div>Score: ${user.score} | Atoms: ${user.atoms}</div>
                </div>
            `;
            topSurvivorsContainer.appendChild(item);
        });
        
        atomized.forEach((user, index) => {
            const item = document.createElement('div');
            item.className = 'leaderboard-item';
            item.innerHTML = `
                <div class="rank">${index+1}</div>
                <div class="avatar">${user.username.charAt(0)}</div>
                <div>
                    <div class="post-author">${user.username}</div>
                    <div>Brainrot: ${user.brainrot} | Atoms: ${user.atoms}</div>
                </div>
            `;
            mostAtomizedContainer.appendChild(item);
        });
    },

    // Setup global event listeners
    setupEventListeners: function() {
        // Global logout button handler
        const logoutBtn = document.getElementById('logoutBtn');
        if (logoutBtn) {
            logoutBtn.addEventListener('click', function(e) {
                e.preventDefault();
                Auth.logout();
                window.location.href = 'pages/login.html';
            });
        }

        // Global store purchase buttons
        document.querySelectorAll('.purchase-btn').forEach(btn => {
            btn.addEventListener('click', function(e) {
                e.preventDefault();
                Utils.showNotification('Payment Declined — Classified User', 'error');
            });
        });

        // Global simulator atomize buttons
        document.querySelectorAll('.atomize-btn').forEach(btn => {
            btn.addEventListener('click', function(e) {
                e.preventDefault();
                const sample = e.target.closest('.brainrot-sample');
                if (sample) {
                    sample.classList.add('atomized');
                    setTimeout(() => {
                        sample.remove();
                        Utils.showNotification('Brainrot content atomized!', 'success');
                    }, 800);
                }
            });
        });

        // Global navigation active state
        this.setupNavigation();
    },

    // Setup navigation active states
    setupNavigation: function() {
        const currentPage = window.location.pathname.split('/').pop();
        const navLinks = document.querySelectorAll('nav a');
        
        navLinks.forEach(link => {
            const linkHref = link.getAttribute('href');
            if (linkHref === currentPage || (currentPage === '' && linkHref === 'index.html')) {
                link.style.backgroundColor = 'rgba(255, 255, 255, 0.15)';
            }
        });
    },

    // Check if user is on a protected page
    checkProtectedPage: function() {
        const protectedPages = [
            'feed.html', 'profile.html', 'leaderboard.html', 
            'labs.html', 'mission.html', 'status.html', 
            'archive.html', 'store.html', 'simulator.html'
        ];
        
        const currentPage = window.location.pathname.split('/').pop();
        
        if (protectedPages.includes(currentPage) && !Auth.checkAuth()) {
            window.location.href = 'pages/login.html';
            return false;
        }
        return true;
    },

    // Initialize feed if on feed page
    initFeed: function() {
        if (window.location.pathname.includes('feed.html')) {
            Posts.initFeed();
        }
    },

    // Initialize profile if on profile page
    initProfile: function() {
        if (window.location.pathname.includes('profile.html')) {
            Posts.loadProfileData();
        }
    },

    // Initialize leaderboard if on leaderboard page
    initLeaderboard: function() {
        if (window.location.pathname.includes('leaderboard.html')) {
            this.loadLeaderboard();
        }
    }
};

// Initialize the application when DOM is loaded
document.addEventListener('DOMContentLoaded', function() {
    Main.init();
    
    // Check if we're on a protected page
    if (Main.checkProtectedPage()) {
        // Initialize page-specific functionality
        Main.initFeed();
        Main.initProfile();
        Main.initLeaderboard();
        
        // Update UI for logged in user
        const currentUser = Auth.getCurrentUser();
        if (currentUser) {
            Main.updateUIForLoggedInUser(currentUser);
        }
    }
});

// Global error handler
window.addEventListener('error', function(e) {
    console.error('Global error:', e.error);
    Utils.showNotification('An error occurred. Please try again.', 'error');
});

// Handle page unload
window.addEventListener('beforeunload', function() {
    // Clean up any temporary data if needed
});