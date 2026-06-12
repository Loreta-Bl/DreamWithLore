export const EMPTY_PRODUCT = {
  name: '',
  description: '',
  shortDesc: '',
  price: '',
  oldPrice: '',
  image: 'images/product-1.jpg',
  badge: '',
  category: 'serum',
  rating: '4.5',
  reviews: '0',
  ingredients: '',
  size: '',
  inStock: true,
};

export const PRODUCT_CATEGORIES = [
  'serum',
  'moisturizer',
  'lips',
  'cleanser',
  'toner',
  'cream',
  'mask',
  'sunscreen',
];

export const PRODUCT_BADGES = ['', 'Bestseller', 'New', 'Sale', 'Popular'];

export function productToForm(product) {
  if (!product) return { ...EMPTY_PRODUCT };
  return {
    name: product.name || '',
    description: product.description || '',
    shortDesc: product.shortDesc || '',
    price: String(product.price ?? ''),
    oldPrice: product.oldPrice != null ? String(product.oldPrice) : '',
    image: (product.image || '').replace(/^\//, '') || 'images/product-1.jpg',
    badge: product.badge || '',
    category: product.category || 'serum',
    rating: String(product.rating ?? '4.5'),
    reviews: String(product.reviews ?? '0'),
    ingredients: Array.isArray(product.ingredients) ? product.ingredients.join(', ') : '',
    size: product.size || '',
    inStock: product.inStock !== false,
  };
}

export function formToApiPayload(form) {
  const ingredients = form.ingredients
    .split(',')
    .map((s) => s.trim())
    .filter(Boolean);

  const oldPrice = form.oldPrice === '' ? null : Number(form.oldPrice);

  return {
    name: form.name.trim(),
    description: form.description.trim(),
    shortDesc: form.shortDesc.trim() || form.description.trim(),
    price: Number(form.price) || 0,
    oldPrice: oldPrice != null && !Number.isNaN(oldPrice) ? oldPrice : null,
    image: form.image.trim() || 'images/product-1.jpg',
    badge: form.badge || null,
    category: form.category,
    rating: Number(form.rating) || 0,
    reviews: Number(form.reviews) || 0,
    ingredients,
    size: form.size.trim() || '—',
    inStock: !!form.inStock,
  };
}
