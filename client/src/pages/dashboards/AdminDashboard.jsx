import { useEffect, useMemo, useState } from 'react';
import { API } from '../../api/api';
import { useToast } from '../../context/ToastContext';
import DashboardLayout, { DataTable, KpiGrid, StatusBadge } from '../../components/dashboard/DashboardLayout';
import ProductsManager from '../../components/dashboard/ProductsManager';
import { normalizeProduct } from '../../utils/helpers';
import { ORDER_STATUSES, ROLES } from '../../utils/roles';

const NAV = [
  { id: 'overview', label: 'Overview', icon: 'fa-chart-line' },
  { id: 'products', label: 'Products', icon: 'fa-box' },
  { id: 'orders', label: 'Orders', icon: 'fa-shopping-cart' },
  { id: 'customers', label: 'Customers', icon: 'fa-users' },
  { id: 'team', label: 'Team & Roles', icon: 'fa-user-shield' },
];

export default function AdminDashboard() {
  const { showToast } = useToast();
  const [panel, setPanel] = useState('overview');
  const [search, setSearch] = useState('');
  const [products, setProducts] = useState([]);
  const [orders, setOrders] = useState([]);
  const [users, setUsers] = useState([]);

  const load = () => {
    Promise.all([API.getProducts(), API.getOrders(), API.getUsers()])
      .then(([p, o, u]) => {
        setProducts(p.map(normalizeProduct).filter(Boolean));
        setOrders(o);
        setUsers(u);
      })
      .catch(console.error);
  };

  useEffect(load, []);

  const revenue = orders.reduce((s, o) => s + (o.total || 0), 0);
  const customers = users.filter((u) => u.role === ROLES.CUSTOMER || !u.role);
  const organizers = users.filter((u) => u.role === ROLES.ORGANIZER);

  const filterText = (text) => !search || text.toLowerCase().includes(search.toLowerCase());

  const filteredOrders = orders.filter((o) => filterText(`${o.id} ${o.customerName} ${o.email}`));
  const filteredCustomers = customers.filter((u) => filterText(`${u.name} ${u.email}`));
  const filteredTeam = users.filter((u) => filterText(`${u.name} ${u.email} ${u.role}`));

  const updateStatus = async (id, status) => {
    await API.updateOrderStatus(id, status);
    setOrders((prev) => prev.map((o) => (o.id == id ? { ...o, status } : o)));
    showToast('Order status updated', 'success');
  };

  const updateUserRole = async (id, role) => {
    const updated = await API.updateUser(id, { role });
    setUsers((prev) => prev.map((u) => (u.id == id ? { ...u, role: updated.role } : u)));
    showToast('User role updated', 'success');
  };

  const titles = {
    overview: 'Admin Dashboard',
    products: 'Product Management',
    orders: 'All Orders',
    customers: 'Customer Management',
    team: 'Team & Roles',
  };

  const subtitles = {
    overview: 'Full overview of store performance and activity',
    products: 'Add, edit, and remove products from the catalog',
    orders: 'Manage and update all customer orders',
    customers: 'View registered customers and their activity',
    team: 'Manage admin and organizer access',
  };

  const recentOrders = useMemo(
    () => [...orders].sort((a, b) => new Date(b.date) - new Date(a.date)).slice(0, 5),
    [orders]
  );

  return (
    <DashboardLayout
      title={titles[panel]}
      subtitle={subtitles[panel]}
      navItems={NAV}
      activePanel={panel}
      onPanelChange={setPanel}
      searchPlaceholder="Search admin panel..."
      onSearch={setSearch}
    >
      {panel === 'overview' && (
        <>
          <KpiGrid
            items={[
              { icon: 'fa-box', iconClass: 'products', label: 'Total Products', value: products.length },
              { icon: 'fa-shopping-cart', iconClass: 'orders', label: 'Total Orders', value: orders.length },
              { icon: 'fa-users', iconClass: 'users', label: 'Customers', value: customers.length },
              { icon: 'fa-dollar-sign', iconClass: 'revenue', label: 'Revenue', value: `$${revenue.toFixed(0)}` },
            ]}
          />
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
                { key: 'customerName', label: 'Customer', render: (r) => r.customerName || r.email },
                { key: 'total', label: 'Total', render: (r) => `$${r.total?.toFixed(2)}` },
                { key: 'status', label: 'Status', render: (r) => <StatusBadge status={r.status} /> },
                { key: 'date', label: 'Date', render: (r) => new Date(r.date).toLocaleDateString() },
              ]}
              rows={recentOrders}
              emptyMessage="No orders yet"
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
            { key: 'total', label: 'Total', render: (r) => `$${r.total?.toFixed(2)}` },
            { key: 'status', label: 'Status', render: (r) => <StatusBadge status={r.status} /> },
            { key: 'date', label: 'Date', render: (r) => new Date(r.date).toLocaleDateString() },
            {
              key: 'actions',
              label: 'Update',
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

      {panel === 'customers' && (
        <DataTable
          columns={[
            { key: 'name', label: 'Name' },
            { key: 'email', label: 'Email' },
            { key: 'createdAt', label: 'Joined', render: (r) => (r.createdAt ? new Date(r.createdAt).toLocaleDateString() : '—') },
            {
              key: 'orders',
              label: 'Orders',
              render: (r) => orders.filter((o) => o.email === r.email).length,
            },
          ]}
          rows={filteredCustomers}
        />
      )}

      {panel === 'team' && (
        <>
          <KpiGrid
            items={[
              { icon: 'fa-user-shield', iconClass: 'products', label: 'Admins', value: users.filter((u) => u.role === ROLES.ADMIN).length },
              { icon: 'fa-user-tie', iconClass: 'orders', label: 'Organizers', value: organizers.length },
              { icon: 'fa-users', iconClass: 'users', label: 'Customers', value: customers.length },
            ]}
          />
          <DataTable
            columns={[
              { key: 'name', label: 'Name' },
              { key: 'email', label: 'Email' },
              {
                key: 'role',
                label: 'Role',
                render: (r) => (
                  <select
                    className="form-select form-select-sm"
                    value={r.role || ROLES.CUSTOMER}
                    onChange={(e) => updateUserRole(r.id, e.target.value)}
                  >
                    <option value={ROLES.ADMIN}>Admin</option>
                    <option value={ROLES.ORGANIZER}>Organizer</option>
                    <option value={ROLES.CUSTOMER}>Customer</option>
                  </select>
                ),
              },
            ]}
            rows={filteredTeam}
          />
        </>
      )}
    </DashboardLayout>
  );
}
