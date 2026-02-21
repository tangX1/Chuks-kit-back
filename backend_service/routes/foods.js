const express = require('express');
const router = express.Router();

const stores = require('../stores');
const foods = stores.foods;

// Public: list foods
router.get('/', (req, res) => {
  const { available } = req.query;
  let list = foods;

  if (available === 'true')
    list = foods.filter(f => f.available);

  res.json(list);
});

// Admin route (should be protected by middleware)
router.post('/admin', (req, res) => {
  const { id, name, price, available } = req.body;

  if (!name || typeof name !== 'string')
    return res.status(400).json({ error: 'Valid name required' });

  if (typeof price !== 'number' || price <= 0)
    return res.status(400).json({ error: 'Price must be positive number' });

  if (id) {
    const f = foods.find(x => x.id === id);
    if (!f)
      return res.status(404).json({ error: 'Food not found' });

    f.name = name;
    f.price = price;
    if (available !== undefined)
      f.available = !!available;

    return res.json(f);
  }

  const newFood = {
    id: 'f_' + (foods.length + 1),
    name,
    price,
    available: available === undefined ? true : !!available
  };

  foods.push(newFood);
  res.status(201).json(newFood);
});

module.exports = router;
