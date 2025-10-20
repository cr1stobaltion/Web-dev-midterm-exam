// Posts module for Omega Sentinel
const Posts = {
    // Get all posts
    getAllPosts: function() {
        try {
            return JSON.parse(localStorage.getItem('omegaPosts')) || [];
        } catch (error) {
            console.error('Error getting posts:', error);
            return [];
        }
    },

    // Save posts to localStorage
    savePosts: function(posts) {
        try {
            localStorage.setItem('omegaPosts', JSON.stringify(posts));
        } catch (error) {
            console.error('Error saving posts:', error);
        }
    },

    // Create a new post
    createPost: function(content) {
        const currentUser = Auth.getCurrentUser();
        if (!currentUser) {
            Utils.showNotification('Please log in to create posts', 'error');
            return false;
        }

        const isBrainrot = Utils.detectBrainrot(content);
        const posts = this.getAllPosts();
        
        const newPost = {
            id: Utils.generateId(),
            author: currentUser.username,
            authorId: currentUser.id,
            content,
            timestamp: new Date().toISOString(),
            likes: 0,
            likedBy: [],
            comments: [],
            isBrainrot,
            atomized: isBrainrot,
            reports: 0
        };
        
        posts.unshift(newPost);
        this.savePosts(posts);
        
        // Update user stats
        const users = Auth.getAllUsers();
        const userIndex = users.findIndex(u => u.id === currentUser.id);
        
        if (userIndex !== -1) {
            users[userIndex].posts += 1;
            
            if (isBrainrot) {
                users[userIndex].brainrotDetected += 1;
                // Less experience for brainrot posts
                Auth.addExperience(currentUser.id, 5);
            } else {
                users[userIndex].atoms += 1;
                // More experience for quality posts
                Auth.addExperience(currentUser.id, 15);
            }
            
            Auth.saveAllUsers(users);
            
            // Update current user
            const updatedUser = users[userIndex];
            Auth.setCurrentUser(updatedUser);
        }
        
        return true;
    },

    // Get user posts
    getUserPosts: function(userId) {
        const posts = this.getAllPosts();
        return posts.filter(post => post.authorId === userId);
    },

    // Like a post
    likePost: function(postId) {
        const currentUser = Auth.getCurrentUser();
        if (!currentUser) return false;

        const posts = this.getAllPosts();
        const postIndex = posts.findIndex(p => p.id === postId);
        
        if (postIndex !== -1) {
            const post = posts[postIndex];
            const userLikedIndex = post.likedBy.indexOf(currentUser.id);
            
            if (userLikedIndex === -1) {
                // Like the post
                post.likes += 1;
                post.likedBy.push(currentUser.id);
                
                // Add experience for liking
                Auth.addExperience(currentUser.id, 2);
            } else {
                // Unlike the post
                post.likes -= 1;
                post.likedBy.splice(userLikedIndex, 1);
            }
            
            this.savePosts(posts);
            return true;
        }
        return false;
    },

    // Add comment to post
    addComment: function(postId, comment) {
        const currentUser = Auth.getCurrentUser();
        if (!currentUser) return false;

        const posts = this.getAllPosts();
        const postIndex = posts.findIndex(p => p.id === postId);
        
        if (postIndex !== -1 && comment.trim()) {
            const newComment = {
                id: Utils.generateId(),
                author: currentUser.username,
                authorId: currentUser.id,
                content: comment.trim(),
                timestamp: new Date().toISOString()
            };
            
            posts[postIndex].comments.push(newComment);
            this.savePosts(posts);
            
            // Add experience for commenting
            Auth.addExperience(currentUser.id, 5);
            
            return true;
        }
        return false;
    },

    // Report a post
    reportPost: function(postId) {
        const posts = this.getAllPosts();
        const postIndex = posts.findIndex(p => p.id === postId);
        
        if (postIndex !== -1) {
            posts[postIndex].reports += 1;
            this.savePosts(posts);
            
            Utils.showNotification('Post reported successfully', 'info');
            return true;
        }
        return false;
    },

    // Delete a post (author only)
    deletePost: function(postId) {
        const currentUser = Auth.getCurrentUser();
        if (!currentUser) return false;

        const posts = this.getAllPosts();
        const postIndex = posts.findIndex(p => p.id === postId);
        
        if (postIndex !== -1 && posts[postIndex].authorId === currentUser.id) {
            posts.splice(postIndex, 1);
            this.savePosts(posts);
            
            Utils.showNotification('Post deleted successfully', 'success');
            return true;
        }
        return false;
    },

    // Initialize feed
    initFeed: function() {
        const postsContainer = document.getElementById('posts-container');
        const newPostBtn = document.getElementById('new-post-btn');
        const postForm = document.getElementById('post-form');
        const postContent = document.getElementById('post-content');
        const submitPostBtn = document.getElementById('submit-post');
        const brainrotWarning = document.getElementById('brainrot-warning');

        if (!postsContainer) return;

        // Load posts
        this.renderFeed();

        // Setup new post button
        if (newPostBtn && postForm) {
            newPostBtn.addEventListener('click', function() {
                postForm.classList.remove('hidden');
                newPostBtn.classList.add('hidden');
                postContent.focus();
            });
        }

        // Setup post content input
        if (postContent && brainrotWarning) {
            postContent.addEventListener('input', function() {
                const hasBrainrot = Utils.detectBrainrot(postContent.value);
                brainrotWarning.classList.toggle('hidden', !hasBrainrot);
                
                // Change button color based on brainrot detection
                if (submitPostBtn) {
                    if (hasBrainrot) {
                        submitPostBtn.classList.remove('btn-primary');
                        submitPostBtn.classList.add('btn-danger');
                        submitPostBtn.textContent = 'Atomize Post';
                    } else {
                        submitPostBtn.classList.remove('btn-danger');
                        submitPostBtn.classList.add('btn-primary');
                        submitPostBtn.textContent = 'Post';
                    }
                }
            });
        }

        // Setup submit post button
        if (submitPostBtn && postContent) {
            submitPostBtn.addEventListener('click', () => {
                if (postContent.value.trim()) {
                    if (this.createPost(postContent.value.trim())) {
                        const hasBrainrot = Utils.detectBrainrot(postContent.value);
                        
                        postContent.value = '';
                        if (postForm) postForm.classList.add('hidden');
                        if (newPostBtn) newPostBtn.classList.remove('hidden');
                        this.renderFeed();
                        
                        if (hasBrainrot) {
                            Utils.showNotification('⚠️ BRAINROT DETECTED! Your post has been atomized.', 'error', 4000);
                        } else {
                            Utils.showNotification('Post published successfully! +15 XP', 'success');
                        }
                    }
                } else {
                    Utils.showNotification('Please enter some content for your post', 'error');
                }
            });
        }
    },

    // Render feed posts
    renderFeed: function() {
        const postsContainer = document.getElementById('posts-container');
        if (!postsContainer) return;

        const posts = this.getAllPosts();
        const currentUser = Auth.getCurrentUser();
        
        if (posts.length === 0) {
            postsContainer.innerHTML = `
                <div class="card">
                    <div style="text-align: center; padding: 40px;">
                        <h3>No posts yet</h3>
                        <p>Be the first to share something meaningful!</p>
                        <button class="btn btn-primary" onclick="document.getElementById('new-post-btn').click()">
                            Create First Post
                        </button>
                    </div>
                </div>
            `;
            return;
        }
        
        postsContainer.innerHTML = '';
        
        posts.forEach((post, index) => {
            const postElement = document.createElement('div');
            postElement.className = `card post ${post.isBrainrot ? 'brainrot-detected' : ''}`;
            
            const userLiked = currentUser && post.likedBy.includes(currentUser.id);
            const isAuthor = currentUser && post.authorId === currentUser.id;
            
            postElement.innerHTML = `
                <div class="post-header">
                    <div class="avatar">${post.author.charAt(0).toUpperCase()}</div>
                    <div style="flex: 1;">
                        <div class="post-author">${post.author}</div>
                        <div class="post-time">${Utils.formatDate(post.timestamp)}</div>
                    </div>
                    ${isAuthor ? `
                        <button class="btn btn-outline" onclick="Posts.deletePost('${post.id}')" style="padding: 6px 12px; font-size: 0.9rem;">
                            Delete
                        </button>
                    ` : ''}
                </div>
                <div class="post-content">
                    ${post.isBrainrot ? '🚫 [CONTENT ATOMIZED DUE TO BRAINROT DETECTION]' : post.content}
                </div>
                ${post.isBrainrot ? '<div class="brainrot-warning">⚠️ Brainrot detected - content atomized</div>' : ''}
                <div class="post-actions">
                    <div class="post-action ${userLiked ? 'liked' : ''}" onclick="Posts.likePost('${post.id}')">
                        <span>${userLiked ? '❤️' : '🤍'}</span>
                        <span>${post.likes}</span>
                    </div>
                    <div class="post-action">
                        <span>💬</span>
                        <span>${post.comments.length}</span>
                    </div>
                    ${post.isBrainrot ? '<div class="post-action"><span>☢️</span><span>Atomized</span></div>' : ''}
                    ${!isAuthor ? `
                        <div class="post-action" onclick="Posts.reportPost('${post.id}')">
                            <span>🚩</span>
                            <span>Report</span>
                        </div>
                    ` : ''}
                </div>
                ${post.comments.length > 0 ? `
                    <div class="comments-section">
                        <div class="comments-header">Comments (${post.comments.length})</div>
                        ${post.comments.slice(0, 3).map(comment => `
                            <div class="comment">
                                <strong>${comment.author}:</strong> ${comment.content}
                                <small>${Utils.formatDate(comment.timestamp)}</small>
                            </div>
                        `).join('')}
                        ${post.comments.length > 3 ? `
                            <div class="view-more-comments">+${post.comments.length - 3} more comments</div>
                        ` : ''}
                    </div>
                ` : ''}
            `;
            
            postsContainer.appendChild(postElement);
        });
    },

    // Load profile data
    loadProfileData: function() {
        const currentUser = Auth.getCurrentUser();
        if (!currentUser) return;

        // Update profile elements
        const profileAvatar = document.getElementById('profileAvatar');
        const profileUsername = document.getElementById('profileUsername');
        const profileEmail = document.getElementById('profileEmail');
        const postsCount = document.getElementById('postsCount');
        const atomsCount = document.getElementById('atomsCount');
        const brainrotCount = document.getElementById('brainrotCount');
        const userPostsContainer = document.getElementById('user-posts');

        if (profileAvatar) profileAvatar.textContent = currentUser.username.charAt(0).toUpperCase();
        if (profileUsername) profileUsername.textContent = currentUser.username;
        if (profileEmail) profileEmail.textContent = currentUser.email;
        if (postsCount) postsCount.textContent = currentUser.posts;
        if (atomsCount) atomsCount.textContent = currentUser.atoms;
        if (brainrotCount) brainrotCount.textContent = currentUser.brainrotDetected;

        // Add level and experience if elements exist
        const levelElement = document.getElementById('profileLevel');
        const expElement = document.getElementById('profileExp');
        if (levelElement) levelElement.textContent = currentUser.level || 1;
        if (expElement) expElement.textContent = currentUser.experience || 0;

        // Load user posts
        if (userPostsContainer) {
            const userPosts = this.getUserPosts(currentUser.id);
            
            if (userPosts.length === 0) {
                userPostsContainer.innerHTML = `
                    <div class="card">
                        <div style="text-align: center; padding: 40px;">
                            <h3>No posts yet</h3>
                            <p>Start sharing your thoughts with the community!</p>
                            <a href="feed.html" class="btn btn-primary">Create Your First Post</a>
                        </div>
                    </div>
                `;
                return;
            }
            
            userPostsContainer.innerHTML = '';
            
            userPosts.forEach((post, index) => {
                const postElement = document.createElement('div');
                postElement.className = `card post ${post.isBrainrot ? 'brainrot-detected' : ''}`;
                
                postElement.innerHTML = `
                    <div class="post-header">
                        <div>
                            <div class="post-time">${Utils.formatDate(post.timestamp)}</div>
                            ${post.isBrainrot ? '<span class="brainrot-warning">⚠️ Atomized</span>' : ''}
                        </div>
                        <button class="btn btn-outline" onclick="Posts.deletePost('${post.id}')" style="padding: 6px 12px; font-size: 0.9rem;">
                            Delete
                        </button>
                    </div>
                    <div class="post-content">
                        ${post.isBrainrot ? '🚫 [CONTENT ATOMIZED DUE TO BRAINROT DETECTION]' : post.content}
                    </div>
                    <div class="post-actions">
                        <div class="post-action">
                            <span>❤️</span>
                            <span>${post.likes}</span>
                        </div>
                        <div class="post-action">
                            <span>💬</span>
                            <span>${post.comments.length}</span>
                        </div>
                    </div>
                `;
                
                userPostsContainer.appendChild(postElement);
            });
        }
    },

    // Get popular posts (most liked)
    getPopularPosts: function() {
        const posts = this.getAllPosts();
        return posts
            .filter(post => !post.isBrainrot)
            .sort((a, b) => b.likes - a.likes)
            .slice(0, 5);
    },

    // Get recent posts
    getRecentPosts: function() {
        const posts = this.getAllPosts();
        return posts
            .filter(post => !post.isBrainrot)
            .slice(0, 10);
    }
};