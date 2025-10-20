// Authentication module for Omega Sentinel
const Auth = {
    // Default demo credentials
    DEFAULT_USERNAME: 'amiel103',
    DEFAULT_PASSWORD: 'sanaolpapapdol',

    // Get current user from localStorage
    getCurrentUser: function() {
        try {
            return JSON.parse(localStorage.getItem('omegaCurrentUser')) || null;
        } catch (error) {
            console.error('Error getting current user:', error);
            return null;
        }
    },

    // Set current user
    setCurrentUser: function(user) {
        try {
            localStorage.setItem('omegaCurrentUser', JSON.stringify(user));
        } catch (error) {
            console.error('Error setting current user:', error);
        }
    },

    // Check if user is authenticated
    checkAuth: function() {
        const currentUser = this.getCurrentUser();
        if (!currentUser) return false;

        // Verify user still exists in users list
        try {
            const users = JSON.parse(localStorage.getItem('omegaUsers')) || [];
            const userExists = users.find(u => u.id === currentUser.id);
            return !!userExists;
        } catch (error) {
            console.error('Error checking auth:', error);
            return false;
        }
    },

    // Get all users
    getAllUsers: function() {
        try {
            return JSON.parse(localStorage.getItem('omegaUsers')) || [];
        } catch (error) {
            console.error('Error getting users:', error);
            return [];
        }
    },

    // Save all users
    saveAllUsers: function(users) {
        try {
            localStorage.setItem('omegaUsers', JSON.stringify(users));
        } catch (error) {
            console.error('Error saving users:', error);
        }
    },

    // Login function
    login: function(username, password) {
        const users = this.getAllUsers();
        const user = users.find(u => u.username === username && u.password === password);
        
        if (user) {
            this.setCurrentUser(user);
            Utils.showNotification(`Welcome back, ${user.username}!`, 'success');
            return true;
        }
        return false;
    },

    // Signup function
    signup: function(username, email, password) {
        const users = this.getAllUsers();
        
        // Check if user already exists
        if (users.find(u => u.username === username)) {
            Utils.showNotification('Username already exists', 'error');
            return false;
        }

        // Validate email format
        if (!this.validateEmail(email)) {
            Utils.showNotification('Please enter a valid email address', 'error');
            return false;
        }

        // Validate password strength
        if (password.length < 6) {
            Utils.showNotification('Password must be at least 6 characters long', 'error');
            return false;
        }
        
        const newUser = {
            id: Utils.generateId(),
            username,
            email,
            password,
            joinDate: new Date().toISOString(),
            posts: 0,
            atoms: 0,
            brainrotDetected: 0,
            level: 1,
            experience: 0
        };
        
        users.push(newUser);
        this.saveAllUsers(users);
        this.setCurrentUser(newUser);
        
        Utils.showNotification(`Welcome to Omega Sentinel, ${newUser.username}!`, 'success');
        return true;
    },

    // Validate email format
    validateEmail: function(email) {
        const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
        return emailRegex.test(email);
    },

    // Logout function
    logout: function() {
        try {
            localStorage.removeItem('omegaCurrentUser');
            Utils.showNotification('You have been logged out', 'info');
        } catch (error) {
            console.error('Error during logout:', error);
        }
    },

    // Update user stats
    updateUserStats: function(userId, field, value) {
        const users = this.getAllUsers();
        const userIndex = users.findIndex(u => u.id === userId);
        
        if (userIndex !== -1) {
            users[userIndex][field] = value;
            this.saveAllUsers(users);
            
            // Update current user if it's the same user
            const currentUser = this.getCurrentUser();
            if (currentUser && currentUser.id === userId) {
                currentUser[field] = value;
                this.setCurrentUser(currentUser);
            }
        }
    },

    // Get user by ID
    getUserById: function(userId) {
        const users = this.getAllUsers();
        return users.find(u => u.id === userId);
    },

    // Initialize default user if not exists
    initializeDefaultUser: function() {
        const users = this.getAllUsers();
        const userExists = users.find(u => u.username === this.DEFAULT_USERNAME);
        
        if (!userExists) {
            const defaultUser = {
                id: Utils.generateId(),
                username: this.DEFAULT_USERNAME,
                email: 'amiel103@example.com',
                password: this.DEFAULT_PASSWORD,
                joinDate: new Date().toISOString(),
                posts: 5,
                atoms: 12,
                brainrotDetected: 2,
                level: 3,
                experience: 450
            };
            
            users.push(defaultUser);
            this.saveAllUsers(users);
        }
    },

    // Add experience to user
    addExperience: function(userId, exp) {
        const users = this.getAllUsers();
        const userIndex = users.findIndex(u => u.id === userId);
        
        if (userIndex !== -1) {
            users[userIndex].experience += exp;
            
            // Check level up (100 exp per level)
            const newLevel = Math.floor(users[userIndex].experience / 100) + 1;
            if (newLevel > users[userIndex].level) {
                users[userIndex].level = newLevel;
                Utils.showNotification(`Level up! You are now level ${newLevel}`, 'success');
            }
            
            this.saveAllUsers(users);
            
            // Update current user
            const currentUser = this.getCurrentUser();
            if (currentUser && currentUser.id === userId) {
                currentUser.experience = users[userIndex].experience;
                currentUser.level = users[userIndex].level;
                this.setCurrentUser(currentUser);
            }
        }
    },

    // Change user password
    changePassword: function(userId, currentPassword, newPassword) {
        const users = this.getAllUsers();
        const userIndex = users.findIndex(u => u.id === userId);
        
        if (userIndex !== -1 && users[userIndex].password === currentPassword) {
            users[userIndex].password = newPassword;
            this.saveAllUsers(users);
            
            // Update current user
            const currentUser = this.getCurrentUser();
            if (currentUser && currentUser.id === userId) {
                currentUser.password = newPassword;
                this.setCurrentUser(currentUser);
            }
            
            return true;
        }
        return false;
    }
};