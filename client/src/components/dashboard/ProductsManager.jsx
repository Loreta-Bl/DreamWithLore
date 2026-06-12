import { useState } from 'react';
import { API } from '../../api/api';
import { normalizeProduct, placeholder } from '../../utils/helpers';
import { DataTable } from './DashboardLayout';
import ProductFormModal from './ProductFormModal';

export default function ProductsManager({ products, setProducts, showToast, searchQuery = '' }) {
  const [modalOpen, setModalOpen] = useState(false);
  const [editing, setEditing] = useState(null);

  const q = searchQuery.trim().toLowerCase();
  const visible = q
    ? products.filter((p) => `${p.name} ${p.category} ${p.badge}`.toLowerCase().includes(q))
    : products;

  const openAdd = () => {
    setEditing(null);
    setModalOpen(true);
  };

  const openEdit = (product) => {
    setEditing(product);
    setModalOpen(true);
  };

  const closeModal = () => {
    setModalOpen(false);
    setEditing(null);
  };

  const handleSave = async (payload, id) => {
    if (id) {
      const updated = await API.updateProduct(id, { ...payload, id: String(id) });
      const normalized = normalizeProduct(updated);
      setProducts((prev) => prev.map((p) => (p.id == id ? normalized : p)));
      showToast('Product updated successfully', 'success');
    } else {
      const created = await API.addProduct(payload);
      const normalized = normalizeProduct(created);
      setProducts((prev) => [...prev, normalized]);
      showToast('Product added successfully', 'success');
    }
  };

  const deleteProduct = async (id) => {
    if (!confirm('Delete this product permanently?')) return;
    const ok = await API.deleteProduct(id);
    if (ok) {
      setProducts((prev) => prev.filter((p) => p.id != id));
      showToast('Product deleted', 'info');
    } else {
      showToast('Failed to delete product', 'error');
    }
  };

  return (
    <>
      <div className="panel-header">
        <p className="text-muted mb-0">Add, edit, or remove products from the catalog</p>
        <button type="button" className="btn-admin-primary" onClick={openAdd}>
          <i className="fas fa-plus" /> Add Product
        </button>
      </div>

      <DataTable
        columns={[
          {
            key: 'image',
            label: '',
            render: (r) => (
              <img
                src={r.image}
                alt={r.name}
                className="product-thumb"
                onError={(e) => { e.target.src = placeholder(r.name); }}
              />
            ),
          },
          { key: 'name', label: 'Product' },
          { key: 'category', label: 'Category' },
          { key: 'price', label: 'Price', render: (r) => `$${r.price.toFixed(2)}` },
          { key: 'badge', label: 'Badge', render: (r) => r.badge || '—' },
          { key: 'inStock', label: 'Stock', render: (r) => (r.inStock ? 'In Stock' : 'Out of Stock') },
          {
            key: 'actions',
            label: 'Actions',
            render: (r) => (
              <div className="d-flex gap-2">
                <button type="button" className="btn btn-sm btn-outline-custom" onClick={() => openEdit(r)}>
                  <i className="fas fa-pen" /> Edit
                </button>
                <button type="button" className="btn btn-sm btn-outline-danger" onClick={() => deleteProduct(r.id)}>
                  <i className="fas fa-trash" /> Delete
                </button>
              </div>
            ),
          },
        ]}
        rows={visible}
        emptyMessage="No products yet. Click Add Product to create one."
      />

      {modalOpen && (
        <ProductFormModal
          show={modalOpen}
          product={editing}
          onClose={closeModal}
          onSave={handleSave}
        />
      )}
    </>
  );
}
