// Utility functions for Omega Sentinel
const Utils = {
    // Generate unique ID
    generateId: function() {
        return Date.now().toString(36) + Math.random().toString(36).substr(2);
    },

    // Format date
    formatDate: function(dateString) {
        try {
            const date = new Date(dateString);
            const now = new Date();
            const diffInSeconds = Math.floor((now - date) / 1000);
            
            if (diffInSeconds < 60) return 'Just now';
            if (diffInSeconds < 3600) return `${Math.floor(diffInSeconds / 60)}m ago`;
            if (diffInSeconds < 86400) return `${Math.floor(diffInSeconds / 3600)}h ago`;
            if (diffInSeconds < 604800) return `${Math.floor(diffInSeconds / 86400)}d ago`;
            
            const options = { year: 'numeric', month: 'short', day: 'numeric' };
            return date.toLocaleDateString(undefined, options);
        } catch (error) {
            return 'Unknown date';
        }
    },

    // Detect brainrot content
    detectBrainrot: function(text) {
        const brainrotIndicators = [
            'sigma', 'skibidi', 'rizz', 'gyatt', 'fanum tax', 'ohio', 'skibidi toilet',
            'only in ohio', 'what the sigma', 'grimace shake', 'mewing', 'looksmaxxing',
            'skibidi rizz', 'gyatt ohio', 'fanum', 'tax', 'grimace', 'shake',
            'skibidi toilet rizz', 'ohio gyatt', 'sigma male', 'alpha male'
        ];
        
        const lowerText = text.toLowerCase();
        return brainrotIndicators.some(indicator => lowerText.includes(indicator));
    },

    // Show notification
    showNotification: function(message, type = 'info', duration = 3000) {
        // Create notification container if it doesn't exist
        let container = document.getElementById('notification-container');
        if (!container) {
            container = document.createElement('div');
            container.id = 'notification-container';
            container.style.cssText = `
                position: fixed;
                top: 20px;
                right: 20px;
                z-index: 10000;
                max-width: 400px;
            `;
            document.body.appendChild(container);
        }

        const notification = document.createElement('div');
        notification.className = `notification ${type}`;
        
        // Add icon based on type
        let icon = 'ℹ️';
        if (type === 'success') icon = '✅';
        if (type === 'error') icon = '❌';
        if (type === 'warning') icon = '⚠️';
        
        notification.innerHTML = `
            <span style="font-size: 1.2em;">${icon}</span>
            <span>${message}</span>
        `;
        
        container.appendChild(notification);
        
        // Trigger reflow to ensure transition works
        notification.offsetWidth;
        
        notification.classList.add('show');
        
        setTimeout(() => {
            notification.classList.remove('show');
            setTimeout(() => {
                if (container.contains(notification)) {
                    container.removeChild(notification);
                }
            }, 400);
        }, duration);
    },

    // Debounce function for performance
    debounce: function(func, wait) {
        let timeout;
        return function executedFunction(...args) {
            const later = () => {
                clearTimeout(timeout);
                func(...args);
            };
            clearTimeout(timeout);
            timeout = setTimeout(later, wait);
        };
    },

    // Validate form inputs
    validateForm: function(formData) {
        const errors = [];
        
        if (formData.username && formData.username.length < 3) {
            errors.push('Username must be at least 3 characters long');
        }
        
        if (formData.email && !this.validateEmail(formData.email)) {
            errors.push('Please enter a valid email address');
        }
        
        if (formData.password && formData.password.length < 6) {
            errors.push('Password must be at least 6 characters long');
        }
        
        return errors;
    },

    // Validate email format
    validateEmail: function(email) {
        const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
        return emailRegex.test(email);
    },

    // Sanitize HTML to prevent XSS
    sanitizeHTML: function(str) {
        const temp = document.createElement('div');
        temp.textContent = str;
        return temp.innerHTML;
    },

    // Copy text to clipboard
    copyToClipboard: function(text) {
        return new Promise((resolve, reject) => {
            if (navigator.clipboard && window.isSecureContext) {
                navigator.clipboard.writeText(text).then(resolve).catch(reject);
            } else {
                const textArea = document.createElement('textarea');
                textArea.value = text;
                textArea.style.position = 'fixed';
                textArea.style.left = '-999999px';
                textArea.style.top = '-999999px';
                document.body.appendChild(textArea);
                textArea.focus();
                textArea.select();
                try {
                    document.execCommand('copy');
                    resolve();
                } catch (err) {
                    reject(err);
                }
                document.body.removeChild(textArea);
            }
        });
    },

    // Format number with commas
    formatNumber: function(num) {
        return num.toString().replace(/\B(?=(\d{3})+(?!\d))/g, ',');
    },

    // Get random color for avatars
    getRandomColor: function() {
        const colors = [
            '#0f3460', '#1a4a7a', '#16213e', '#1a1a2e',
            '#e94560', '#f39c12', '#2ecc71', '#9b59b6'
        ];
        return colors[Math.floor(Math.random() * colors.length)];
    },

    // Calculate reading time
    calculateReadingTime: function(text) {
        const wordsPerMinute = 200;
        const words = text.trim().split(/\s+/).length;
        const time = Math.ceil(words / wordsPerMinute);
        return time;
    },

    // Truncate text
    truncateText: function(text, maxLength) {
        if (text.length <= maxLength) return text;
        return text.substr(0, maxLength) + '...';
    },

    // Check if element is in viewport
    isInViewport: function(element) {
        const rect = element.getBoundingClientRect();
        return (
            rect.top >= 0 &&
            rect.left >= 0 &&
            rect.bottom <= (window.innerHeight || document.documentElement.clientHeight) &&
            rect.right <= (window.innerWidth || document.documentElement.clientWidth)
        );
    },

    // Initialize default data
    initializeDefaultUser: function() {
        Auth.initializeDefaultUser();
        
        // Initialize some sample posts if none exist
        const posts = JSON.parse(localStorage.getItem('omegaPosts')) || [];
        if (posts.length === 0) {
            const samplePosts = [
                {
                    id: this.generateId(),
                    author: 'amiel103',
                    authorId: 'default-user-id',
                    content: 'Just finished reading an amazing book about cognitive science. The human mind is fascinating!',
                    timestamp: new Date(Date.now() - 2 * 60 * 60 * 1000).toISOString(), // 2 hours ago
                    likes: 8,
                    likedBy: [],
                    comments: [
                        {
                            id: this.generateId(),
                            author: 'ScienceLover',
                            authorId: 'user2',
                            content: 'Which book was it? I\'d love to read it!',
                            timestamp: new Date(Date.now() - 1 * 60 * 60 * 1000).toISOString()
                        }
                    ],
                    isBrainrot: false,
                    atomized: false,
                    reports: 0
                },
                {
                    id: this.generateId(),
                    author: 'TechEnthusiast',
                    authorId: 'user3',
                    content: 'Working on a new project that uses machine learning to detect patterns in social media content. Exciting times!',
                    timestamp: new Date(Date.now() - 4 * 60 * 60 * 1000).toISOString(), // 4 hours ago
                    likes: 15,
                    likedBy: [],
                    comments: [],
                    isBrainrot: false,
                    atomized: false,
                    reports: 0
                },
                {
                    id: this.generateId(),
                    author: 'BrainrotUser',
                    authorId: 'user4',
                    content: 'Just me and my skibidi rizz going sigma mode in Ohio 💀',
                    timestamp: new Date(Date.now() - 6 * 60 * 60 * 1000).toISOString(), // 6 hours ago
                    likes: 0,
                    likedBy: [],
                    comments: [],
                    isBrainrot: true,
                    atomized: true,
                    reports: 3
                }
            ];
            
            localStorage.setItem('omegaPosts', JSON.stringify(samplePosts));
        }
    },

    // Export data (for backup)
    exportData: function() {
        const data = {
            users: JSON.parse(localStorage.getItem('omegaUsers') || '[]'),
            posts: JSON.parse(localStorage.getItem('omegaPosts') || '[]'),
            exportDate: new Date().toISOString()
        };
        
        const dataStr = JSON.stringify(data, null, 2);
        const dataBlob = new Blob([dataStr], { type: 'application/json' });
        
        const url = URL.createObjectURL(dataBlob);
        const link = document.createElement('a');
        link.href = url;
        link.download = `omega-sentinel-backup-${new Date().toISOString().split('T')[0]}.json`;
        document.body.appendChild(link);
        link.click();
        document.body.removeChild(link);
        URL.revokeObjectURL(url);
    },

    // Import data
    importData: function(file) {
        return new Promise((resolve, reject) => {
            const reader = new FileReader();
            reader.onload = function(e) {
                try {
                    const data = JSON.parse(e.target.result);
                    
                    if (data.users) localStorage.setItem('omegaUsers', JSON.stringify(data.users));
                    if (data.posts) localStorage.setItem('omegaPosts', JSON.stringify(data.posts));
                    
                    resolve('Data imported successfully');
                } catch (error) {
                    reject('Invalid backup file');
                }
            };
            reader.onerror = () => reject('Error reading file');
            reader.readAsText(file);
        });
    }
};

// Initialize when script loads
Utils.initializeDefaultUser();