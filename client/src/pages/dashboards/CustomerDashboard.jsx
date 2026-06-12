import { useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';
import { useCart } from '../../context/CartContext';
import DashboardLayout, { DataTable, KpiGrid, StatusBadge } from '../../components/dashboard/DashboardLayout';

const NAV = [
  { id: 'overview', label: 'Overview', icon: 'fa-house-user' },
  { id: 'orders', label: 'My Orders', icon: 'fa-shopping-bag' },
  { id: 'profile', label: 'Profile', icon: 'fa-user' },
  { id: 'settings', label: 'Settings', icon: 'fa-cog' },
];

export default function CustomerDashboard() {
  const { user, orders } = useAuth();
  const { cart, cartCount, totals } = useCart();
  const [panel, setPanel] = useState('overview');
  const [search, setSearch] = useState('');

  const filterText = (text) => !search || text.toLowerCase().includes(search.toLowerCase());
  const filteredOrders = orders.filter((o) => filterText(`${o.id} ${o.status}`));

  const totalSpent = useMemo(
    () => orders.reduce((s, o) => s + (o.total || 0), 0),
    [orders]
  );

  const latestOrder = useMemo(
    () => [...orders].sort((a, b) => new Date(b.date) - new Date(a.date))[0],
    [orders]
  );

  const titles = {
    overview: 'My Dashboard',
    orders: 'Order History',
    profile: 'My Profile',
    settings: 'Account Settings',
  };

  const subtitles = {
    overview: `Welcome back, ${user?.name}! Here's your account overview.`,
    orders: 'Track and review all your past orders',
    profile: 'Your personal account information',
    settings: 'Manage your preferences',
  };

  return (
    <DashboardLayout
      title={titles[panel]}
      subtitle={subtitles[panel]}
      navItems={NAV}
      activePanel={panel}
      onPanelChange={setPanel}
      searchPlaceholder="Search your orders..."
      onSearch={setSearch}
    >
      {panel === 'overview' && (
        <>
          <KpiGrid
            items={[
              { icon: 'fa-shopping-bag', iconClass: 'orders', label: 'Total Orders', value: orders.length },
              { icon: 'fa-dollar-sign', iconClass: 'revenue', label: 'Total Spent', value: `$${totalSpent.toFixed(2)}` },
              { icon: 'fa-cart-shopping', iconClass: 'products', label: 'Cart Items', value: cartCount },
              {
                icon: 'fa-truck',
                iconClass: 'users',
                label: 'Latest Order',
                value: latestOrder ? `#${latestOrder.id}` : '—',
              },
            ]}
          />

          <div className="row g-4">
            <div className="col-lg-7">
              <div className="recent-orders-section">
                <div className="section-header">
                  <h2>Recent Orders</h2>
                  <button type="button" className="view-all border-0 bg-transparent" onClick={() => setPanel('orders')}>
                    View all <i className="fas fa-arrow-right" />
                  </button>
                </div>
                <DataTable
                  columns={[
                    { key: 'id', label: 'Order', render: (r) => `#${r.id}` },
                    { key: 'total', label: 'Total', render: (r) => `$${r.total?.toFixed(2)}` },
                    { key: 'status', label: 'Status', render: (r) => <StatusBadge status={r.status} /> },
                    { key: 'date', label: 'Date', render: (r) => new Date(r.date).toLocaleDateString() },
                  ]}
                  rows={[...orders].sort((a, b) => new Date(b.date) - new Date(a.date)).slice(0, 5)}
                  emptyMessage="You haven't placed any orders yet"
                />
              </div>
            </div>
            <div className="col-lg-5">
              <div className="chart-section">
                <h2 className="h5 mb-3">Current Cart</h2>
                {cart.length === 0 ? (
                  <p className="text-muted">Your cart is empty.</p>
                ) : (
                  <>
                    {cart.map((item) => (
                      <div key={item.productId} className="d-flex justify-content-between mb-2">
                        <span>{item.quantity}x {item.name}</span>
                        <span>${(item.price * item.quantity).toFixed(2)}</span>
                      </div>
                    ))}
                    <hr />
                    <div className="d-flex justify-content-between fw-bold">
                      <span>Total</span>
                      <span>${totals.total.toFixed(2)}</span>
                    </div>
                  </>
                )}
                <Link to="/" className="btn btn-primary-custom mt-3 w-100">
                  Continue Shopping
                </Link>
              </div>
            </div>
          </div>
        </>
      )}

      {panel === 'orders' && (
        <DataTable
          columns={[
            { key: 'id', label: 'Order', render: (r) => `#${r.id}` },
            { key: 'items', label: 'Items', render: (r) => r.items?.map((i) => `${i.quantity}x ${i.name}`).join(', ') },
            { key: 'total', label: 'Total', render: (r) => `$${r.total?.toFixed(2)}` },
            { key: 'status', label: 'Status', render: (r) => <StatusBadge status={r.status} /> },
            { key: 'date', label: 'Date', render: (r) => new Date(r.date).toLocaleString() },
          ]}
          rows={filteredOrders.sort((a, b) => new Date(b.date) - new Date(a.date))}
          emptyMessage="No orders found"
        />
      )}

      {panel === 'profile' && (
        <div className="chart-section" style={{ maxWidth: 520 }}>
          <div className="text-center mb-4">
            <div className="user-avatar mx-auto mb-3">
              <i className="fas fa-user fa-2x" />
            </div>
            <h3>{user?.name}</h3>
            <p className="text-muted">{user?.email}</p>
          </div>
          <div className="mb-3">
            <label className="form-label text-muted">Member since</label>
            <p className="mb-0">{user?.createdAt ? new Date(user.createdAt).toLocaleDateString('en-US', { year: 'numeric', month: 'long', day: 'numeric' }) : '—'}</p>
          </div>
          <div className="mb-3">
            <label className="form-label text-muted">Account type</label>
            <p className="mb-0"><span className="badge bg-light text-dark">Customer</span></p>
          </div>
          <div className="mb-0">
            <label className="form-label text-muted">Total orders</label>
            <p className="mb-0">{orders.length}</p>
          </div>
        </div>
      )}

      {panel === 'settings' && (
        <div className="chart-section" style={{ maxWidth: 520 }}>
          <h2 className="h5 mb-3">Preferences</h2>
          <div className="form-check form-switch mb-3">
            <input className="form-check-input" type="checkbox" id="emailNotif" defaultChecked />
            <label className="form-check-label" htmlFor="emailNotif">Email order updates</label>
          </div>
          <div className="form-check form-switch mb-3">
            <input className="form-check-input" type="checkbox" id="promoNotif" defaultChecked />
            <label className="form-check-label" htmlFor="promoNotif">Promotional emails</label>
          </div>
          <p className="text-muted small mb-0">
            Need help? Contact us at <a href="mailto:dreamwithlore@gmail.com">dreamwithlore@gmail.com</a>
          </p>
        </div>
      )}
    </DashboardLayout>
  );
}
