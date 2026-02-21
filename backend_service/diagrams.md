# Backend Flow Diagrams (Mermaid)

## 1. User Registration Flow

```mermaid
sequenceDiagram
  participant FE as Frontend
  participant API as Backend API
  participant DB as DB (users)
  FE->>API: POST /auth/signup {email/phone, password, referralCode}
  API->>DB: create user (verified=false, otp)
  API-->>FE: 201 {id, message, otp}
  FE->>API: POST /auth/verify {id, otp}
  API->>DB: verify otp -> set verified=true
  API-->>FE: 200 {verified: true}
```

Data required per screen:
- Signup screen: email OR phone, password, referral code (optional)
- OTP screen: user id, otp input

Frontend-backend communication (conceptual):
- Frontend posts signup payload to `/auth/signup`.
- Backend returns a temp id and triggers OTP (stubbed in demo).
- Frontend sends OTP to `/auth/verify` to complete signup.

## 2. Browse & Cart Flow

```mermaid
sequenceDiagram
  FE->>API: GET /foods
  API-->>FE: 200 [foods list]
  FE->>FE: user adds items to UI cart (local)
  FE->>API: POST /orders {userId, items}
  API->>DB: validate items availability & compute total
  alt all available
    API->>DB: create order (status: Pending)
    API-->>FE: 201 {order}
  else some unavailable
    API-->>FE: 400 {error: 'Food X unavailable'}
  end
```

Data required per screen:
- Browse: list of foods (id, name, price, available, image url)
- Cart: selected items, quantities, computed subtotal
- Checkout: userId, delivery details, paymentCompleted flag

## 3. Order Lifecycle (State Diagram)

```mermaid
stateDiagram-v2
  [*] --> Pending
  Pending --> Confirmed
  Confirmed --> Preparing
  Preparing --> Out_for_Delivery
  Out_for_Delivery --> Completed
  Pending --> Cancelled
  Confirmed --> Cancelled
```

High-level API endpoints (proposed):
- POST /auth/signup
- POST /auth/verify
- POST /auth/login (not implemented in demo)
- GET /foods
- POST /foods/admin
- POST /orders
- GET /orders/:id
- POST /orders/:id/status

Edge cases handled conceptually:
- Duplicate signup returns 409
- Invalid referral code returns 400
- Unavailable item on order returns 400
- OTP mismatch returns 400

