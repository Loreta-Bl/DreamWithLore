import { useState } from 'react';
import { API } from '../api/api';
import { useAuth } from '../context/AuthContext';
import { useCart } from '../context/CartContext';
import { useToast } from '../context/ToastContext';

export default function CheckoutModal({ show, onClose }) {
  const { cart, totals, clearCart } = useCart();
  const { user } = useAuth();
  const { showToast } = useToast();
  const [step, setStep] = useState(1);
  const [done, setDone] = useState(false);
  const [orderId, setOrderId] = useState(null);
  const [shipping, setShipping] = useState({
    name: user?.name || '',
    email: user?.email || '',
    phone: '',
    address: '',
    city: '',
    state: '',
    zip: '',
    country: 'United States',
  });
  const [payment, setPayment] = useState({ method: 'card', cardName: '', cardNumber: '', cardExpiry: '', cardCvc: '' });

  if (!show) return null;

  const placeOrder = async () => {
    const order = {
      email: shipping.email,
      customerName: shipping.name,
      items: cart,
      subtotal: totals.subtotal,
      shippingCost: totals.shipping,
      tax: totals.tax,
      total: totals.total,
      shipping,
      payment: {
        method: payment.method,
        cardLast4: payment.cardNumber.slice(-4) || '****',
      },
      status: 'confirmed',
    };
    const saved = await API.createOrder(order);
    if (saved) {
      setOrderId(saved.id);
      setDone(true);
      setStep(4);
      clearCart();
      showToast('Order placed successfully!', 'success');
    } else {
      showToast('Order failed. Please try again.', 'error');
    }
  };

  const close = () => {
    setStep(1);
    setDone(false);
    setOrderId(null);
    onClose();
  };

  return (
    <div className="modal fade show d-block" tabIndex="-1" style={{ background: 'rgba(0,0,0,0.5)' }}>
      <div className="modal-dialog modal-dialog-centered modal-xl">
        <div className="modal-content">
          <div className="modal-header">
            <h5 className="modal-title"><i className="fas fa-lock" /> Secure Checkout</h5>
            <button type="button" className="btn-close" onClick={close} />
          </div>
          <div className="modal-body checkout-body">
            <div className="checkout-steps-indicator">
              {['Shipping', 'Payment', 'Review', 'Complete'].map((label, i) => (
                <div key={label} className={`checkout-step${step === i + 1 ? ' active' : ''}${step > i + 1 ? ' completed' : ''}`}>
                  <span className="step-number">{i + 1}</span>
                  <span className="step-label">{label}</span>
                </div>
              ))}
            </div>

            <div className="row">
              <div className="col-lg-7">
                {step === 1 && (
                  <div className="checkout-step-content">
                    <h4>Shipping Information</h4>
                    {Object.entries({ name: 'Full Name', email: 'Email', phone: 'Phone', address: 'Street Address', city: 'City', state: 'State', zip: 'ZIP Code' }).map(([key, label]) => (
                      <div className="mb-3" key={key}>
                        <label className="form-label">{label}</label>
                        <input className="form-control" value={shipping[key]} onChange={(e) => setShipping({ ...shipping, [key]: e.target.value })} required />
                      </div>
                    ))}
                    <div className="mb-3">
                      <label className="form-label">Country</label>
                      <select className="form-control" value={shipping.country} onChange={(e) => setShipping({ ...shipping, country: e.target.value })}>
                        {['United States', 'Canada', 'United Kingdom', 'Kosovo', 'Albania'].map((c) => <option key={c}>{c}</option>)}
                      </select>
                    </div>
                    <div className="checkout-nav">
                      <button type="button" className="btn btn-outline-custom" onClick={close}>Back to Cart</button>
                      <button type="button" className="btn btn-primary-custom" onClick={() => setStep(2)}>Continue to Payment</button>
                    </div>
                  </div>
                )}

                {step === 2 && (
                  <div className="checkout-step-content">
                    <h4>Payment Method</h4>
                    <div className="mb-3">
                      <label><input type="radio" checked={payment.method === 'card'} onChange={() => setPayment({ ...payment, method: 'card' })} /> Credit / Debit Card</label>
                      {' '}
                      <label><input type="radio" checked={payment.method === 'paypal'} onChange={() => setPayment({ ...payment, method: 'paypal' })} /> PayPal</label>
                    </div>
                    {payment.method === 'card' && (
                      <div className="card-form">
                        {['cardName', 'cardNumber', 'cardExpiry', 'cardCvc'].map((field) => (
                          <div className="mb-3" key={field}>
                            <label className="form-label">{field.replace('card', '').replace(/([A-Z])/g, ' $1')}</label>
                            <input className="form-control" value={payment[field]} onChange={(e) => setPayment({ ...payment, [field]: e.target.value })} />
                          </div>
                        ))}
                      </div>
                    )}
                    <div className="checkout-nav">
                      <button type="button" className="btn btn-outline-custom" onClick={() => setStep(1)}>Back</button>
                      <button type="button" className="btn btn-primary-custom" onClick={() => setStep(3)}>Review Order</button>
                    </div>
                  </div>
                )}

                {step === 3 && (
                  <div className="checkout-step-content">
                    <h4>Review Your Order</h4>
                    <div className="review-section">
                      <p><strong>Ship to:</strong> {shipping.name}, {shipping.address}, {shipping.city}</p>
                      <p><strong>Payment:</strong> {payment.method === 'card' ? 'Card' : 'PayPal'}</p>
                      {cart.map((item) => (
                        <p key={item.productId}>{item.quantity}x {item.name} — ${(item.price * item.quantity).toFixed(2)}</p>
                      ))}
                    </div>
                    <div className="checkout-nav">
                      <button type="button" className="btn btn-outline-custom" onClick={() => setStep(2)}>Back</button>
                      <button type="button" className="btn btn-primary-custom btn-place-order" onClick={placeOrder}>
                        <i className="fas fa-lock" /> Place Order
                      </button>
                    </div>
                  </div>
                )}

                {step === 4 && done && (
                  <div className="checkout-step-content text-center py-5">
                    <i className="fas fa-check-circle fa-4x mb-3" style={{ color: '#a67c7c' }} />
                    <h3>Thank You!</h3>
                    <p>Your order #{orderId} has been placed.</p>
                    <button type="button" className="btn btn-primary-custom mt-3" onClick={close}>Continue Shopping</button>
                  </div>
                )}
              </div>

              <div className="col-lg-5">
                <div className="checkout-summary">
                  <h5>Order Summary</h5>
                  {cart.map((item) => (
                    <div key={item.productId} className="summary-row">
                      <span>{item.quantity}x {item.name}</span>
                      <span>${(item.price * item.quantity).toFixed(2)}</span>
                    </div>
                  ))}
                  <hr />
                  <div className="summary-row"><span>Subtotal</span><span>${totals.subtotal.toFixed(2)}</span></div>
                  <div className="summary-row"><span>Shipping</span><span>{totals.shipping === 0 ? 'FREE' : `$${totals.shipping.toFixed(2)}`}</span></div>
                  <div className="summary-row"><span>Tax</span><span>${totals.tax.toFixed(2)}</span></div>
                  <div className="summary-row total"><strong>Total</strong><strong>${totals.total.toFixed(2)}</strong></div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
