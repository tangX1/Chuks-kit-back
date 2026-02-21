// Simple in-memory stores for demo purposes
const foods = [
  { id: 'f_1', name: 'Jollof Rice', price: 1200, available: true },
  { id: 'f_2', name: 'Fried Rice', price: 1300, available: true },
  { id: 'f_3', name: 'Egusi Soup', price: 800, available: false }
];

const users = [];
const orders = [];

module.exports = { foods, users, orders };