document.addEventListener('DOMContentLoaded', function() {
    
    checkAuthStatus();
    
    function checkAuthStatus() {
        const user = getStoredUser();
        if (user) {
            showUserInfo(user);
            updateNavForLoggedInUser();
        } else {
            hideUserInfo();
            updateNavForLoggedOutUser();
        }
    }
    
    function getStoredUser() {
        try {
            const userData = localStorage.getItem('zentella_user');
            return userData ? JSON.parse(userData) : null;
        } catch (error) {
            console.error('Error reading user data:', error);
            return null;
        }
    }
    
    function storeUser(userData) {
        try {
            localStorage.setItem('zentella_user', JSON.stringify(userData));
            localStorage.setItem('zentella_login_time', new Date().toISOString());
        } catch (error) {
            console.error('Error storing user data:', error);
        }
    }
    
    function removeUser() {
        localStorage.removeItem('zentella_user');
        localStorage.removeItem('zentella_login_time');
    }
    
    function showUserInfo(user) {
        const userInfo = document.getElementById('user-info');
        const userName = document.getElementById('user-name');
        
        if (userInfo && userName) {
            userName.textContent = `Welcome, ${user.name}!`;
            userInfo.classList.remove('hidden');
        }
    }
    
    function hideUserInfo() {
        const userInfo = document.getElementById('user-info');
        if (userInfo) {
            userInfo.classList.add('hidden');
        }
    }
    
    function updateNavForLoggedInUser() {
        const authButtons = document.querySelector('.auth-buttons');
        if (authButtons) {
            authButtons.style.display = 'none';
        }
    }
    
    function updateNavForLoggedOutUser() {
        const authButtons = document.querySelector('.auth-buttons');
        if (authButtons) {
            authButtons.style.display = 'flex';
        }
    }
    
    const logoutBtn = document.getElementById('logout-btn');
    if (logoutBtn) {
        logoutBtn.addEventListener('click', function() {
            logout();
        });
    }
    
    function logout() {
        removeUser();
        hideUserInfo();
        updateNavForLoggedOutUser();
        
        if (window.ZentellaUtils) {
            window.ZentellaUtils.showNotification('Logged out successfully!', 'success');
        }
        
        if (window.location.pathname !== '/') {
            setTimeout(() => {
                window.location.href = '/';
            }, 1000);
        }
    }
    
    function handleLogin(email, password) {
        const loginData = { email, password };
        
        return fetch('/api/login', {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json',
            },
            body: JSON.stringify(loginData)
        })
        .then(response => response.json())
        .then(data => {
            if (data.success) {
                storeUser(data.user);
                return { success: true, user: data.user, message: data.message };
            } else {
                return { success: false, message: data.message };
            }
        })
        .catch(error => {
            console.error('Login error:', error);
            return { success: false, message: 'Network error. Please try again.' };
        });
    }
    
    function handleSignup(name, email, password) {
        const signupData = { name, email, password };
        
        return fetch('/api/signup', {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json',
            },
            body: JSON.stringify(signupData)
        })
        .then(response => response.json())
        .then(data => {
            if (data.success) {
                storeUser(data.user);
                return { success: true, user: data.user, message: data.message };
            } else {
                return { success: false, message: data.message };
            }
        })
        .catch(error => {
            console.error('Signup error:', error);
            return { success: false, message: 'Network error. Please try again.' };
        });
    }
    
    function validateEmail(email) {
        const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
        return emailRegex.test(email);
    }
    
    function validatePassword(password) {
        return password.length >= 6;
    }
    
    function validateName(name) {
        return name.length >= 2;
    }
    
    function showError(elementId, message) {
        const element = document.getElementById(elementId);
        if (element) {
            element.textContent = message;
            element.style.color = '#ef4444';
            element.style.fontSize = '0.875rem';
            element.style.marginTop = '0.5rem';
        }
    }
    
    function clearError(elementId) {
        const element = document.getElementById(elementId);
        if (element) {
            element.textContent = '';
        }
    }
    
    const loginForm = document.getElementById('login-form');
    if (loginForm) {
        loginForm.addEventListener('submit', async function(e) {
            e.preventDefault();
            
            const email = document.getElementById('email').value;
            const password = document.getElementById('password').value;
            const submitBtn = document.getElementById('login-submit');
            const originalText = submitBtn.textContent;
            
            clearError('login-error');
            
            if (!validateEmail(email)) {
                showError('login-error', 'Please enter a valid email address');
                return;
            }
            
            if (!validatePassword(password)) {
                showError('login-error', 'Password must be at least 6 characters');
                return;
            }
            
            submitBtn.textContent = 'Logging in...';
            submitBtn.disabled = true;
            
            try {
                const result = await handleLogin(email, password);
                
                if (result.success) {
                    if (window.ZentellaUtils) {
                        window.ZentellaUtils.showNotification('Login successful!', 'success');
                    }
                    
                    setTimeout(() => {
                        window.location.href = '/';
                    }, 1000);
                } else {
                    showError('login-error', result.message);
                }
            } catch (error) {
                showError('login-error', 'An error occurred. Please try again.');
            } finally {
                submitBtn.textContent = originalText;
                submitBtn.disabled = false;
            }
        });
    }
    
    const signupForm = document.getElementById('signup-form');
    if (signupForm) {
        signupForm.addEventListener('submit', async function(e) {
            e.preventDefault();
            
            const name = document.getElementById('name').value;
            const email = document.getElementById('email').value;
            const password = document.getElementById('password').value;
            const confirmPassword = document.getElementById('confirm-password').value;
            const submitBtn = document.getElementById('signup-submit');
            const originalText = submitBtn.textContent;
            
            clearError('signup-error');
            
            if (!validateName(name)) {
                showError('signup-error', 'Name must be at least 2 characters');
                return;
            }
            
            if (!validateEmail(email)) {
                showError('signup-error', 'Please enter a valid email address');
                return;
            }
            
            if (!validatePassword(password)) {
                showError('signup-error', 'Password must be at least 6 characters');
                return;
            }
            
            if (password !== confirmPassword) {
                showError('signup-error', 'Passwords do not match');
                return;
            }
            
            submitBtn.textContent = 'Creating Account...';
            submitBtn.disabled = true;
            
            try {
                const result = await handleSignup(name, email, password);
                
                if (result.success) {
                    if (window.ZentellaUtils) {
                        window.ZentellaUtils.showNotification('Account created successfully!', 'success');
                    }
                    
                    setTimeout(() => {
                        window.location.href = '/';
                    }, 1000);
                } else {
                    showError('signup-error', result.message);
                }
            } catch (error) {
                showError('signup-error', 'An error occurred. Please try again.');
            } finally {
                submitBtn.textContent = originalText;
                submitBtn.disabled = false;
            }
        });
    }
    
    let inactivityTimer;
    const INACTIVITY_TIME = 30 * 60 * 1000; 
    
    function resetInactivityTimer() {
        clearTimeout(inactivityTimer);
        const user = getStoredUser();
        if (user) {
            inactivityTimer = setTimeout(() => {
                logout();
                if (window.ZentellaUtils) {
                    window.ZentellaUtils.showNotification('Logged out due to inactivity', 'info');
                }
            }, INACTIVITY_TIME);
        }
    }
    
    ['mousedown', 'mousemove', 'keypress', 'scroll', 'touchstart'].forEach(event => {
        document.addEventListener(event, resetInactivityTimer, true);
    });
    
    resetInactivityTimer();
    
    function getLoginDuration() {
        const loginTime = localStorage.getItem('zentella_login_time');
        if (loginTime) {
            const now = new Date();
            const login = new Date(loginTime);
            return Math.floor((now - login) / 1000 / 60); 
        }
        return 0;
    }
    
    function checkSessionExpiry() {
        const loginDuration = getLoginDuration();
        if (loginDuration > 1440) { 
            logout();
            if (window.ZentellaUtils) {
                window.ZentellaUtils.showNotification('Session expired. Please login again.', 'info');
            }
        }
    }
    
    setInterval(checkSessionExpiry, 5 * 60 * 1000);
    
    checkSessionExpiry();
    
    window.ZentellaAuth = {
        login: handleLogin,
        signup: handleSignup,
        logout: logout,
        getUser: getStoredUser,
        isLoggedIn: () => !!getStoredUser(),
        getLoginDuration: getLoginDuration
    };
    

});