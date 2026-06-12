export function normalizeProduct(raw) {
  if (!raw || typeof raw !== 'object') return null;
  const price = Number(raw.price) || 0;
  const oldPrice = raw.oldPrice != null ? Number(raw.oldPrice) : null;
  return {
    ...raw,
    id: raw.id,
    name: raw.name || 'Product',
    description: raw.description || '',
    shortDesc: raw.shortDesc || raw.description || '',
    price,
    oldPrice: oldPrice != null && !Number.isNaN(oldPrice) ? oldPrice : null,
    image: raw.image?.startsWith('http')
      ? raw.image
      : raw.image?.startsWith('/')
        ? raw.image
        : `/${raw.image}`,
    badge: raw.badge || null,
    category: raw.category || '',
    rating: Number(raw.rating) || 0,
    reviews: Number(raw.reviews) || 0,
    ingredients: Array.isArray(raw.ingredients) ? raw.ingredients : [],
    size: raw.size || '—',
    inStock: raw.inStock !== false,
  };
}

export function badgeCssClass(badge) {
  return String(badge).toLowerCase().replace(/\s+/g, '-');
}

export function renderStars(rating) {
  const full = Math.floor(rating);
  const half = rating % 1 >= 0.5;
  const stars = [];
  for (let i = 0; i < full; i++) stars.push('full');
  if (half) stars.push('half');
  while (stars.length < 5) stars.push('empty');
  return stars;
}

export function placeholder(name) {
  return `https://via.placeholder.com/400x400/f9f0f0/c9a0a0?text=${encodeURIComponent(name)}`;
}

export const ADMIN_EMAIL = 'loretabilalli8@gmail.com';

export const SHIPPING_COST = 5.99;
export const FREE_SHIPPING_MIN = 50;
export const TAX_RATE = 0.08;

export function calcTotals(cart) {
  const subtotal = cart.reduce((t, i) => t + i.price * i.quantity, 0);
  const shipping = subtotal >= FREE_SHIPPING_MIN ? 0 : SHIPPING_COST;
  const tax = subtotal * TAX_RATE;
  const total = subtotal + shipping + tax;
  return { subtotal, shipping, tax, total };
}
