import { useState } from 'react';
import { badgeCssClass, placeholder, renderStars } from '../utils/helpers';
import { useCart } from '../context/CartContext';
import { useToast } from '../context/ToastContext';

export default function QuickViewModal({ product, onClose }) {
  const [qty, setQty] = useState(1);
  const { addToCart } = useCart();
  const { showToast } = useToast();

  if (!product) return null;

  const stars = renderStars(product.rating);

  const handleAdd = () => {
    addToCart(product, qty);
    showToast(`${qty}x ${product.name} added to cart!`, 'success');
    onClose();
  };

  return (
    <div className="modal fade show d-block" tabIndex="-1" style={{ background: 'rgba(0,0,0,0.5)' }}>
      <div className="modal-dialog modal-dialog-centered modal-xl">
        <div className="modal-content">
          <div className="modal-header">
            <h5 className="modal-title">Quick View</h5>
            <button type="button" className="btn-close" onClick={onClose} />
          </div>
          <div className="modal-body">
            <div className="row">
              <div className="col-md-6">
                <div className="quick-view-image">
                  <img src={product.image} alt={product.name}
                    onError={(e) => { e.target.src = placeholder(product.name); }} />
                  {product.badge && (
                    <span className={`product-badge badge-${badgeCssClass(product.badge)}`}>{product.badge}</span>
                  )}
                </div>
              </div>
              <div className="col-md-6">
                <div className="quick-view-info">
                  <div className="product-rating mb-2">
                    {stars.map((s, i) => (
                      <i key={i} className={s === 'full' ? 'fas fa-star' : s === 'half' ? 'fas fa-star-half-alt' : 'far fa-star'} />
                    ))}
                    <span className="review-count">({product.reviews} reviews)</span>
                  </div>
                  <h3>{product.name}</h3>
                  <p className="product-full-desc">{product.description}</p>
                  <div className="product-details">
                    <p><strong>Size:</strong> {product.size}</p>
                    <p><strong>Category:</strong> {product.category}</p>
                  </div>
                  <div className="product-ingredients">
                    <strong>Key Ingredients:</strong>
                    <div className="ingredients-list">
                      {product.ingredients.map((ing) => (
                        <span key={ing} className="ingredient-tag">{ing}</span>
                      ))}
                    </div>
                  </div>
                  <div className="product-price-large">
                    {product.oldPrice && <span className="old-price">${product.oldPrice.toFixed(2)}</span>}
                    <span className="current-price">${product.price.toFixed(2)}</span>
                  </div>
                  <div className="quick-view-actions">
                    <div className="quantity-selector">
                      <button type="button" onClick={() => setQty((q) => Math.max(1, q - 1))}>-</button>
                      <input type="number" value={qty} readOnly min="1" max="10" />
                      <button type="button" onClick={() => setQty((q) => Math.min(10, q + 1))}>+</button>
                    </div>
                    <button type="button" className="btn btn-add-cart-large" onClick={handleAdd}>
                      <i className="fas fa-shopping-bag" /> Add to Cart
                    </button>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
