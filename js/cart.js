// ============================================
// CART.JS - Shopping Cart Management
// DreamWithLore E-Commerce
// ============================================

const CartManager = {
    init() {
        this.updateCartCount();
        this.renderCart();
    },

    addToCart(productId) {
        const product = ProductManager.getProduct(productId);
        if (!product) {
            console.error('Product not found:', productId);
            return;
        }

        let cart = Storage.getCart();
        const existingItem = cart.find(item => item.productId == productId);

        if (existingItem) {
            existingItem.quantity += 1;
        } else {
            cart.push({
                productId: product.id,
                name: product.name,
                price: product.price,
                image: product.image,
                size: product.size,
                quantity: 1
            });
        }

        Storage.saveCart(cart);
        this.updateCartCount();
        this.renderCart();
        this.showToast(`${product.name} added to cart!`, 'success');
    },

    addToCartWithQty(productId) {
        const product = ProductManager.getProduct(productId);
        const qtyInput = document.getElementById('quickViewQty');
        const qty = qtyInput ? parseInt(qtyInput.value) || 1 : 1;
        
        if (!product) return;

        let cart = Storage.getCart();
        const existingItem = cart.find(item => item.productId == productId);

        if (existingItem) {
            existingItem.quantity += qty;
        } else {
            cart.push({
                productId: product.id,
                name: product.name,
                price: product.price,
                image: product.image,
                size: product.size,
                quantity: qty
            });
        }

        Storage.saveCart(cart);
        this.updateCartCount();
        this.renderCart();
        this.showToast(`${qty}x ${product.name} added to cart!`, 'success');
        
        const modal = bootstrap.Modal.getInstance(document.getElementById('quickViewModal'));
        if (modal) modal.hide();
    },

    removeFromCart(productId) {
        let cart = Storage.getCart();
        const item = cart.find(i => i.productId == productId);
        cart = cart.filter(item => item.productId != productId);
        Storage.saveCart(cart);
        this.updateCartCount();
        this.renderCart();
        if (item) this.showToast(`${item.name} removed from cart`, 'info');
    },

    updateQuantity(productId, change) {
        let cart = Storage.getCart();
        const item = cart.find(item => item.productId == productId);
        
        if (item) {
            item.quantity += change;
            if (item.quantity <= 0) {
                cart = cart.filter(i => i.productId != productId);
            }
            Storage.saveCart(cart);
            this.updateCartCount();
            this.renderCart();
        }
    },

    updateCartCount() {
        const cart = Storage.getCart();
        const count = cart.reduce((total, item) => total + item.quantity, 0);
        const countElement = document.getElementById('cartCount');
        if (countElement) {
            countElement.textContent = count;
            countElement.style.display = count > 0 ? 'flex' : 'none';
        }
    },

    getSubtotal() {
        const cart = Storage.getCart();
        return cart.reduce((total, item) => total + (item.price * item.quantity), 0);
    },

    getShipping() {
        const subtotal = this.getSubtotal();
        return subtotal >= 50 ? 0 : 5.99;
    },

    getTax() {
        return this.getSubtotal() * 0.08;
    },

    getTotal() {
        return this.getSubtotal() + this.getShipping() + this.getTax();
    },

    renderCart() {
        const cart = Storage.getCart();
        const cartItems = document.getElementById('cartItems');
        const emptyCart = document.getElementById('emptyCart');
        const cartFooter = document.getElementById('cartFooter');

        if (!cartItems) return;

        if (cart.length === 0) {
            cartItems.innerHTML = '';
            if (emptyCart) emptyCart.style.display = 'block';
            if (cartFooter) cartFooter.style.display = 'none';
        } else {
            if (emptyCart) emptyCart.style.display = 'none';
            if (cartFooter) cartFooter.style.display = 'block';
            
            cartItems.innerHTML = cart.map(item => `
                <div class="cart-item">
                    <img src="${item.image}" alt="${item.name}" class="cart-item-image"
                         onerror="this.src='https://via.placeholder.com/80x80/f9f0f0/c9a0a0?text=DWL'">
                    <div class="cart-item-info">
                        <h6>${item.name}</h6>
                        <span class="cart-item-size">${item.size}</span>
                        <span class="cart-item-price">$${item.price.toFixed(2)}</span>
                    </div>
                    <div class="cart-item-quantity">
                        <button onclick="CartManager.updateQuantity('${item.productId}', -1)">
                            <i class="fas fa-minus"></i>
                        </button>
                        <span>${item.quantity}</span>
                        <button onclick="CartManager.updateQuantity('${item.productId}', 1)">
                            <i class="fas fa-plus"></i>
                        </button>
                    </div>
                    <div class="cart-item-total">
                        $${(item.price * item.quantity).toFixed(2)}
                    </div>
                    <i class="fas fa-trash cart-item-remove" onclick="CartManager.removeFromCart('${item.productId}')"></i>
                </div>
            `).join('');

            const subtotal = document.getElementById('cartSubtotal');
            const shipping = document.getElementById('cartShipping');
            const tax = document.getElementById('cartTax');
            const total = document.getElementById('cartTotal');

            if (subtotal) subtotal.textContent = this.getSubtotal().toFixed(2);
            if (shipping) {
                const shippingCost = this.getShipping();
                shipping.textContent = shippingCost === 0 ? 'FREE' : `$${shippingCost.toFixed(2)}`;
                shipping.className = shippingCost === 0 ? 'free-shipping' : '';
            }
            if (tax) tax.textContent = this.getTax().toFixed(2);
            if (total) total.textContent = this.getTotal().toFixed(2);
        }
    },

    clearCart() {
        Storage.saveCart([]);
        this.updateCartCount();
        this.renderCart();
    },

    showToast(message, type = 'info') {
        const toastElement = document.getElementById('toast');
        const toastMessage = document.getElementById('toastMessage');
        const toastIcon = document.getElementById('toastIcon');
        
        if (toastElement && toastMessage) {
            toastMessage.textContent = message;
            
            if (toastIcon) {
                const icons = {
                    success: 'fa-check-circle',
                    error: 'fa-exclamation-circle',
                    info: 'fa-info-circle',
                    warning: 'fa-exclamation-triangle'
                };
                toastIcon.className = `fas ${icons[type] || icons.info}`;
            }
            
            toastElement.className = `toast toast-${type}`;
            const toast = new bootstrap.Toast(toastElement, { delay: 3000 });
            toast.show();
        }
    }
};
