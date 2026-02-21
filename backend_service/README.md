Chuks Kitchen Backend

Quick start

1. Install dependencies

```bash
npm install
```

2. Start server

```bash
npm start
```

API Endpoints (examples)

- POST /auth/signup  -> { email?, phone?, password?, referralCode? }
- POST /auth/verify  -> { id, otp }
- GET  /foods         -> list foods
- POST /foods/admin   -> add/update foods (admin)
- POST /orders        -> create order { userId, items: [{foodId, quantity}], paymentCompleted }
- GET  /orders/:id    -> order status
- POST /orders/:id/status -> update order status

Example create order (curl):

```bash
curl -X POST http://localhost:3000/orders -H "Content-Type: application/json" -d '{"userId":"u_1","items":[{"foodId":"f_1","quantity":2}],"paymentCompleted":false}'
```

Notes
- This is a in-memory backend for design and flows. Stores can be replaced with a real DB for production.
