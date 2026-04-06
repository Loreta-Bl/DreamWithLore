// ============================================
// ADMIN.JS - DreamWithLore Admin Dashboard
// ============================================

// Bazë API: 3000=json-server, 8080=proxy /api (njëjtë si js/api.js)
function getAdminApiBase() {
    if (typeof window === 'undefined') return 'http://localhost:3000';
    const port = window.location.port;
    if (port === '3000') return '';
    if (port === '8080') return '/api';
    return 'http://localhost:3000';
}
const ADMIN_API = getAdminApiBase();

const ADMIN_EMAIL = 'loretabilalli8@gmail.com';

const AdminDashboard = {
    checkAccess() {
        try {
            const userJson = localStorage.getItem('dreamWithLoreCurrentUser');
            if (!userJson) {
                window.location.href = 'index.html';
                return false;
            }
            const user = JSON.parse(userJson);
            if (user.email !== ADMIN_EMAIL) {
                window.location.href = 'index.html';
                return false;
            }
            return true;
        } catch (e) {
            window.location.href = 'index.html';
            return false;
        }
    },

    async init() {
        if (!this.checkAccess()) return;
        const savedPanel = (typeof window !== 'undefined'
            ? (localStorage.getItem('dreamWithLoreAdminPanel') || 'dashboard')
            : 'dashboard');
        this.currentPanel = savedPanel;
        this.setupPanelNav();
        await this.loadKPIs();
        this.initChart();
        await this.loadRecentOrders();
        this.setupChartToggles();
        this.setupProductModal();
        this.showPanel(this.currentPanel);
        this.setupSearch();
    },

    showPanel(panel) {
        const panelEl = document.getElementById('panel-' + panel);
        if (!panelEl) return;
        this.currentPanel = panel;
        if (typeof window !== 'undefined') {
            localStorage.setItem('dreamWithLoreAdminPanel', panel);
        }
        document.querySelectorAll('.admin-panel').forEach(p => p.style.display = 'none');
        panelEl.style.display = 'block';
        document.querySelectorAll('.sidebar-nav .nav-item').forEach(n => {
            const p = n.getAttribute('data-panel');
            if (p) {
                n.classList.toggle('active', p === panel);
            } else {
                n.classList.remove('active');
            }
        });
        if (panel === 'products') this.loadProducts();
        if (panel === 'orders') this.loadOrdersAdmin();
        if (panel === 'customers') this.loadCustomersAdmin();
        // settings panel is static
    },

    setupSearch() {
        const searchInput = document.getElementById('adminSearch');
        if (!searchInput) return;
        searchInput.addEventListener('input', () => {
            let q = searchInput.value.trim().toLowerCase();
            if (this.currentPanel === 'products' && (q === 'product' || q === 'products')) {
                q = '';
            }
            const panelId = 'panel-' + (this.currentPanel || 'dashboard');
            const panel = document.getElementById(panelId);
            if (!panel) return;
            const tbody = panel.querySelector('tbody');
            if (!tbody) return;
            const noResultsRow = tbody.querySelector('tr[data-no-results]');
            const dataRows = tbody.querySelectorAll('tr:not([data-no-results])');
            dataRows.forEach(tr => {
                const text = tr.textContent.toLowerCase();
                tr.style.display = (!q || text.includes(q)) ? '' : 'none';
            });
            if (noResultsRow) {
                const visibleCount = Array.from(dataRows).filter(tr => tr.style.display !== 'none').length;
                noResultsRow.style.display = (q && visibleCount === 0) ? '' : 'none';
                noResultsRow.querySelector('td').textContent = q ? `No results for "${searchInput.value.trim()}"` : '';
            }
        });
    },

    setupPanelNav() {
        document.querySelectorAll('.sidebar-nav .nav-item[data-panel]').forEach(item => {
            item.addEventListener('click', (e) => {
                e.preventDefault();
                const panel = item.getAttribute('data-panel');
                this.showPanel(panel);
            });
        });
    },

    async fetch(url) {
        try {
            const res = await fetch(url);
            return await res.json();
        } catch (e) {
            console.error('Admin API error:', e);
            return null;
        }
    },

    async loadKPIs() {
        const [products, users, orders] = await Promise.all([
            this.fetch(`${ADMIN_API}/products`),
            this.fetch(`${ADMIN_API}/users`),
            this.fetch(`${ADMIN_API}/orders`)
        ]);

        const productsList = Array.isArray(products) ? products : [];
        const usersList = Array.isArray(users) ? users : [];
        const ordersList = Array.isArray(orders) ? orders : [];

        const revenue = ordersList.reduce((sum, o) => sum + (o.total || 0), 0);

        const elProducts = document.getElementById('totalProducts');
        const elOrders = document.getElementById('totalOrders');
        const elUsers = document.getElementById('totalUsers');
        const elRevenue = document.getElementById('totalRevenue');
        const elOrdersChange = document.getElementById('ordersChange');
        const elApiStatus = document.getElementById('apiStatus');
        const apiOk = Array.isArray(products) && Array.isArray(orders);

        if (elProducts) elProducts.textContent = productsList.length;
        if (elOrders) elOrders.textContent = ordersList.length.toLocaleString();
        if (elUsers) elUsers.textContent = usersList.length.toLocaleString();
        if (elRevenue) elRevenue.textContent = '$' + revenue.toLocaleString('en-US', { minimumFractionDigits: 0, maximumFractionDigits: 0 });

        const weekAgo = new Date();
        weekAgo.setDate(weekAgo.getDate() - 7);
        const ordersThisWeek = ordersList.filter(o => new Date(o.date || o.createdAt) >= weekAgo).length;
        const prevOrders = ordersList.length - ordersThisWeek;
        const ordersPct = prevOrders > 0 ? ((ordersThisWeek / prevOrders) * 100).toFixed(1) : 0;
        if (elOrdersChange) elOrdersChange.textContent = `+${ordersPct}% this week`;

        if (elApiStatus) {
            elApiStatus.textContent = apiOk ? 'Data from json-server (port 3000).' : 'Start json-server to see data: npx json-server db.json --port 3000';
            if (!apiOk) elApiStatus.classList.add('text-danger');
        }
    },

    getOrdersByDay(orders) {
        const byDay = {};
        const now = new Date();
        for (let d = 1; d <= 30; d++) {
            byDay[d] = { revenue: 0, count: 0 };
        }
        (orders || []).forEach(o => {
            const date = new Date(o.date || o.createdAt || now);
            const day = date.getDate();
            if (day >= 1 && day <= 30) {
                byDay[day].revenue += o.total || 0;
                byDay[day].count += 1;
            }
        });
        return byDay;
    },

    initChart() {
        const ctx = document.getElementById('salesChart');
        if (!ctx) return;

        fetch(`${ADMIN_API}/orders`)
            .then(r => r.json())
            .then(orders => {
                const byDay = this.getOrdersByDay(orders);
                const labels = Object.keys(byDay).map(d => parseInt(d, 10));
                const revenueData = labels.map(d => byDay[d].revenue);
                const ordersData = labels.map(d => byDay[d].count);

                new Chart(ctx, {
                    type: 'bar',
                    data: {
                        labels,
                        datasets: [
                            {
                                label: 'Revenue',
                                data: revenueData,
                                backgroundColor: 'rgba(201, 160, 160, 0.4)',
                                borderColor: 'rgba(201, 160, 160, 0.8)',
                                borderWidth: 1,
                                yAxisID: 'y'
                            },
                            {
                                label: 'Orders',
                                data: ordersData,
                                type: 'line',
                                borderColor: '#c9a0a0',
                                backgroundColor: 'transparent',
                                borderWidth: 2,
                                tension: 0.3,
                                pointRadius: 4,
                                yAxisID: 'y1'
                            }
                        ]
                    },
                    options: {
                        responsive: true,
                        maintainAspectRatio: false,
                        interaction: { mode: 'index', intersect: false },
                        plugins: {
                            legend: {
                                position: 'bottom'
                            }
                        },
                        scales: {
                            y: {
                                type: 'linear',
                                position: 'left',
                                title: { display: true, text: 'Revenue ($)' }
                            },
                            y1: {
                                type: 'linear',
                                position: 'right',
                                grid: { drawOnChartArea: false },
                                title: { display: true, text: 'Orders' }
                            }
                        }
                    }
                });
            })
            .catch(() => {
                const labels = Array.from({ length: 30 }, (_, i) => i + 1);
                new Chart(ctx, {
                    type: 'bar',
                    data: {
                        labels,
                        datasets: [
                            {
                                label: 'Revenue',
                                data: labels.map(() => Math.random() * 2000 + 500),
                                backgroundColor: 'rgba(201, 160, 160, 0.4)',
                                yAxisID: 'y'
                            },
                            {
                                label: 'Orders',
                                data: labels.map(() => Math.floor(Math.random() * 20) + 2),
                                type: 'line',
                                borderColor: '#c9a0a0',
                                tension: 0.3,
                                yAxisID: 'y1'
                            }
                        ]
                    },
                    options: {
                        responsive: true,
                        maintainAspectRatio: false,
                        scales: {
                            y: { position: 'left' },
                            y1: { position: 'right', grid: { drawOnChartArea: false } }
                        }
                    }
                });
            });
    },

    setupChartToggles() {
        document.querySelectorAll('.chart-toggles .toggle-btn').forEach(btn => {
            btn.addEventListener('click', () => {
                document.querySelectorAll('.chart-toggles .toggle-btn').forEach(b => b.classList.remove('active'));
                btn.classList.add('active');
            });
        });
    },

    async loadRecentOrders() {
        const tbody = document.getElementById('recentOrdersBody');
        try {
            const orders = await this.fetch(`${ADMIN_API}/orders`);
            const list = Array.isArray(orders) ? orders : [];
            const sorted = list
                .map(o => ({ ...o, sortDate: new Date(o.date || o.createdAt || 0) }))
                .sort((a, b) => b.sortDate - a.sortDate)
                .slice(0, 10);

            if (sorted.length === 0) {
                tbody.innerHTML = '<tr><td colspan="5" class="text-center text-muted py-5">No orders yet</td></tr>';
                return;
            }

            tbody.innerHTML = sorted.map(o => {
                const name = (o.shipping && o.shipping.name) ? o.shipping.name : (o.customerName || 'Guest');
                const total = typeof o.total === 'number' ? o.total : 0;
                const status = (o.status || 'pending').toLowerCase();
                const statusClass = status === 'confirmed' ? 'delivered' : status;
                const date = new Date(o.date || o.createdAt);
                const dateStr = date.toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' });
                return `
                    <tr>
                        <td>#${o.id}</td>
                        <td>${name}</td>
                        <td>$${total.toFixed(2)}</td>
                        <td><span class="status-badge ${statusClass}">${o.status || 'Pending'}</span></td>
                        <td>${dateStr}</td>
                    </tr>
                `;
            }).join('');
        } catch (e) {
            tbody.innerHTML = '<tr><td colspan="5" class="text-center text-muted py-5">Could not load orders. Is json-server running on port 3000?</td></tr>';
        }
    },

    async loadProducts() {
        const tbody = document.getElementById('productsTableBody');
        const statusEl = document.getElementById('productsStatus');
        if (!tbody) return;
        tbody.innerHTML = '<tr><td colspan="7" class="text-center text-muted py-4">Loading...</td></tr>';
        const products = await this.fetch(`${ADMIN_API}/products`);
        const list = Array.isArray(products) ? products : [];
        this._productsList = list;
        if (statusEl) {
            statusEl.textContent = list.length ? `${list.length} product(s). Data from json-server.` : 'No products. Add one or start json-server on port 3000.';
            statusEl.classList.toggle('text-danger', list.length === 0 && products !== null);
        }
        if (list.length === 0 && !Array.isArray(products)) {
            tbody.innerHTML = '<tr><td colspan="7" class="text-center text-muted py-5">Could not load. Start json-server: npx json-server db.json --port 3000</td></tr>';
            return;
        }
        if (list.length === 0) {
            tbody.innerHTML = '<tr><td colspan="7" class="text-center text-muted py-5">No products yet. Click "Add Product".</td></tr>';
            return;
        }
        tbody.innerHTML = list.map(p => {
            const imgSrc = (p.image && p.image.startsWith('http')) ? p.image : (p.image || 'https://via.placeholder.com/60?text=No+img');
            return `
                <tr>
                    <td><img src="${imgSrc}" alt="" class="product-thumb" onerror="this.src='https://via.placeholder.com/60?text=No+img'"></td>
                    <td>${p.name || '-'}</td>
                    <td>${p.category || '-'}</td>
                    <td>$${Number(p.price)?.toFixed(2) ?? '-'}</td>
                    <td>${p.size || '-'}</td>
                    <td>${p.badge ? `<span class="status-badge delivered">${p.badge}</span>` : '-'}</td>
                    <td>
                        <button type="button" class="btn btn-sm btn-outline-primary me-1" data-edit-id="${p.id}">Edit</button>
                        <button type="button" class="btn btn-sm btn-outline-danger" data-delete-id="${p.id}" data-delete-name="${(p.name || '').replace(/"/g, '&quot;')}">Delete</button>
                    </td>
                </tr>
            `;
        }).join('');
        tbody.insertAdjacentHTML('beforeend', '<tr data-no-results style="display:none"><td colspan="7" class="text-center text-muted py-4"></td></tr>');
        tbody.querySelectorAll('[data-edit-id]').forEach(btn => {
            btn.addEventListener('click', () => {
                const id = btn.getAttribute('data-edit-id');
                const p = (this._productsList || []).find(x => x.id == id);
                if (p) this.openProductModal(p);
            });
        });
        tbody.querySelectorAll('[data-delete-id]').forEach(btn => {
            btn.addEventListener('click', () => {
                const id = btn.getAttribute('data-delete-id');
                const name = btn.getAttribute('data-delete-name') || id;
                this.deleteProduct(id, name);
            });
        });
    },

    setupProductModal() {
        const btnAdd = document.getElementById('btnAddProduct');
        const btnSave = document.getElementById('productModalSave');
        const modal = document.getElementById('productModal');
        const fileInput = document.getElementById('productImageFile');
        if (btnAdd) btnAdd.addEventListener('click', () => this.openProductModal(null));
        if (btnSave) btnSave.addEventListener('click', () => this.saveProduct());
        if (fileInput) {
            fileInput.addEventListener('change', (e) => {
                const file = e.target.files && e.target.files[0];
                if (!file || !file.type.startsWith('image/')) return;
                const reader = new FileReader();
                reader.onload = () => {
                    this._uploadedImageData = reader.result;
                    document.getElementById('productImage').value = '';
                    const wrap = document.getElementById('productImagePreviewWrap');
                    const img = document.getElementById('productImagePreview');
                    if (img) img.src = reader.result;
                    if (wrap) wrap.style.display = 'block';
                };
                reader.readAsDataURL(file);
            });
        }
    },

    openProductModal(product) {
        const modalEl = document.getElementById('productModal');
        if (!modalEl) return;
        this._uploadedImageData = null;
        const fileInput = document.getElementById('productImageFile');
        if (fileInput) fileInput.value = '';
        const previewWrap = document.getElementById('productImagePreviewWrap');
        const previewImg = document.getElementById('productImagePreview');
        if (previewWrap) previewWrap.style.display = 'none';
        if (previewImg) previewImg.src = '';
        const title = document.getElementById('productModalTitle');
        const idField = document.getElementById('productId');
        if (title) title.textContent = product ? 'Edit Product' : 'Add Product';
        if (idField) idField.value = product ? product.id : '';
        document.getElementById('productName').value = product ? (product.name || '') : '';
        document.getElementById('productShortDesc').value = product ? (product.shortDesc || '') : '';
        document.getElementById('productDescription').value = product ? (product.description || '') : '';
        document.getElementById('productPrice').value = product != null && product.price != null ? product.price : '';
        document.getElementById('productOldPrice').value = product != null && product.oldPrice != null ? product.oldPrice : '';
        document.getElementById('productSize').value = product ? (product.size || '') : '';
        document.getElementById('productImage').value = product ? (product.image || '') : '';
        document.getElementById('productCategory').value = product ? (product.category || '') : '';
        document.getElementById('productBadge').value = product ? (product.badge || '') : '';
        document.getElementById('productRating').value = product != null && product.rating != null ? product.rating : '4.5';
        document.getElementById('productReviews').value = product != null && product.reviews != null ? product.reviews : '0';
        document.getElementById('productInStock').value = product ? (product.inStock === true ? 'true' : 'false') : 'true';
        document.getElementById('productIngredients').value = product && Array.isArray(product.ingredients) ? product.ingredients.join(', ') : (product && product.ingredients ? product.ingredients.join(', ') : '');
        if (product && product.image) {
            if (previewImg) previewImg.src = product.image;
            if (previewWrap) previewWrap.style.display = 'block';
        }
        const bsModal = bootstrap.Modal.getOrCreateInstance(modalEl);
        bsModal.show();
    },

    async saveProduct() {
        const id = document.getElementById('productId').value.trim();
        const name = document.getElementById('productName').value.trim();
        const price = parseFloat(document.getElementById('productPrice').value);
        if (!name || isNaN(price)) {
            alert('Name and Price are required.');
            return;
        }
        const ingredientsStr = document.getElementById('productIngredients').value.trim();
        const ingredients = ingredientsStr ? ingredientsStr.split(',').map(s => s.trim()).filter(Boolean) : [];
        const imageValue = this._uploadedImageData || document.getElementById('productImage').value.trim() || null;
        const payload = {
            name,
            shortDesc: document.getElementById('productShortDesc').value.trim(),
            description: document.getElementById('productDescription').value.trim(),
            price,
            oldPrice: document.getElementById('productOldPrice').value ? parseFloat(document.getElementById('productOldPrice').value) : null,
            size: document.getElementById('productSize').value.trim() || null,
            image: imageValue,
            category: document.getElementById('productCategory').value.trim() || null,
            badge: document.getElementById('productBadge').value.trim() || null,
            rating: parseFloat(document.getElementById('productRating').value) || 4.5,
            reviews: parseInt(document.getElementById('productReviews').value, 10) || 0,
            inStock: document.getElementById('productInStock').value === 'true',
            ingredients
        };
        try {
            const url = id ? `${ADMIN_API}/products/${id}` : `${ADMIN_API}/products`;
            const method = id ? 'PUT' : 'POST';
            const res = await fetch(url, {
                method,
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify(id ? { ...payload, id } : payload)
            });
            if (!res.ok) throw new Error('Save failed');
            this._uploadedImageData = null;
            bootstrap.Modal.getInstance(document.getElementById('productModal')).hide();
            await this.loadProducts();
            await this.loadKPIs();
            alert(id ? 'Product updated.' : 'Product added. It will appear on the main site.');
        } catch (e) {
            alert('Could not save. Is json-server running on port 3000?');
        }
    },

    async deleteProduct(id, name) {
        if (!confirm(`Delete "${name || id}"?`)) return;
        try {
            const res = await fetch(`${ADMIN_API}/products/${id}`, { method: 'DELETE' });
            if (!res.ok) throw new Error('Delete failed');
            await this.loadProducts();
            await this.loadKPIs();
            alert('Product deleted.');
        } catch (e) {
            alert('Could not delete. Is json-server running on port 3000?');
        }
    },

    async loadOrdersAdmin() {
        const tbody = document.getElementById('ordersTableBody');
        const statusEl = document.getElementById('ordersStatus');
        if (!tbody) return;
        tbody.innerHTML = '<tr><td colspan="7" class="text-center text-muted py-4">Loading...</td></tr>';
        const orders = await this.fetch(`${ADMIN_API}/orders`);
        const list = Array.isArray(orders) ? orders : [];
        this._ordersList = list;
        if (statusEl) {
            statusEl.textContent = list.length ? `${list.length} order(s).` : 'No orders yet.';
        }
        if (!Array.isArray(orders)) {
            tbody.innerHTML = '<tr><td colspan="7" class="text-center text-muted py-5">Could not load. Is json-server running on port 3000?</td></tr>';
            return;
        }
        if (list.length === 0) {
            tbody.innerHTML = '<tr><td colspan="7" class="text-center text-muted py-5">No orders yet.</td></tr>';
            return;
        }
        tbody.innerHTML = list
            .map(o => ({ ...o, sortDate: new Date(o.date || o.createdAt || 0) }))
            .sort((a, b) => b.sortDate - a.sortDate)
            .map(o => {
                const name = (o.shipping && o.shipping.name) ? o.shipping.name : (o.customerName || 'Guest');
                const total = typeof o.total === 'number' ? o.total : 0;
                const status = (o.status || 'pending').toLowerCase();
                const statusClass = status === 'confirmed' ? 'delivered' : status;
                const firstItem = Array.isArray(o.items) && o.items.length > 0 ? o.items[0] : null;
                const imgSrc = firstItem && firstItem.image
                    ? (firstItem.image.startsWith('http') ? firstItem.image : firstItem.image)
                    : 'https://via.placeholder.com/60?text=No+img';
                const date = new Date(o.date || o.createdAt);
                const dateStr = isNaN(date.getTime())
                    ? '-'
                    : date.toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' });
                return `
                    <tr>
                        <td>#${o.id}</td>
                        <td><img src="${imgSrc}" alt="" class="product-thumb" onerror="this.src='https://via.placeholder.com/60?text=No+img'"></td>
                        <td>${name}</td>
                        <td>$${total.toFixed(2)}</td>
                        <td><span class="status-badge ${statusClass}">${o.status || 'pending'}</span></td>
                        <td>${dateStr}</td>
                        <td>
                            <button type="button" class="btn btn-sm btn-outline-secondary me-1" data-order-status="processing" data-order-id="${o.id}">Processing</button>
                            <button type="button" class="btn btn-sm btn-outline-primary me-1" data-order-status="shipped" data-order-id="${o.id}">Shipping</button>
                            <button type="button" class="btn btn-sm btn-outline-warning me-1" data-order-status="cancelled" data-order-id="${o.id}">Cancel</button>
                            <button type="button" class="btn btn-sm btn-outline-danger" data-order-delete="${o.id}" data-order-name="${(name || '').replace(/"/g, '&quot;')}">Delete</button>
                        </td>
                    </tr>
                `;
            }).join('');

        tbody.querySelectorAll('[data-order-status]').forEach(btn => {
            btn.addEventListener('click', () => {
                const id = btn.getAttribute('data-order-id');
                const status = btn.getAttribute('data-order-status');
                this.updateOrderStatus(id, status);
            });
        });
        tbody.querySelectorAll('[data-order-delete]').forEach(btn => {
            btn.addEventListener('click', () => {
                const id = btn.getAttribute('data-order-delete');
                const name = btn.getAttribute('data-order-name') || id;
                this.deleteOrder(id, name);
            });
        });
    },

    async updateOrderStatus(id, status) {
        try {
            const res = await fetch(`${ADMIN_API}/orders/${id}`, {
                method: 'PATCH',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ status })
            });
            if (!res.ok) throw new Error('Status failed');
            await this.loadOrdersAdmin();
            await this.loadKPIs();
            this.showPanel('orders');
        } catch (e) {
            alert('Could not update order. Is json-server running on port 3000?');
        }
    },

    async deleteOrder(id, name) {
        if (!confirm(`Delete order "${name || id}"?`)) return;
        try {
            const res = await fetch(`${ADMIN_API}/orders/${id}`, { method: 'DELETE' });
            if (!res.ok) throw new Error('Delete failed');
            await this.loadOrdersAdmin();
            await this.loadKPIs();
            alert('Order deleted.');
            this.showPanel('orders');
        } catch (e) {
            alert('Could not delete order. Is json-server running on port 3000?');
        }
    },

    async loadCustomersAdmin() {
        const tbody = document.getElementById('customersTableBody');
        const statusEl = document.getElementById('customersStatus');
        if (!tbody) return;
        tbody.innerHTML = '<tr><td colspan="5" class="text-center text-muted py-4">Loading...</td></tr>';
        const [users, orders] = await Promise.all([
            this.fetch(`${ADMIN_API}/users`),
            this.fetch(`${ADMIN_API}/orders`)
        ]);
        const usersList = Array.isArray(users) ? users : [];
        const ordersList = Array.isArray(orders) ? orders : [];
        if (statusEl) {
            statusEl.textContent = usersList.length ? `${usersList.length} customer(s).` : 'No customers yet.';
        }
        if (!Array.isArray(users)) {
            tbody.innerHTML = '<tr><td colspan="5" class="text-center text-muted py-5">Could not load users. Is json-server running on port 3000?</td></tr>';
            return;
        }
        if (usersList.length === 0) {
            tbody.innerHTML = '<tr><td colspan="5" class="text-center text-muted py-5">No customers yet.</td></tr>';
            return;
        }

        const ordersByEmail = {};
        ordersList.forEach(o => {
            const email = (o.shipping && o.shipping.email) ? o.shipping.email : (o.email || '');
            if (!email) return;
            if (!ordersByEmail[email]) {
                ordersByEmail[email] = { count: 0, lastDate: null };
            }
            ordersByEmail[email].count += 1;
            const d = new Date(o.date || o.createdAt || 0);
            if (!ordersByEmail[email].lastDate || d > ordersByEmail[email].lastDate) {
                ordersByEmail[email].lastDate = d;
            }
        });

        tbody.innerHTML = usersList.map(u => {
            const stats = ordersByEmail[u.email] || { count: 0, lastDate: null };
            const created = u.createdAt ? new Date(u.createdAt) : null;
            const createdStr = created && !isNaN(created.getTime())
                ? created.toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' })
                : '-';
            const lastStr = stats.count === 0
                ? 'No orders yet'
                : (stats.lastDate && !isNaN(stats.lastDate.getTime())
                    ? stats.lastDate.toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' })
                    : '-');
            return `
                <tr>
                    <td>${u.name || '-'}</td>
                    <td>${u.email}</td>
                    <td>${createdStr}</td>
                    <td>${stats.count}</td>
                    <td>${lastStr}</td>
                    <td>
                        <button type="button" class="btn btn-sm btn-outline-danger" data-user-delete="${u.id}" data-user-email="${u.email}">Delete</button>
                    </td>
                </tr>
            `;
        }).join('');

        tbody.querySelectorAll('[data-user-delete]').forEach(btn => {
            btn.addEventListener('click', () => {
                const id = btn.getAttribute('data-user-delete');
                const email = btn.getAttribute('data-user-email') || '';
                this.deleteUser(id, email);
            });
        });
    },

    async deleteUser(id, email) {
        if (!confirm(`Delete user \"${email || id}\"? This will not delete existing orders.`)) return;
        try {
            const res = await fetch(`${ADMIN_API}/users/${id}`, { method: 'DELETE' });
            if (!res.ok) throw new Error('Delete failed');
            await this.loadCustomersAdmin();
            await this.loadKPIs();
            alert('User deleted from customers list.');
        } catch (e) {
            alert('Could not delete user. Is json-server running on port 3000?');
        }
    }
};

document.addEventListener('DOMContentLoaded', () => AdminDashboard.init());
