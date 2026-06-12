import { Link } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';
import { roleLabel } from '../../utils/roles';

export default function DashboardLayout({
  title,
  subtitle,
  navItems,
  activePanel,
  onPanelChange,
  searchPlaceholder = 'Search...',
  onSearch,
  children,
}) {
  const { user, role, logout } = useAuth();

  return (
    <div className="admin-body">
      <aside className="admin-sidebar">
        <div className="sidebar-brand">
          <Link to="/">DreamWithLore</Link>
        </div>
        <nav className="sidebar-nav">
          {navItems.map((item) => (
            <button
              key={item.id}
              type="button"
              className={`nav-item${activePanel === item.id ? ' active' : ''}`}
              onClick={() => onPanelChange(item.id)}
            >
              <i className={`fas ${item.icon}`} />
              <span>{item.label}</span>
            </button>
          ))}
        </nav>
        <div className="sidebar-footer">
          <Link to="/" className="nav-item">
            <i className="fas fa-store" />
            <span>Back to Store</span>
          </Link>
          <button type="button" className="nav-item border-0 bg-transparent w-100 text-start" onClick={logout}>
            <i className="fas fa-sign-out-alt" />
            <span>Logout</span>
          </button>
        </div>
      </aside>

      <main className="admin-main">
        <header className="admin-header">
          <div className="header-search">
            <i className="fas fa-search" />
            <input
              type="search"
              placeholder={searchPlaceholder}
              onChange={(e) => onSearch?.(e.target.value)}
            />
          </div>
          <div className="header-actions">
            <div className="header-user">
              <i className="fas fa-user-circle fa-lg" style={{ color: '#c9a0a0' }} />
              <span>{user?.name}</span>
              <span className="badge bg-light text-muted ms-1">{roleLabel(role)}</span>
            </div>
          </div>
        </header>

        <div className="admin-content">
          {title && (
            <div className="mb-4">
              <h1 className="page-title mb-1">{title}</h1>
              {subtitle && <p className="text-muted mb-0">{subtitle}</p>}
            </div>
          )}
          {children}
        </div>
      </main>
    </div>
  );
}

function KpiCard({ icon, iconClass, label, value, change, changeType }) {
  return (
    <div className="kpi-card">
      <div className={`kpi-icon ${iconClass}`}>
        <i className={`fas ${icon}`} />
      </div>
      <div className="kpi-info">
        <span className="kpi-label">{label}</span>
        <span className="kpi-value">{value}</span>
        {change != null && (
          <span className={`kpi-change ${changeType || 'positive'}`}>{change}</span>
        )}
      </div>
    </div>
  );
}

export function KpiGrid({ items }) {
  return (
    <div className="kpi-cards">
      {items.map((item) => (
        <KpiCard key={item.label} {...item} />
      ))}
    </div>
  );
}

export function DataTable({ columns, rows, emptyMessage = 'No data found' }) {
  if (!rows.length) {
    return <div className="chart-section text-center text-muted py-5">{emptyMessage}</div>;
  }

  return (
    <div className="chart-section">
      <div className="table-responsive">
        <table className="orders-table products-table">
          <thead>
            <tr>
              {columns.map((col) => (
                <th key={col.key}>{col.label}</th>
              ))}
            </tr>
          </thead>
          <tbody>
            {rows.map((row) => (
              <tr key={row.id}>
                {columns.map((col) => (
                  <td key={col.key}>{col.render ? col.render(row) : row[col.key]}</td>
                ))}
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}

export function StatusBadge({ status }) {
  const cls = {
    pending: 'pending',
    confirmed: 'confirmed',
    processing: 'processing',
    shipped: 'processing',
    delivered: 'delivered',
    cancelled: 'cancelled',
  }[status] || 'pending';

  return <span className={`status-badge ${cls}`}>{status}</span>;
}
