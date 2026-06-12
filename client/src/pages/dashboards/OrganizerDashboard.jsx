import { useEffect, useMemo, useState } from 'react';
import { API } from '../../api/api';
import { useToast } from '../../context/ToastContext';
import DashboardLayout, { DataTable, KpiGrid, StatusBadge } from '../../components/dashboard/DashboardLayout';
import ProductsManager from '../../components/dashboard/ProductsManager';
import { normalizeProduct } from '../../utils/helpers';
import { ORDER_STATUSES } from '../../utils/roles';

const NAV = [
  { id: 'overview', label: 'Overview', icon: 'fa-chart-pie' },
  { id: 'products', label: 'Products', icon: 'fa-box' },
  { id: 'orders', label: 'Orders', icon: 'fa-clipboard-list' },
  { id: 'inventory', label: 'Inventory', icon: 'fa-boxes-stacked' },
  { id: 'promotions', label: 'Promotions', icon: 'fa-tags' },
];

export default function OrganizerDashboard() {
  const { showToast } = useToast();
  const [panel, setPanel] = useState('overview');
  const [search, setSearch] = useState('');
  const [products, setProducts] = useState([]);
  const [orders, setOrders] = useState([]);

  useEffect(() => {
    Promise.all([API.getProducts(), API.getOrders()])
      .then(([p, o]) => {
        setProducts(p.map(normalizeProduct).filter(Boolean));
        setOrders(o);
      })
      .catch(console.error);
  }, []);

  const filterText = (text) => !search || text.toLowerCase().includes(search.toLowerCase());

  const pendingOrders = orders.filter((o) => ['pending', 'confirmed', 'processing'].includes(o.status));
  const lowStock = products.filter((p) => !p.inStock);
  const onSale = products.filter((p) => p.oldPrice || p.badge === 'Sale');

  const filteredOrders = orders.filter((o) => filterText(`${o.id} ${o.customerName} ${o.email} ${o.status}`));
  const filteredProducts = products.filter((p) => filterText(`${p.name} ${p.category}`));
  const filteredPromos = onSale.filter((p) => filterText(`${p.name} ${p.badge}`));

  const updateStatus = async (id, status) => {
    await API.updateOrderStatus(id, status);
    setOrders((prev) => prev.map((o) => (o.id == id ? { ...o, status } : o)));
    showToast('Order updated successfully', 'success');
  };

  const toggleStock = async (product) => {
    const updated = await API.updateProduct(product.id, { ...product, inStock: !product.inStock });
    setProducts((prev) => prev.map((p) => (p.id == product.id ? normalizeProduct(updated) : p)));
    showToast(`${product.name} marked as ${updated.inStock ? 'in stock' : 'out of stock'}`, 'info');
  };

  const todayOrders = useMemo(() => {
    const today = new Date().toDateString();
    return orders.filter((o) => new Date(o.date).toDateString() === today);
  }, [orders]);

  const titles = {
    overview: 'Organizer Dashboard',
    products: 'Product Management',
    orders: 'Order Fulfillment',
    inventory: 'Inventory Management',
    promotions: 'Promotions & Sales',
  };

  const subtitles = {
    overview: 'Track daily operations, orders, and stock levels',
    products: 'Add, edit, and remove products from the catalog',
    orders: 'Process and ship customer orders',
    inventory: 'Monitor product availability and stock',
    promotions: 'Manage sale items and promotional products',
  };

  return (
    <DashboardLayout
      title={titles[panel]}
      subtitle={subtitles[panel]}
      navItems={NAV}
      activePanel={panel}
      onPanelChange={setPanel}
      searchPlaceholder="Search orders, products..."
      onSearch={setSearch}
    >
      {panel === 'overview' && (
        <>
          <KpiGrid
            items={[
              { icon: 'fa-clock', iconClass: 'orders', label: 'Pending Orders', value: pendingOrders.length },
              { icon: 'fa-calendar-day', iconClass: 'products', label: "Today's Orders", value: todayOrders.length },
              { icon: 'fa-exclamation-triangle', iconClass: 'users', label: 'Low Stock', value: lowStock.length },
              { icon: 'fa-percent', iconClass: 'revenue', label: 'On Sale', value: onSale.length },
            ]}
          />
          <div className="recent-orders-section">
            <div className="section-header">
              <h2>Orders Needing Action</h2>
            </div>
            <DataTable
              columns={[
                { key: 'id', label: 'Order', render: (r) => `#${r.id}` },
                { key: 'customerName', label: 'Customer', render: (r) => r.customerName || r.email },
                { key: 'total', label: 'Total', render: (r) => `$${r.total?.toFixed(2)}` },
                { key: 'status', label: 'Status', render: (r) => <StatusBadge status={r.status} /> },
              ]}
              rows={pendingOrders.slice(0, 8)}
              emptyMessage="All orders are up to date!"
            />
          </div>
        </>
      )}

      {panel === 'products' && (
        <ProductsManager products={products} setProducts={setProducts} showToast={showToast} searchQuery={search} />
      )}

      {panel === 'orders' && (
        <DataTable
          columns={[
            { key: 'id', label: 'Order', render: (r) => `#${r.id}` },
            { key: 'customerName', label: 'Customer', render: (r) => r.customerName || r.email },
            { key: 'items', label: 'Items', render: (r) => r.items?.length || 0 },
            { key: 'total', label: 'Total', render: (r) => `$${r.total?.toFixed(2)}` },
            { key: 'status', label: 'Status', render: (r) => <StatusBadge status={r.status} /> },
            {
              key: 'actions',
              label: 'Update Status',
              render: (r) => (
                <select className="form-select form-select-sm" value={r.status} onChange={(e) => updateStatus(r.id, e.target.value)}>
                  {ORDER_STATUSES.map((s) => (
                    <option key={s} value={s}>{s}</option>
                  ))}
                </select>
              ),
            },
          ]}
          rows={filteredOrders}
        />
      )}

      {panel === 'inventory' && (
        <DataTable
          columns={[
            { key: 'name', label: 'Product' },
            { key: 'category', label: 'Category' },
            { key: 'price', label: 'Price', render: (r) => `$${r.price.toFixed(2)}` },
            { key: 'inStock', label: 'Status', render: (r) => (r.inStock ? 'In Stock' : 'Out of Stock') },
            {
              key: 'actions',
              label: 'Toggle Stock',
              render: (r) => (
                <button type="button" className="btn-admin-primary btn-sm" onClick={() => toggleStock(r)}>
                  {r.inStock ? 'Mark Out of Stock' : 'Mark In Stock'}
                </button>
              ),
            },
          ]}
          rows={filteredProducts}
        />
      )}

      {panel === 'promotions' && (
        <DataTable
          columns={[
            { key: 'name', label: 'Product' },
            { key: 'badge', label: 'Badge', render: (r) => r.badge || '—' },
            {
              key: 'price',
              label: 'Sale Price',
              render: (r) => (
                <>
                  {r.oldPrice && <span className="text-muted text-decoration-line-through me-2">${r.oldPrice.toFixed(2)}</span>}
                  ${r.price.toFixed(2)}
                </>
              ),
            },
            {
              key: 'discount',
              label: 'Discount',
              render: (r) => (r.oldPrice ? `-${Math.round((1 - r.price / r.oldPrice) * 100)}%` : '—'),
            },
          ]}
          rows={filteredPromos}
          emptyMessage="No promotional products right now"
        />
      )}
    </DashboardLayout>
  );
}
