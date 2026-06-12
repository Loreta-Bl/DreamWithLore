export const ROLES = {
  ADMIN: 'admin',
  ORGANIZER: 'organizer',
  CUSTOMER: 'customer',
};

export const ADMIN_EMAIL = 'loretabilalli8@gmail.com';
export const ORGANIZER_EMAIL = 'loretabilalli3@gmail.com';

export function resolveRole(user) {
  if (!user) return null;
  if (user.role) return user.role;
  if (user.email === ADMIN_EMAIL) return ROLES.ADMIN;
  if (user.email === ORGANIZER_EMAIL) return ROLES.ORGANIZER;
  return ROLES.CUSTOMER;
}

export function getDashboardPath(role) {
  switch (role) {
    case ROLES.ADMIN:
      return '/dashboard/admin';
    case ROLES.ORGANIZER:
      return '/dashboard/organizer';
    case ROLES.CUSTOMER:
      return '/dashboard/customer';
    default:
      return '/';
  }
}

export function roleLabel(role) {
  switch (role) {
    case ROLES.ADMIN:
      return 'Admin';
    case ROLES.ORGANIZER:
      return 'Organizer';
    case ROLES.CUSTOMER:
      return 'Customer';
    default:
      return 'Guest';
  }
}

export const ORDER_STATUSES = ['pending', 'confirmed', 'processing', 'shipped', 'delivered', 'cancelled'];

export function statusClass(status) {
  const map = {
    pending: 'pending',
    confirmed: 'confirmed',
    processing: 'processing',
    shipped: 'processing',
    delivered: 'delivered',
    cancelled: 'cancelled',
  };
  return map[status] || 'pending';
}
