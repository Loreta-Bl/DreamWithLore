import { badgeCssClass, placeholder, renderStars } from '../utils/helpers';
import { useCart } from '../context/CartContext';
import { useToast } from '../context/ToastContext';

function StarRating({ rating, reviews }) {
  const stars = renderStars(rating);
  return (
    <div className="product-rating">
      {stars.map((s, i) => (
        <i
          key={i}
          className={s === 'full' ? 'fas fa-star' : s === 'half' ? 'fas fa-star-half-alt' : 'far fa-star'}
        />
      ))}
      <span className="review-count">({reviews})</span>
    </div>
  );
}

export default function ProductCard({ product, onQuickView, index = 0 }) {
  const { addToCart } = useCart();
  const { showToast } = useToast();
  const discount = product.oldPrice
    ? Math.round((1 - product.price / product.oldPrice) * 100)
    : 0;

  const handleAdd = () => {
    addToCart(product);
    showToast(`${product.name} added to cart!`, 'success');
  };

  return (
    <div
      className="col-lg-3 col-md-6 product-col-refined"
      style={{ animationDelay: `${index * 0.06}s` }}
    >
      <div className="product-card product-card-refined">
        <div className="product-image">
          <img
            src={product.image}
            alt={product.name}
            loading="lazy"
            onError={(e) => { e.target.src = placeholder(product.name); }}
          />
          {product.badge && (
            <span className={`product-badge badge-${badgeCssClass(product.badge)}`}>{product.badge}</span>
          )}
          <div className="product-overlay">
            <button type="button" className="btn-quick-view" onClick={() => onQuickView(product)}>
              <i className="fas fa-eye" /> Quick View
            </button>
          </div>
        </div>
        <div className="product-info">
          <StarRating rating={product.rating} reviews={product.reviews} />
          <h5>{product.name}</h5>
          <p className="product-description">{product.shortDesc}</p>
          <div className="product-meta">
            <span className="product-size">{product.size}</span>
          </div>
          <div className="product-price">
            {product.oldPrice && (
              <span className="old-price">${product.oldPrice.toFixed(2)}</span>
            )}
            <span className="current-price">${product.price.toFixed(2)}</span>
            {product.oldPrice && <span className="discount-badge">-{discount}%</span>}
          </div>
          <button type="button" className="btn btn-add-cart" onClick={handleAdd}>
            <i className="fas fa-shopping-bag" /> Add to Cart
          </button>
        </div>
      </div>
    </div>
  );
}
