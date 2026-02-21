const express = require('express');
const router = express.Router();

const stores = require('../stores');
const foods = stores.foods;
const orders = stores.orders;

const STATUS_FLOW = {
  Pending: ['Confirmed', 'Cancelled'],
  Confirmed: ['Preparing', 'Cancelled'],
  Preparing: ['Out for Delivery', 'Cancelled'],
  'Out for Delivery': ['Completed'],
  Completed: [],
  Cancelled: []
};

function validateItems(items) {
  if (!Array.isArray(items) || items.length === 0)
    return { ok: false, error: 'Items required' };

  let total = 0;

  for (const it of items) {

    if (!it.foodId || typeof it.quantity !== 'number' || it.quantity <= 0)
      return { ok: false, error: 'Invalid item structure' };

    const f = foods.find(x => x.id === it.foodId);

    if (!f)
      return { ok: false, error: `Food ${it.foodId} not found` };

    if (!f.available)
      return { ok: false, error: `${f.name} unavailable` };

    total += f.price * it.quantity;
  }

  return { ok: true, total };
}

// Create order
router.post('/', (req, res) => {
  const { userId, items, paymentCompleted } = req.body;

  if (!userId)
    return res.status(400).json({ error: 'userId required' });

  const check = validateItems(items);

  if (!check.ok)
    return res.status(400).json({ error: check.error });

  const id = 'o_' + (orders.length + 1);

  const order = {
    id,
    userId,
    items,
    total: check.total,
    status: 'Pending',
    paymentCompleted: !!paymentCompleted,
    createdAt: new Date().toISOString()
  };

  orders.push(order);

  res.status(201).json(order);
});

// Get order
router.get('/:id', (req, res) => {
  const order = orders.find(x => x.id === req.params.id);

  if (!order)
    return res.status(404).json({ error: 'Order not found' });

  res.json(order);
});

// Update order status (Admin)
router.post('/:id/status', (req, res) => {
  const { status } = req.body;

  const order = orders.find(x => x.id === req.params.id);

  if (!order)
    return res.status(404).json({ error: 'Order not found' });

  if (!STATUS_FLOW[order.status].includes(status))
    return res.status(400).json({
      error: `Cannot change status from ${order.status} to ${status}`
    });

  if (order.status === 'Pending' && status === 'Confirmed' && !order.paymentCompleted)
    return res.status(400).json({
      error: 'Payment not completed'
    });

  order.status = status;

  res.json(order);
});

module.exports = router;
