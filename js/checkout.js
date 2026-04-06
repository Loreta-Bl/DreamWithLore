// ============================================
// CHECKOUT.JS - Checkout Process
// Orders saved to JSON Server Database
// Email sent via EmailJS
// ============================================

// EmailJS Configuration
const EMAIL_CONFIG = {
    publicKey: 'YOUR_PUBLIC_KEY',
    serviceId: 'YOUR_SERVICE_ID',
    templateId: 'YOUR_TEMPLATE_ID',
    ownerEmail: 'loretabilalli8@gmail.com'
};

// Initialize EmailJS
function initEmailJS() {
    if (typeof emailjs !== 'undefined') {
        emailjs.init(EMAIL_CONFIG.publicKey);
        console.log('✅ EmailJS initialized');
    }
}

// Send order confirmation email
async function sendOrderEmail(order) {
    if (typeof emailjs === 'undefined') {
        console.warn('EmailJS not loaded');
        return false;
    }

    const itemsList = order.items.map(item => 
        `• ${item.quantity}x ${item.name} - $${(item.price * item.quantity).toFixed(2)}`
    ).join('\n');

    const templateParams = {
        to_email: EMAIL_CONFIG.ownerEmail,
        customer_name: order.customerName,
        customer_email: order.email,
        customer_phone: order.shipping.phone,
        order_id: order.id,
        order_date: new Date(order.date).toLocaleString('en-US'),
        items_list: itemsList,
        subtotal: `$${order.subtotal.toFixed(2)}`,
        shipping_cost: order.shippingCost === 0 ? 'FREE' : `$${order.shippingCost.toFixed(2)}`,
        tax: `$${order.tax.toFixed(2)}`,
        total: `$${order.total.toFixed(2)}`,
        shipping_address: `${order.shipping.address}, ${order.shipping.city}, ${order.shipping.state} ${order.shipping.zip}, ${order.shipping.country}`,
        payment_method: order.payment.method === 'card' ? `Card **** ${order.payment.cardLast4}` : 'PayPal'
    };

    try {
        const response = await emailjs.send(
            EMAIL_CONFIG.serviceId,
            EMAIL_CONFIG.templateId,
            templateParams
        );
        console.log('✅ Email sent successfully:', response);
        return true;
    } catch (error) {
        console.error('❌ Email sending failed:', error);
        return false;
    }
}

