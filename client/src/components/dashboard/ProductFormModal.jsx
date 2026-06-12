import { useEffect, useState } from 'react';
import {
  PRODUCT_BADGES,
  PRODUCT_CATEGORIES,
  formToApiPayload,
  productToForm,
} from '../../utils/productForm';
import { placeholder } from '../../utils/helpers';

export default function ProductFormModal({ show, product, onClose, onSave }) {
  const [form, setForm] = useState(() => productToForm(product));
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    if (show) setForm(productToForm(product));
  }, [show, product]);

  if (!show) return null;

  const isEdit = !!product?.id;
  const set = (key, value) => setForm((prev) => ({ ...prev, [key]: value }));

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!form.name.trim()) return;
    setSaving(true);
    try {
      await onSave(formToApiPayload(form), product?.id);
      onClose();
    } finally {
      setSaving(false);
    }
  };

  const previewImage = form.image.startsWith('/') ? form.image : `/${form.image}`;

  return (
    <div className="modal fade show d-block" tabIndex="-1" style={{ background: 'rgba(0,0,0,0.5)', zIndex: 1050 }}>
      <div className="modal-dialog modal-dialog-centered modal-lg modal-dialog-scrollable">
        <div className="modal-content">
          <div className="modal-header">
            <h5 className="modal-title">{isEdit ? 'Edit Product' : 'Add New Product'}</h5>
            <button type="button" className="btn-close" onClick={onClose} />
          </div>
          <form onSubmit={handleSubmit}>
            <div className="modal-body">
              <div className="row g-3">
                <div className="col-md-8">
                  <label className="form-label">Product Name *</label>
                  <input className="form-control" value={form.name} onChange={(e) => set('name', e.target.value)} required />
                </div>
                <div className="col-md-4">
                  <label className="form-label">Category</label>
                  <select className="form-control" value={form.category} onChange={(e) => set('category', e.target.value)}>
                    {PRODUCT_CATEGORIES.map((c) => (
                      <option key={c} value={c}>{c}</option>
                    ))}
                  </select>
                </div>
                <div className="col-12">
                  <label className="form-label">Description</label>
                  <textarea className="form-control" rows={2} value={form.description} onChange={(e) => set('description', e.target.value)} />
                </div>
                <div className="col-12">
                  <label className="form-label">Short Description</label>
                  <input className="form-control" value={form.shortDesc} onChange={(e) => set('shortDesc', e.target.value)} />
                </div>
                <div className="col-md-4">
                  <label className="form-label">Price ($) *</label>
                  <input type="number" min="0" step="0.01" className="form-control" value={form.price} onChange={(e) => set('price', e.target.value)} required />
                </div>
                <div className="col-md-4">
                  <label className="form-label">Old Price ($)</label>
                  <input type="number" min="0" step="0.01" className="form-control" value={form.oldPrice} onChange={(e) => set('oldPrice', e.target.value)} placeholder="Leave empty if no sale" />
                </div>
                <div className="col-md-4">
                  <label className="form-label">Size</label>
                  <input className="form-control" value={form.size} onChange={(e) => set('size', e.target.value)} placeholder="e.g. 30ml" />
                </div>
                <div className="col-md-6">
                  <label className="form-label">Image Path</label>
                  <input className="form-control" value={form.image} onChange={(e) => set('image', e.target.value)} placeholder="images/product-1.jpg" />
                </div>
                <div className="col-md-3">
                  <label className="form-label">Badge</label>
                  <select className="form-control" value={form.badge} onChange={(e) => set('badge', e.target.value)}>
                    {PRODUCT_BADGES.map((b) => (
                      <option key={b || 'none'} value={b}>{b || 'None'}</option>
                    ))}
                  </select>
                </div>
                <div className="col-md-3">
                  <label className="form-label">In Stock</label>
                  <select className="form-control" value={form.inStock ? 'yes' : 'no'} onChange={(e) => set('inStock', e.target.value === 'yes')}>
                    <option value="yes">Yes</option>
                    <option value="no">No</option>
                  </select>
                </div>
                <div className="col-md-4">
                  <label className="form-label">Rating</label>
                  <input type="number" min="0" max="5" step="0.1" className="form-control" value={form.rating} onChange={(e) => set('rating', e.target.value)} />
                </div>
                <div className="col-md-4">
                  <label className="form-label">Reviews Count</label>
                  <input type="number" min="0" className="form-control" value={form.reviews} onChange={(e) => set('reviews', e.target.value)} />
                </div>
                <div className="col-md-4 d-flex align-items-end">
                  <div className="form-check">
                    <input className="form-check-input" type="checkbox" checked={form.inStock} onChange={(e) => set('inStock', e.target.checked)} id="inStockCheck" />
                    <label className="form-check-label" htmlFor="inStockCheck">Available in store</label>
                  </div>
                </div>
                <div className="col-12">
                  <label className="form-label">Ingredients (comma separated)</label>
                  <input className="form-control" value={form.ingredients} onChange={(e) => set('ingredients', e.target.value)} placeholder="Vitamin C, Hyaluronic Acid" />
                </div>
                <div className="col-12">
                  <img
                    src={previewImage}
                    alt="Preview"
                    className="product-thumb"
                    style={{ width: 80, height: 80 }}
                    onError={(e) => { e.target.src = placeholder(form.name || 'Product'); }}
                  />
                </div>
              </div>
            </div>
            <div className="modal-footer">
              <button type="button" className="btn btn-outline-custom" onClick={onClose}>Cancel</button>
              <button type="submit" className="btn btn-primary-custom" disabled={saving}>
                {saving ? 'Saving...' : isEdit ? 'Update Product' : 'Add Product'}
              </button>
            </div>
          </form>
        </div>
      </div>
    </div>
  );
}

export function openNewProductForm(setEditing, setModalOpen) {
  setEditing(null);
  setModalOpen(true);
}

export function openEditProductForm(product, setEditing, setModalOpen) {
  setEditing(product);
  setModalOpen(true);
}
