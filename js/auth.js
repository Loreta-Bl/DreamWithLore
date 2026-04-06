// ============================================
// AUTH.JS - Authentication (Login/Register)
// DreamWithLore E-Commerce
// ============================================

const AuthManager = {
    registerForm: null,
    loginForm: null,
    loggedInView: null,
    
    init() {
        this.registerForm = document.getElementById('registerForm');
        this.loginForm = document.getElementById('signInForm');
        this.loggedInView = document.getElementById('loggedInView');
        
        this.setupEventListeners();
        this.checkLoginStatus();
    },

    setupEventListeners() {
        const showRegister = document.getElementById('showRegister');
        const showSignIn = document.getElementById('showSignIn');

        if (showRegister) {
            showRegister.addEventListener('click', (e) => {
                e.preventDefault();
                this.showForm('register');
            });
        }

        if (showSignIn) {
            showSignIn.addEventListener('click', (e) => {
                e.preventDefault();
                this.showForm('login');
            });
        }

        if (this.loginForm) {
            this.loginForm.addEventListener('submit', (e) => {
                e.preventDefault();
                this.onLogin();
            });
        }

        if (this.registerForm) {
            this.registerForm.addEventListener('submit', (e) => {
                e.preventDefault();
                this.onRegister();
            });
        }

        const logoutBtn = document.getElementById('logoutBtn');
        if (logoutBtn) {
            logoutBtn.addEventListener('click', () => this.onLogout());
        }

        const authModal = document.getElementById('authModal');
        if (authModal) {
            authModal.addEventListener('hidden.bs.modal', () => {
                this.checkLoginStatus();
            });
        }
    },

    showForm(formType) {
        const authModalTitle = document.getElementById('authModalTitle');
        
        if (formType === 'register') {
            if (this.loginForm) this.loginForm.style.display = 'none';
            if (this.registerForm) this.registerForm.style.display = 'block';
            if (authModalTitle) authModalTitle.textContent = 'Create Account';
        } else {
            if (this.registerForm) this.registerForm.style.display = 'none';
            if (this.loginForm) this.loginForm.style.display = 'block';
            if (authModalTitle) authModalTitle.textContent = 'Sign In';
        }
    },

    async onRegister() {
        const name = document.getElementById('registerName').value.trim();
        const email = document.getElementById('registerEmail').value.trim();
        const password = document.getElementById('registerPassword').value;
        const confirmPassword = document.getElementById('confirmPassword').value;

        if (!name || !email || !password) {
            CartManager.showToast('Please fill in all fields!', 'error');
            return;
        }

        if (password !== confirmPassword) {
            CartManager.showToast('Passwords do not match!', 'error');
            return;
        }

        if (password.length < 8) {
            CartManager.showToast('Password must be at least 8 characters!', 'error');
            return;
        }

        const existingUser = await API.getUserByEmail(email);
        if (existingUser) {
            CartManager.showToast('This email is already registered!', 'error');
            return;
        }

        const newUser = {
            name: name,
            email: email,
            password: password,
            createdAt: new Date().toISOString()
        };

        const savedUser = await API.registerUser(newUser);
        
        if (savedUser) {
            Storage.setCurrentUser(savedUser);

            document.getElementById('registerName').value = '';
            document.getElementById('registerEmail').value = '';
            document.getElementById('registerPassword').value = '';
            document.getElementById('confirmPassword').value = '';

            this.checkLoginStatus();
            CartManager.showToast(`Welcome, ${name}! Account created successfully.`, 'success');

            const modal = bootstrap.Modal.getInstance(document.getElementById('authModal'));
            if (modal) modal.hide();
        } else {
            CartManager.showToast('Registration failed. Please try again.', 'error');
        }
    },

    async onLogin() {
        const email = document.getElementById('signInEmail').value.trim();
        const password = document.getElementById('signInPassword').value;

        if (!email || !password) {
            CartManager.showToast('Please enter email and password!', 'error');
            return;
        }

        const user = await API.getUserByEmail(email);

        if (user && user.password === password) {
            Storage.setCurrentUser(user);
            
            document.getElementById('signInEmail').value = '';
            document.getElementById('signInPassword').value = '';

            this.checkLoginStatus();
            CartManager.showToast(`Welcome back, ${user.name}!`, 'success');

            const modal = bootstrap.Modal.getInstance(document.getElementById('authModal'));
            if (modal) modal.hide();
        } else {
            CartManager.showToast('Invalid email or password!', 'error');
        }
    },

    onLogout() {
        Storage.setCurrentUser(null);
        this.checkLoginStatus();
        CartManager.showToast('Logged out successfully!', 'info');
    },

    async checkLoginStatus() {
        const currentUser = Storage.getCurrentUser();
        const authModalTitle = document.getElementById('authModalTitle');
        const welcomeUser = document.getElementById('welcomeUser');
        const userOrders = document.getElementById('userOrders');

        if (currentUser) {
            if (this.loginForm) this.loginForm.style.display = 'none';
            if (this.registerForm) this.registerForm.style.display = 'none';
            if (this.loggedInView) this.loggedInView.style.display = 'block';
            if (welcomeUser) welcomeUser.textContent = `Welcome, ${currentUser.name}!`;
            if (authModalTitle) authModalTitle.textContent = 'My Account';

            const adminLink = document.getElementById('adminLink');
            if (adminLink) {
                adminLink.style.display = currentUser.email === 'loretabilalli8@gmail.com' ? '' : 'none';
            }

            if (userOrders) {
                const orders = await API.getOrdersByEmail(currentUser.email);
                
                if (orders.length > 0) {
                    userOrders.innerHTML = `
                        <h6 class="mt-4">My Orders</h6>
                        ${orders.slice(-5).reverse().map(order => `
                            <div class="order-history-item">
                                <span>#${order.id}</span>
                                <span>${new Date(order.date).toLocaleDateString('en-US')}</span>
                                <span>$${order.total.toFixed(2)}</span>
                                <span class="badge bg-success">${order.status}</span>
                            </div>
                        `).join('')}
                    `;
                } else {
                    userOrders.innerHTML = '<p class="text-muted mt-3">No orders yet</p>';
                }
            }
        } else {
            if (this.loginForm) this.loginForm.style.display = 'block';
            if (this.registerForm) this.registerForm.style.display = 'none';
            if (this.loggedInView) this.loggedInView.style.display = 'none';
            if (authModalTitle) authModalTitle.textContent = 'Sign In';
            const adminLink = document.getElementById('adminLink');
            if (adminLink) adminLink.style.display = 'none';
        }
    },

    getCurrentUser() {
        return Storage.getCurrentUser();
    },

    isLoggedIn() {
        return Storage.getCurrentUser() !== null;
    }
};
