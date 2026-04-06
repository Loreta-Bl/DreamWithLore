// ============================================
// PRODUCTS.JS - Product Management
// DreamWithLore E-Commerce
// ============================================

const ProductManager = {
    products: [],

    async init() {
        await this.loadProducts();
        this.renderProducts();
    },

    normalizeProduct(raw) {
        if (!raw || typeof raw !== 'object') return null;
        const price = Number(raw.price) || 0;
        const oldPrice = raw.oldPrice != null ? Number(raw.oldPrice) : null;
        const rating = Number(raw.rating) || 0;
        const reviews = Number(raw.reviews) || 0;
        const ingredients = Array.isArray(raw.ingredients) ? raw.ingredients : [];
        return {
            ...raw,
            id: raw.id,
            name: raw.name || 'Product',
            description: raw.description || '',
            shortDesc: raw.shortDesc || raw.description || '',
            price,
            oldPrice: oldPrice != null && !Number.isNaN(oldPrice) ? oldPrice : null,
            image: raw.image || '',
            badge: raw.badge || null,
            category: raw.category || '',
            rating,
            reviews,
            ingredients,
            size: raw.size || '—',
            inStock: raw.inStock !== false
        };
    },

    async loadProducts() {
        try {
            const list = await API.getProducts();
            const normalized = list.map(p => this.normalizeProduct(p)).filter(Boolean);
            if (normalized.length > 0) {
                this.products = normalized;
                console.log('✅ Products loaded from API:', this.products.length);
                return;
            }
            throw new Error('Empty product list from API');
        } catch (error) {
            console.error('❌ API Error:', error);
            const stored = Storage.getProducts();
            this.products = stored.map(p => this.normalizeProduct(p)).filter(Boolean);
            console.log('⚠️ Using localStorage:', this.products.length);
        }
    },

    badgeCssClass(badge) {
        return String(badge).toLowerCase().replace(/\s+/g, '-');
    },

    renderProducts() {
        const container = document.getElementById('productsContainer');
        if (!container) return;

        container.innerHTML = this.products.map(product => `
            <div class="col-lg-3 col-md-6">
                <div class="product-card" data-product-id="${product.id}">
                    <div class="product-image">
                        <img src="${product.image}" alt="${product.name}" loading="lazy"
                             onerror="this.src='https://via.placeholder.com/400x400/f9f0f0/c9a0a0?text=${encodeURIComponent(product.name)}'">
                        ${product.badge ? `<span class="product-badge badge-${this.badgeCssClass(product.badge)}">${product.badge}</span>` : ''}
                        <div class="product-overlay">
                            <button class="btn-quick-view" onclick="ProductManager.showQuickView('${product.id}')">
                                <i class="fas fa-eye"></i> Quick View
                            </button>
                        </div>
                    </div>
                    <div class="product-info">
                        <div class="product-rating">
                            ${this.renderStars(product.rating)}
                            <span class="review-count">(${product.reviews})</span>
                        </div>
                        <h5>${product.name}</h5>
                        <p class="product-description">${product.shortDesc}</p>
                        <div class="product-meta">
                            <span class="product-size">${product.size}</span>
                        </div>
                        <div class="product-price">
                            ${product.oldPrice ? `<span class="old-price">$${product.oldPrice.toFixed(2)}</span>` : ''}
                            <span class="current-price">$${product.price.toFixed(2)}</span>
                            ${product.oldPrice ? `<span class="discount-badge">-${Math.round((1 - product.price/product.oldPrice) * 100)}%</span>` : ''}
                        </div>
                        <button class="btn btn-add-cart" onclick="CartManager.addToCart('${product.id}')">
                            <i class="fas fa-shopping-bag"></i> Add to Cart
                        </button>
                    </div>
                </div>
            </div>
        `).join('');
    },

    renderStars(rating) {
        const fullStars = Math.floor(rating);
        const hasHalfStar = rating % 1 >= 0.5;
        let stars = '';
        
        for (let i = 0; i < fullStars; i++) {
            stars += '<i class="fas fa-star"></i>';
        }
        if (hasHalfStar) {
            stars += '<i class="fas fa-star-half-alt"></i>';
        }
        const emptyStars = 5 - fullStars - (hasHalfStar ? 1 : 0);
        for (let i = 0; i < emptyStars; i++) {
            stars += '<i class="far fa-star"></i>';
        }
        
        return stars;
    },

    async showQuickView(productId) {
        const product = this.getProduct(productId);
        if (!product) return;

        const modal = document.getElementById('quickViewModal');
        const content = document.getElementById('quickViewContent');
        
        content.innerHTML = `
            <div class="row">
                <div class="col-md-6">
                    <div class="quick-view-image">
                        <img src="${product.image}" alt="${product.name}"
                             onerror="this.src='https://via.placeholder.com/400x400/f9f0f0/c9a0a0?text=${encodeURIComponent(product.name)}'">
                        ${product.badge ? `<span class="product-badge badge-${this.badgeCssClass(product.badge)}">${product.badge}</span>` : ''}
                    </div>
                </div>
                <div class="col-md-6">
                    <div class="quick-view-info">
                        <div class="product-rating mb-2">
                            ${this.renderStars(product.rating)}
                            <span class="review-count">(${product.reviews} reviews)</span>
                        </div>
                        <h3>${product.name}</h3>
                        <p class="product-full-desc">${product.description}</p>
                        <div class="product-details">
                            <p><strong>Size:</strong> ${product.size}</p>
                            <p><strong>Category:</strong> ${product.category}</p>
                        </div>
                        <div class="product-ingredients">
                            <strong>Key Ingredients:</strong>
                            <div class="ingredients-list">
                                ${product.ingredients.map(ing => `<span class="ingredient-tag">${ing}</span>`).join('')}
                            </div>
                        </div>
                        <div class="product-price-large">
                            ${product.oldPrice ? `<span class="old-price">$${product.oldPrice.toFixed(2)}</span>` : ''}
                            <span class="current-price">$${product.price.toFixed(2)}</span>
                        </div>
                        <div class="quick-view-actions">
                            <div class="quantity-selector">
                                <button type="button" onclick="ProductManager.changeQty(-1)">-</button>
                                <input type="number" id="quickViewQty" value="1" min="1" max="10" readonly>
                                <button type="button" onclick="ProductManager.changeQty(1)">+</button>
                            </div>
                            <button class="btn btn-add-cart-large" onclick="CartManager.addToCartWithQty('${product.id}')">
                                <i class="fas fa-shopping-bag"></i> Add to Cart
                            </button>
                        </div>
                    </div>
                </div>
            </div>
        `;

        const bsModal = new bootstrap.Modal(modal);
        bsModal.show();
    },

    changeQty(amount) {
        const input = document.getElementById('quickViewQty');
        if (!input) return;
        let newVal = parseInt(input.value, 10) + amount;
        if (newVal < 1) newVal = 1;
        if (newVal > 10) newVal = 10;
        input.value = newVal;
    },

    getProduct(id) {
        return this.products.find(p => p.id == id);
    },

    async addProduct(product) {
        const savedProduct = await API.addProduct(product);
        const normalized = savedProduct ? this.normalizeProduct(savedProduct) : null;
        if (normalized) {
            this.products.push(normalized);
            this.renderProducts();
        }
        return normalized || savedProduct;
    },

    async updateProduct(id, updates) {
        const product = this.getProduct(id);
        if (product) {
            const updated = await API.updateProduct(id, { ...product, ...updates });
            const normalized = updated ? this.normalizeProduct(updated) : null;
            if (normalized) {
                const index = this.products.findIndex(p => p.id == id);
                this.products[index] = normalized;
                this.renderProducts();
            }
            return normalized || updated;
        }
        return null;
    },

    async deleteProduct(id) {
        const success = await API.deleteProduct(id);
        if (success) {
            this.products = this.products.filter(p => p.id != id);
            this.renderProducts();
        }
        return success;
    }
};
