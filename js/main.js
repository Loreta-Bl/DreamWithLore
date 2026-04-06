// ============================================
// MAIN.JS - App Initialization
// DreamWithLore E-Commerce
// ============================================

function initSmoothScroll() {
    document.querySelectorAll('a[href^="#"]').forEach(anchor => {
        anchor.addEventListener('click', function(e) {
            const href = this.getAttribute('href');
            if (href === '#') return;
            
            e.preventDefault();
            const target = document.querySelector(href);
            if (target) {
                target.scrollIntoView({
                    behavior: 'smooth',
                    block: 'start'
                });
            }
        });
    });
}

function initNavbarScroll() {
    const navbar = document.querySelector('.navbar');
    
    window.addEventListener('scroll', () => {
        if (window.scrollY > 50) {
            navbar.classList.add('scrolled');
        } else {
            navbar.classList.remove('scrolled');
        }
    });
}

document.addEventListener('DOMContentLoaded', async () => {
    console.log('🚀 Initializing DreamWithLore...');

    await ProductManager.init();
    
    CartManager.init();
    AuthManager.init();
    CheckoutManager.init();
    
    initEmailJS();
    
    initSmoothScroll();
    initNavbarScroll();
    
    console.log('✅ DreamWithLore App initialized!');
    console.log('📦 Products:', ProductManager.products.length);
    console.log('🛒 Cart:', Storage.getCart().length, 'items');
    console.log('👤 User:', Storage.getCurrentUser()?.name || 'Guest');
});

// ============================================
// ADMIN FUNCTIONS (Console)
// ============================================
window.DreamAdmin = {
    addProduct: async (product) => await ProductManager.addProduct(product),
    updateProduct: async (id, updates) => await ProductManager.updateProduct(id, updates),
    deleteProduct: async (id) => await ProductManager.deleteProduct(id),
    getAllProducts: () => ProductManager.products,
    
    getAllUsers: async () => await API.getUsers(),
    getCurrentUser: () => Storage.getCurrentUser(),
    
    getAllOrders: async () => await API.getOrders(),
    
    clearCart: () => CartManager.clearCart(),
    clearLocalStorage: () => {
        Storage.clearAll();
        console.log('LocalStorage cleared!');
    },
    
    testOrder: () => {
        console.log('Creating test order...');
        CheckoutManager.openCheckout();
    }
};

console.log('💡 Use DreamAdmin in console to manage data');
