import { useCart } from '../context/CartContext';
import { useToast } from '../context/ToastContext';
import { placeholder } from '../utils/helpers';

export default function CartModal({ show, onClose, onCheckout }) {
  const { cart, totals, removeFromCart, updateQuantity } = useCart();
  const { showToast } = useToast();

  if (!show) return null;

  const handleRemove = (item) => {
    removeFromCart(item.productId);
    showToast(`${item.name} removed from cart`, 'info');
  };

  return (
    <div className="modal fade show d-block" tabIndex="-1" style={{ background: 'rgba(0,0,0,0.5)' }}>
      <div className="modal-dialog modal-dialog-centered modal-lg">
        <div className="modal-content">
          <div className="modal-header">
            <h5 className="modal-title"><i className="fas fa-shopping-bag" /> Shopping Cart</h5>
            <button type="button" className="btn-close" onClick={onClose} />
          </div>
          <div className="modal-body">
            {cart.length === 0 ? (
              <div className="text-center py-5">
                <i className="fas fa-shopping-bag fa-4x mb-3" style={{ color: '#ddd' }} />
                <h5>Your cart is empty</h5>
                <p className="text-muted">Add some products to get started!</p>
                <button type="button" className="btn btn-primary-custom" onClick={onClose}>Browse Products</button>
              </div>
            ) : (
              <div id="cartItems">
                {cart.map((item) => (
                  <div className="cart-item" key={item.productId}>
                    <img src={item.image} alt={item.name} className="cart-item-image"
                      onError={(e) => { e.target.src = placeholder('DWL'); }} />
                    <div className="cart-item-info">
                      <h6>{item.name}</h6>
                      <span className="cart-item-size">{item.size}</span>
                      <span className="cart-item-price">${item.price.toFixed(2)}</span>
                    </div>
                    <div className="cart-item-quantity">
                      <button type="button" onClick={() => updateQuantity(item.productId, -1)}>
                        <i className="fas fa-minus" />
                      </button>
                      <span>{item.quantity}</span>
                      <button type="button" onClick={() => updateQuantity(item.productId, 1)}>
                        <i className="fas fa-plus" />
                      </button>
                    </div>
                    <div className="cart-item-total">${(item.price * item.quantity).toFixed(2)}</div>
                    <i className="fas fa-trash cart-item-remove" onClick={() => handleRemove(item)} />
                  </div>
                ))}
              </div>
            )}
          </div>
          {cart.length > 0 && (
            <div className="modal-footer cart-footer-details">
              <div className="cart-summary">
                <div className="summary-row"><span>Subtotal</span><span>${totals.subtotal.toFixed(2)}</span></div>
                <div className="summary-row">
                  <span>Shipping</span>
                  <span className={totals.shipping === 0 ? 'free-shipping' : ''}>
                    {totals.shipping === 0 ? 'FREE' : `$${totals.shipping.toFixed(2)}`}
                  </span>
                </div>
                <div className="summary-row"><span>Tax (8%)</span><span>${totals.tax.toFixed(2)}</span></div>
                <div className="summary-row total"><strong>Total</strong><strong>${totals.total.toFixed(2)}</strong></div>
                <p className="free-shipping-note"><i className="fas fa-truck" /> Free shipping on orders over $50!</p>
              </div>
              <button type="button" className="btn btn-primary-custom btn-checkout" onClick={onCheckout}>
                Proceed to Checkout <i className="fas fa-arrow-right" />
              </button>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
