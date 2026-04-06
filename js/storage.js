// ============================================
// STORAGE.JS - LocalStorage Functions
// DreamWithLore E-Commerce
// ============================================

const Storage = {
    getProducts() {
        const products = localStorage.getItem('dreamWithLoreProducts');
        return products ? JSON.parse(products) : [];
    },

    saveProducts(products) {
        localStorage.setItem('dreamWithLoreProducts', JSON.stringify(products));
    },

    getCart() {
        const cart = localStorage.getItem('dreamWithLoreCart');
        return cart ? JSON.parse(cart) : [];
    },

    saveCart(cart) {
        localStorage.setItem('dreamWithLoreCart', JSON.stringify(cart));
    },

    getUsers() {
        const users = localStorage.getItem('dreamWithLoreUsers');
        return users ? JSON.parse(users) : [];
    },

    saveUsers(users) {
        localStorage.setItem('dreamWithLoreUsers', JSON.stringify(users));
    },

    getCurrentUser() {
        const user = localStorage.getItem('dreamWithLoreCurrentUser');
        return user ? JSON.parse(user) : null;
    },

    setCurrentUser(user) {
        if (user) {
            localStorage.setItem('dreamWithLoreCurrentUser', JSON.stringify(user));
        } else {
            localStorage.removeItem('dreamWithLoreCurrentUser');
        }
    },

    getOrders() {
        const orders = localStorage.getItem('dreamWithLoreOrders');
        return orders ? JSON.parse(orders) : [];
    },

    saveOrders(orders) {
        localStorage.setItem('dreamWithLoreOrders', JSON.stringify(orders));
    },

    clearAll() {
        localStorage.removeItem('dreamWithLoreProducts');
        localStorage.removeItem('dreamWithLoreCart');
        localStorage.removeItem('dreamWithLoreUsers');
        localStorage.removeItem('dreamWithLoreCurrentUser');
        localStorage.removeItem('dreamWithLoreOrders');
    }
};
