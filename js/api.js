// Bazë URL për API: i njëjti host (3000=json-server, 8080=Express + proxy /api → json-server)
function getApiBase() {
    if (typeof window === 'undefined') return 'http://localhost:3000';
    const port = window.location.port;
    if (port === '3000') return '';
    if (port === '8080') return '/api';
    return 'http://localhost:3000';
}
const API_URL = getApiBase();

const API = {
    // ============================================
    // PRODUCTS
    // ============================================
    async getProducts() {
        try {
            const response = await fetch(`${API_URL}/products`);
            if (!response.ok) throw new Error(`HTTP ${response.status}`);
            const data = await response.json();
            return Array.isArray(data) ? data : [];
        } catch (error) {
            console.error('Error fetching products:', error);
            return [];
        }
    },

    async getProduct(id) {
        try {
            const response = await fetch(`${API_URL}/products/${id}`);
            return await response.json();
        } catch (error) {
            console.error('Error fetching product:', error);
            return null;
        }
    },

    async addProduct(product) {
        try {
            const response = await fetch(`${API_URL}/products`, {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify(product)
            });
            return await response.json();
        } catch (error) {
            console.error('Error adding product:', error);
            return null;
        }
    },

    async updateProduct(id, product) {
        try {
            const response = await fetch(`${API_URL}/products/${id}`, {
                method: 'PUT',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify(product)
            });
            return await response.json();
        } catch (error) {
            console.error('Error updating product:', error);
            return null;
        }
    },

    async deleteProduct(id) {
        try {
            await fetch(`${API_URL}/products/${id}`, { method: 'DELETE' });
            return true;
        } catch (error) {
            console.error('Error deleting product:', error);
            return false;
        }
    },

    // ============================================
    // USERS
    // ============================================
    async getUsers() {
        try {
            const response = await fetch(`${API_URL}/users`);
            return await response.json();
        } catch (error) {
            console.error('Error fetching users:', error);
            return [];
        }
    },

    async getUserByEmail(email) {
        try {
            const response = await fetch(`${API_URL}/users?email=${email}`);
            const users = await response.json();
            return users.length > 0 ? users[0] : null;
        } catch (error) {
            console.error('Error fetching user:', error);
            return null;
        }
    },

    async registerUser(user) {
        try {
            const response = await fetch(`${API_URL}/users`, {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify(user)
            });
            return await response.json();
        } catch (error) {
            console.error('Error registering user:', error);
            return null;
        }
    },

    async updateUser(id, data) {
        try {
            const response = await fetch(`${API_URL}/users/${id}`, {
                method: 'PATCH',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify(data)
            });
            return await response.json();
        } catch (error) {
            console.error('Error updating user:', error);
            return null;
        }
    },

    // ============================================
    // ORDERS
    // ============================================
    async getOrders() {
        try {
            const response = await fetch(`${API_URL}/orders`);
            return await response.json();
        } catch (error) {
            console.error('Error fetching orders:', error);
            return [];
        }
    },

    async getOrdersByEmail(email) {
        try {
            const response = await fetch(`${API_URL}/orders?email=${email}`);
            return await response.json();
        } catch (error) {
            console.error('Error fetching orders:', error);
            return [];
        }
    },

    async createOrder(order) {
        try {
            const response = await fetch(`${API_URL}/orders`, {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify(order)
            });
            return await response.json();
        } catch (error) {
            console.error('Error creating order:', error);
            return null;
        }
    },

    async updateOrderStatus(id, status) {
        try {
            const response = await fetch(`${API_URL}/orders/${id}`, {
                method: 'PATCH',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ status })
            });
            return await response.json();
        } catch (error) {
            console.error('Error updating order:', error);
            return null;
        }
    }
};
