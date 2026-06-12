const API_URL = '/api';

export const API = {
  async getProducts() {
    const res = await fetch(`${API_URL}/products`);
    if (!res.ok) throw new Error(`HTTP ${res.status}`);
    return res.json();
  },

  async getProduct(id) {
    const res = await fetch(`${API_URL}/products/${id}`);
    if (!res.ok) return null;
    return res.json();
  },

  async addProduct(product) {
    const res = await fetch(`${API_URL}/products`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(product),
    });
    return res.json();
  },

  async updateProduct(id, product) {
    const res = await fetch(`${API_URL}/products/${id}`, {
      method: 'PUT',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(product),
    });
    return res.json();
  },

  async deleteProduct(id) {
    const res = await fetch(`${API_URL}/products/${id}`, { method: 'DELETE' });
    return res.ok;
  },

  async getUsers() {
    const res = await fetch(`${API_URL}/users`);
    return res.json();
  },

  async getUserByEmail(email) {
    const res = await fetch(`${API_URL}/users?email=${encodeURIComponent(email)}`);
    const users = await res.json();
    return users.length > 0 ? users[0] : null;
  },

  async registerUser(user) {
    const res = await fetch(`${API_URL}/users`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(user),
    });
    if (!res.ok) return null;
    return res.json();
  },

  async getOrders() {
    const res = await fetch(`${API_URL}/orders`);
    return res.json();
  },

  async getOrdersByEmail(email) {
    const res = await fetch(`${API_URL}/orders?email=${encodeURIComponent(email)}`);
    return res.json();
  },

  async createOrder(order) {
    const res = await fetch(`${API_URL}/orders`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(order),
    });
    return res.json();
  },

  async updateUser(id, data) {
    const res = await fetch(`${API_URL}/users/${id}`, {
      method: 'PATCH',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(data),
    });
    return res.json();
  },

  async updateOrderStatus(id, status) {
    const res = await fetch(`${API_URL}/orders/${id}`, {
      method: 'PATCH',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ status }),
    });
    return res.json();
  },
};
