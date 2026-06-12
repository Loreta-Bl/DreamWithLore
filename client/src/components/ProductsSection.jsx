import { useEffect, useMemo, useState } from 'react';
import { API } from '../api/api';
import { normalizeProduct } from '../utils/helpers';
import ProductCard from './ProductCard';

const CATEGORIES = [
  { id: 'all', label: 'All' },
  { id: 'serum', label: 'Serums' },
  { id: 'moisturizer', label: 'Moisturizers' },
  { id: 'cream', label: 'Creams' },
  { id: 'cleanser', label: 'Cleansers' },
  { id: 'toner', label: 'Toners' },
  { id: 'mask', label: 'Masks' },
  { id: 'lips', label: 'Lips' },
];

export default function ProductsSection({ onQuickView }) {
  const [products, setProducts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [category, setCategory] = useState('all');

  useEffect(() => {
    API.getProducts()
      .then((list) => setProducts(list.map(normalizeProduct).filter(Boolean)))
      .catch(console.error)
      .finally(() => setLoading(false));
  }, []);

  const filtered = useMemo(() => {
    if (category === 'all') return products;
    return products.filter((p) => p.category === category);
  }, [products, category]);

  return (
    <section id="products" className="products-section products-refined">
      <div className="container">
        <h2 className="section-title">Our Bestsellers</h2>
        <p className="section-subtitle">Discover our most-loved skincare essentials</p>

        <div className="category-pills">
          {CATEGORIES.map((cat) => (
            <button
              key={cat.id}
              type="button"
              className={`category-pill${category === cat.id ? ' active' : ''}`}
              onClick={() => setCategory(cat.id)}
            >
              {cat.label}
            </button>
          ))}
        </div>

        {loading ? (
          <p className="text-center products-loading-text">Loading products...</p>
        ) : (
          <div className="row">
            {filtered.map((p, i) => (
              <ProductCard key={p.id} product={p} onQuickView={onQuickView} index={i} />
            ))}
          </div>
        )}

        {!loading && filtered.length === 0 && (
          <p className="text-center text-muted py-5">No products in this category.</p>
        )}
      </div>
    </section>
  );
}