const CheckoutManager = {
    currentStep: 1,
    orderData: {
        shipping: {},
        payment: {}
    },

    init() {
        this.setupEventListeners();
    },

    setupEventListeners() {
        const checkoutBtn = document.getElementById('checkoutBtn');
        if (checkoutBtn) {
            checkoutBtn.addEventListener('click', () => this.openCheckout());
        }

        document.querySelectorAll('.checkout-step-btn').forEach(btn => {
            btn.addEventListener('click', (e) => {
                const step = parseInt(e.target.dataset.step);
                this.goToStep(step);
            });
        });

        document.querySelectorAll('input[name="paymentMethod"]').forEach(radio => {
            radio.addEventListener('change', (e) => {
                this.togglePaymentForm(e.target.value);
            });
        });
    },

    openCheckout() {
        const cart = Storage.getCart();
        if (cart.length === 0) {
            CartManager.showToast('Your cart is empty!', 'warning');
            return;
        }

        const currentUser = Storage.getCurrentUser();
        if (!currentUser) {
            CartManager.showToast('Please sign in to checkout!', 'warning');
            
            const cartModal = bootstrap.Modal.getInstance(document.getElementById('cartModal'));
            if (cartModal) cartModal.hide();
            
            setTimeout(() => {
                const authModal = new bootstrap.Modal(document.getElementById('authModal'));
                authModal.show();
            }, 300);
            return;
        }

        const cartModal = bootstrap.Modal.getInstance(document.getElementById('cartModal'));
        if (cartModal) cartModal.hide();

        this.currentStep = 1;
        this.updateStepIndicator();
        this.renderOrderSummary();
        this.prefillUserData();

        setTimeout(() => {
            const checkoutModal = new bootstrap.Modal(document.getElementById('checkoutModal'));
            checkoutModal.show();
        }, 300);
    },

    prefillUserData() {
        const user = Storage.getCurrentUser();
        if (user) {
            const nameField = document.getElementById('shippingName');
            const emailField = document.getElementById('shippingEmail');
            if (nameField && user.name) nameField.value = user.name;
            if (emailField && user.email) emailField.value = user.email;
        }
    },

    renderOrderSummary() {
        const cart = Storage.getCart();
        const summaryItems = document.getElementById('checkoutSummaryItems');

        if (summaryItems) {
            summaryItems.innerHTML = cart.map(item => `
                <div class="summary-item">
                    <img src="${item.image}" alt="${item.name}"
                         onerror="this.src='https://via.placeholder.com/50x50/f9f0f0/c9a0a0?text=DWL'">
                    <div class="summary-item-info">
                        <span class="summary-item-name">${item.name}</span>
                        <span class="summary-item-qty">Qty: ${item.quantity}</span>
                    </div>
                    <span class="summary-item-price">$${(item.price * item.quantity).toFixed(2)}</span>
                </div>
            `).join('');
        }

        const subtotal = CartManager.getSubtotal();
        const shipping = CartManager.getShipping();
        const tax = CartManager.getTax();
        const total = CartManager.getTotal();

        const el = (id) => document.getElementById(id);
        if (el('summarySubtotal')) el('summarySubtotal').textContent = `$${subtotal.toFixed(2)}`;
        if (el('summaryShipping')) el('summaryShipping').textContent = shipping === 0 ? 'FREE' : `$${shipping.toFixed(2)}`;
        if (el('summaryTax')) el('summaryTax').textContent = `$${tax.toFixed(2)}`;
        if (el('summaryTotal')) el('summaryTotal').textContent = `$${total.toFixed(2)}`;
    },

    goToStep(step) {
        if (step < 1 || step > 4) return;

        if (step > this.currentStep) {
            if (!this.validateStep(this.currentStep)) return;
        }

        this.currentStep = step;
        this.updateStepIndicator();
        this.showStepContent(step);

        if (step === 3) {
            this.renderReviewStep();
        }
    },

    validateStep(step) {
        if (step === 1) {
            return this.validateShipping();
        } else if (step === 2) {
            return this.validatePayment();
        }
        return true;
    },

    validateShipping() {
        const fields = ['shippingName', 'shippingEmail', 'shippingPhone', 
                        'shippingAddress', 'shippingCity', 'shippingState', 
                        'shippingZip', 'shippingCountry'];
        
        let isValid = true;

        fields.forEach(fieldId => {
            const field = document.getElementById(fieldId);
            if (!field || !field.value.trim()) {
                isValid = false;
                if (field) field.classList.add('is-invalid');
            } else {
                if (field) field.classList.remove('is-invalid');
            }
        });

        const email = document.getElementById('shippingEmail');
        if (email && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.value)) {
            email.classList.add('is-invalid');
            isValid = false;
        }

        if (!isValid) {
            CartManager.showToast('Please fill in all required fields!', 'error');
        } else {
            this.saveShippingData();
        }

        return isValid;
    },

    validatePayment() {
        const method = document.querySelector('input[name="paymentMethod"]:checked');
        if (!method) {
            CartManager.showToast('Please select a payment method!', 'error');
            return false;
        }

        if (method.value === 'card') {
            const cardNumber = document.getElementById('cardNumber');
            const cardExpiry = document.getElementById('cardExpiry');
            const cardCvc = document.getElementById('cardCvc');
            const cardName = document.getElementById('cardName');

            let valid = true;

            [cardNumber, cardExpiry, cardCvc, cardName].forEach(field => {
                if (field) field.classList.remove('is-invalid');
            });

            if (!cardNumber || !cardNumber.value.replace(/\s/g, '').match(/^\d{16}$/)) {
                if (cardNumber) cardNumber.classList.add('is-invalid');
                valid = false;
            }

            if (!cardExpiry || !cardExpiry.value.match(/^\d{2}\/\d{2}$/)) {
                if (cardExpiry) cardExpiry.classList.add('is-invalid');
                valid = false;
            }

            if (!cardCvc || !cardCvc.value.match(/^\d{3,4}$/)) {
                if (cardCvc) cardCvc.classList.add('is-invalid');
                valid = false;
            }

            if (!cardName || !cardName.value.trim()) {
                if (cardName) cardName.classList.add('is-invalid');
                valid = false;
            }

            if (!valid) {
                CartManager.showToast('Please enter valid card details!', 'error');
                return false;
            }
        }

        this.savePaymentData();
        return true;
    },

    saveShippingData() {
        this.orderData.shipping = {
            name: document.getElementById('shippingName').value,
            email: document.getElementById('shippingEmail').value,
            phone: document.getElementById('shippingPhone').value,
            address: document.getElementById('shippingAddress').value,
            apartment: document.getElementById('shippingApartment')?.value || '',
            city: document.getElementById('shippingCity').value,
            state: document.getElementById('shippingState').value,
            zip: document.getElementById('shippingZip').value,
            country: document.getElementById('shippingCountry').value
        };
    },

    savePaymentData() {
        const method = document.querySelector('input[name="paymentMethod"]:checked');
        this.orderData.payment = {
            method: method.value,
            cardLast4: method.value === 'card' ? 
                document.getElementById('cardNumber').value.slice(-4) : null
        };
    },

    togglePaymentForm(method) {
        document.getElementById('cardPaymentForm').style.display = 
            method === 'card' ? 'block' : 'none';
        document.getElementById('paypalInfo').style.display = 
            method === 'paypal' ? 'block' : 'none';
    },

    updateStepIndicator() {
        document.querySelectorAll('.checkout-step').forEach((step, index) => {
            const num = index + 1;
            step.classList.remove('active', 'completed');
            if (num === this.currentStep) {
                step.classList.add('active');
            } else if (num < this.currentStep) {
                step.classList.add('completed');
            }
        });
    },

    showStepContent(step) {
        document.querySelectorAll('.checkout-step-content').forEach(content => {
            content.style.display = 'none';
        });
        const stepContent = document.getElementById(`checkoutStep${step}`);
        if (stepContent) stepContent.style.display = 'block';
    },

    renderReviewStep() {
        const s = this.orderData.shipping;
        const p = this.orderData.payment;

        const reviewShipping = document.getElementById('reviewShipping');
        if (reviewShipping) {
            reviewShipping.innerHTML = `
                <p><strong>${s.name}</strong></p>
                <p>${s.address}${s.apartment ? ', ' + s.apartment : ''}</p>
                <p>${s.city}, ${s.state} ${s.zip}</p>
                <p>${s.country}</p>
                <p><i class="fas fa-phone"></i> ${s.phone}</p>
                <p><i class="fas fa-envelope"></i> ${s.email}</p>
            `;
        }

        const reviewPayment = document.getElementById('reviewPayment');
        if (reviewPayment) {
            if (p.method === 'card') {
                reviewPayment.innerHTML = `<p><i class="fas fa-credit-card"></i> Card **** ${p.cardLast4}</p>`;
            } else {
                reviewPayment.innerHTML = `<p><i class="fab fa-paypal"></i> PayPal</p>`;
            }
        }

        const reviewItems = document.getElementById('reviewItems');
        if (reviewItems) {
            const cart = Storage.getCart();
            reviewItems.innerHTML = cart.map(item => `
                <div class="review-item">
                    <span>${item.quantity}x ${item.name}</span>
                    <span>$${(item.price * item.quantity).toFixed(2)}</span>
                </div>
            `).join('') + `
                <hr>
                <div class="review-item">
                    <span>Subtotal</span>
                    <span>$${CartManager.getSubtotal().toFixed(2)}</span>
                </div>
                <div class="review-item">
                    <span>Shipping</span>
                    <span>${CartManager.getShipping() === 0 ? 'FREE' : '$' + CartManager.getShipping().toFixed(2)}</span>
                </div>
                <div class="review-item">
                    <span>Tax</span>
                    <span>$${CartManager.getTax().toFixed(2)}</span>
                </div>
                <div class="review-item total">
                    <strong>TOTAL</strong>
                    <strong>$${CartManager.getTotal().toFixed(2)}</strong>
                </div>
            `;
        }
    },

    async processPayment() {
        const btn = document.getElementById('placeOrderBtn');
        const originalText = btn.innerHTML;
        btn.innerHTML = '<i class="fas fa-spinner fa-spin"></i> Processing...';
        btn.disabled = true;

        setTimeout(async () => {
            await this.completeOrder();
            btn.innerHTML = originalText;
            btn.disabled = false;
        }, 2000);
    },

    async completeOrder() {
        const cart = Storage.getCart();
        
        const order = {
            date: new Date().toISOString(),
            email: this.orderData.shipping.email,
            customerName: this.orderData.shipping.name,
            items: cart,
            shipping: this.orderData.shipping,
            payment: {
                method: this.orderData.payment.method,
                cardLast4: this.orderData.payment.cardLast4
            },
            subtotal: CartManager.getSubtotal(),
            shippingCost: CartManager.getShipping(),
            tax: CartManager.getTax(),
            total: CartManager.getTotal(),
            status: 'confirmed'
        };

        const savedOrder = await API.createOrder(order);

        if (savedOrder) {
            const emailSent = await sendOrderEmail(savedOrder);
            if (emailSent) {
                console.log('📧 Email notification sent to:', EMAIL_CONFIG.ownerEmail);
            }

            CartManager.clearCart();
            this.goToStep(4);
            this.showOrderConfirmation(savedOrder);

            CartManager.showToast('Order placed successfully!', 'success');
        } else {
            CartManager.showToast('Error saving order. Please try again.', 'error');
        }
    },

    showOrderConfirmation(order) {
        const confirmation = document.getElementById('orderConfirmation');
        const orderDate = new Date(order.date).toLocaleString('en-US', {
            year: 'numeric',
            month: 'long',
            day: 'numeric',
            hour: '2-digit',
            minute: '2-digit'
        });

        if (confirmation) {
            confirmation.innerHTML = `
                <div class="order-success">
                    <div class="success-icon">
                        <i class="fas fa-check-circle"></i>
                    </div>
                    <h3>Thank you for your order!</h3>
                    <p class="order-number">Order #${order.id}</p>
                    
                    <div class="customer-info-box">
                        <h5><i class="fas fa-user"></i> Ordered by:</h5>
                        <p class="customer-name-large">${order.shipping.name}</p>
                        <p class="customer-details">
                            <i class="fas fa-envelope"></i> ${order.shipping.email}<br>
                            <i class="fas fa-phone"></i> ${order.shipping.phone}
                        </p>
                        <p class="order-date"><i class="fas fa-calendar"></i> ${orderDate}</p>
                    </div>

                    <div class="order-summary-final">
                        <h5><i class="fas fa-shopping-bag"></i> Items Ordered</h5>
                        ${order.items.map(item => `
                            <div class="summary-row">
                                <span>${item.quantity}x ${item.name}</span>
                                <span>$${(item.price * item.quantity).toFixed(2)}</span>
                            </div>
                        `).join('')}
                        <hr>
                        <div class="summary-row">
                            <span>Subtotal</span>
                            <span>$${order.subtotal.toFixed(2)}</span>
                        </div>
                        <div class="summary-row">
                            <span>Shipping</span>
                            <span>${order.shippingCost === 0 ? 'FREE' : '$' + order.shippingCost.toFixed(2)}</span>
                        </div>
                        <div class="summary-row">
                            <span>Tax</span>
                            <span>$${order.tax.toFixed(2)}</span>
                        </div>
                        <div class="summary-row total">
                            <strong>TOTAL</strong>
                            <strong>$${order.total.toFixed(2)}</strong>
                        </div>
                    </div>

                    <div class="shipping-info-final">
                        <h5><i class="fas fa-truck"></i> Shipping Address</h5>
                        <p>
                            <strong>${order.shipping.name}</strong><br>
                            ${order.shipping.address}${order.shipping.apartment ? ', ' + order.shipping.apartment : ''}<br>
                            ${order.shipping.city}, ${order.shipping.state} ${order.shipping.zip}<br>
                            ${order.shipping.country}
                        </p>
                    </div>

                    <div class="payment-info-final">
                        <h5><i class="fas fa-credit-card"></i> Payment</h5>
                        <p>${order.payment.method === 'card' ? 'Card **** ' + order.payment.cardLast4 : 'PayPal'}</p>
                    </div>

                    <div class="order-note">
                        <p><i class="fas fa-info-circle"></i> You will be contacted for delivery confirmation.</p>
                    </div>

                    <div class="order-actions mt-4">
                        <button class="btn btn-primary-custom" onclick="CheckoutManager.closeCheckout()">
                            <i class="fas fa-shopping-bag"></i> Continue Shopping
                        </button>
                    </div>
                </div>
            `;
        }
    },

    closeCheckout() {
        const modal = bootstrap.Modal.getInstance(document.getElementById('checkoutModal'));
        if (modal) modal.hide();
        
        this.resetForms();
        this.currentStep = 1;
        this.orderData = { shipping: {}, payment: {} };
    },

    resetForms() {
        const shippingFields = ['shippingName', 'shippingEmail', 'shippingPhone', 
                                'shippingAddress', 'shippingApartment', 'shippingCity', 
                                'shippingState', 'shippingZip', 'shippingCountry'];
        shippingFields.forEach(id => {
            const field = document.getElementById(id);
            if (field) {
                field.value = '';
                field.classList.remove('is-invalid');
            }
        });

        const paymentFields = ['cardName', 'cardNumber', 'cardExpiry', 'cardCvc'];
        paymentFields.forEach(id => {
            const field = document.getElementById(id);
            if (field) {
                field.value = '';
                field.classList.remove('is-invalid');
            }
        });
    }
};

function formatCardNumber(input) {
    let value = input.value.replace(/\s/g, '').replace(/\D/g, '');
    let formatted = '';
    for (let i = 0; i < value.length && i < 16; i++) {
        if (i > 0 && i % 4 === 0) formatted += ' ';
        formatted += value[i];
    }
    input.value = formatted;
}

function formatExpiry(input) {
    let value = input.value.replace(/\D/g, '');
    if (value.length >= 2) {
        value = value.substring(0, 2) + '/' + value.substring(2, 4);
    }
    input.value = value;
}
