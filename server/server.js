/**
 * DreamWithLore API - Node.js + Express
 * Run: npm run dev (from server/) or npm run dev (from root)
 */

const express = require('express');
const cors = require('cors');
const path = require('path');
const { readDb, writeDb, nextId } = require('./db');

const PORT = Number(process.env.PORT) || 3000;
const app = express();

app.use(cors());
app.use(express.json());
app.use('/images', express.static(path.join(__dirname, '../images')));

// ── Products ──────────────────────────────────────────────
app.get('/api/products', (_req, res) => {
  res.json(readDb().products || []);
});

app.get('/api/products/:id', (req, res) => {
  const product = readDb().products.find((p) => p.id == req.params.id);
  if (!product) return res.status(404).json({ error: 'Product not found' });
  res.json(product);
});

app.post('/api/products', (req, res) => {
  const db = readDb();
  const product = { id: nextId(db.products), ...req.body };
  db.products.push(product);
  writeDb(db);
  res.status(201).json(product);
});

app.put('/api/products/:id', (req, res) => {
  const db = readDb();
  const idx = db.products.findIndex((p) => p.id == req.params.id);
  if (idx === -1) return res.status(404).json({ error: 'Product not found' });
  db.products[idx] = { ...db.products[idx], ...req.body, id: db.products[idx].id };
  writeDb(db);
  res.json(db.products[idx]);
});

app.delete('/api/products/:id', (req, res) => {
  const db = readDb();
  const before = db.products.length;
  db.products = db.products.filter((p) => p.id != req.params.id);
  if (db.products.length === before) return res.status(404).json({ error: 'Product not found' });
  writeDb(db);
  res.status(204).end();
});

// ── Users ─────────────────────────────────────────────────
app.get('/api/users', (req, res) => {
  const { email } = req.query;
  const users = readDb().users || [];
  if (email) {
    const user = users.find((u) => u.email === email);
    return res.json(user ? [user] : []);
  }
  res.json(users);
});

app.post('/api/users', (req, res) => {
  const db = readDb();
  if (db.users.some((u) => u.email === req.body.email)) {
    return res.status(409).json({ error: 'Email already registered' });
  }
  const user = { id: nextId(db.users), ...req.body, role: req.body.role || 'customer', createdAt: new Date().toISOString() };
  db.users.push(user);
  writeDb(db);
  res.status(201).json(user);
});

app.patch('/api/users/:id', (req, res) => {
  const db = readDb();
  const idx = db.users.findIndex((u) => u.id == req.params.id);
  if (idx === -1) return res.status(404).json({ error: 'User not found' });
  db.users[idx] = { ...db.users[idx], ...req.body };
  writeDb(db);
  res.json(db.users[idx]);
});

// ── Orders ────────────────────────────────────────────────
app.get('/api/orders', (req, res) => {
  const orders = readDb().orders || [];
  const { email } = req.query;
  if (email) return res.json(orders.filter((o) => o.email === email));
  res.json(orders);
});

app.post('/api/orders', (req, res) => {
  const db = readDb();
  const order = {
    id: nextId(db.orders),
    ...req.body,
    date: req.body.date || new Date().toISOString(),
    status: req.body.status || 'pending',
  };
  db.orders.push(order);
  writeDb(db);
  res.status(201).json(order);
});

app.patch('/api/orders/:id', (req, res) => {
  const db = readDb();
  const idx = db.orders.findIndex((o) => o.id == req.params.id);
  if (idx === -1) return res.status(404).json({ error: 'Order not found' });
  db.orders[idx] = { ...db.orders[idx], ...req.body };
  writeDb(db);
  res.json(db.orders[idx]);
});

app.listen(PORT, () => {
  console.log('');
  console.log('  DreamWithLore API (Node.js + Express)');
  console.log('  -------------------------------------');
  console.log(`  API:    http://localhost:${PORT}/api`);
  console.log(`  Images: http://localhost:${PORT}/images`);
  console.log('');
});
