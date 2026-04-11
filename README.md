# NordicMart B2B Wholesale Portal
**Powered by CloudBlitz**
**A Product of Greamio Technologies Private Limited**

---

## Project Overview

NordicMart is a full-stack B2B wholesale ordering portal built for a Scandinavian food distributor. Retailers log in, browse the product catalog, build orders, and track their order history — all through a containerised three-tier application running entirely on Docker.

## Technology Stack

| Layer | Technology |
|---|---|
| **Frontend** | Vanilla HTML5 / CSS3 / JavaScript (ES6+) |
| **Backend** | Node.js 20 + Express 4 |
| **Database** | PostgreSQL 15 |
| **Proxy** | Nginx 1.25 (reverse proxy + static file server) |
| **Runtime** | Docker + Docker Compose |

## Full-Stack Architecture

```
Browser
   │
   ▼
┌──────────────────────┐
│  Nginx (port 80)     │  ← nordicmart_frontend container
│  Static: HTML/CSS/JS │
│  Proxy: /api/* ──────┼──► nordicmart_api (Node.js :3000)
└──────────────────────┘         │
                                 ▼
                      ┌─────────────────────┐
                      │  PostgreSQL :5432   │  ← nordicmart_db container
                      │  Tables:            │
                      │  - retailers        │
                      │  - products         │
                      │  - orders           │
                      │  - order_items      │
                      └─────────────────────┘
```

All three containers share the `nordicmart_net` bridge network. The browser only talks to Nginx on port 8080. Nginx proxies all `/api/*` requests to the Node.js backend internally — the database is never exposed to the host.

## Application Features

**Frontend (Vanilla JS SPA)**
- Login page with session-based token authentication
- Product catalog with live search and category filter
- Add-to-cart with quantity selection
- Cart drawer with order placement
- Order history with status badges

**Backend (Express REST API)**
- `POST /api/auth/login` — retailer login
- `GET  /api/auth/me` — token verification
- `GET  /api/products` — list products (search + category filter)
- `GET  /api/products/categories/list` — category list
- `POST /api/orders` — place order (transactional)
- `GET  /api/orders` — order history for retailer
- `PATCH /api/orders/:id/status` — update order status

**Database**
- 4 tables: `retailers`, `products`, `orders`, `order_items`
- Seeded with 3 demo retailers and 12 Nordic food products

## Quick Start

```bash
# 1. Clone and enter project
cd docker-nordicmart-storefront

# 2. Copy environment file
cp .env.example .env

# 3. Build and launch all containers
docker compose up -d --build

# 4. Wait ~20 seconds for DB to initialise, then open
open http://localhost:8080
```

## Demo Credentials

| Role | Email | Password |
|---|---|---|
| Retailer (SE) | `erik@larssonmat.se` | `password` |
| Retailer (NO) | `anna@bjorkbutik.no` | `password` |
| Retailer (FI) | `mikael@virtanen.fi` | `password` |

## Project Structure

```
docker-nordicmart-storefront/
├── frontend/
│   ├── index.html          # Single-page app shell (4 pages)
│   ├── styles.css          # Complete CSS (login, catalog, cart, orders)
│   └── app.js              # All frontend logic (auth, routing, API calls)
├── backend/
│   ├── server.js           # Express app entry point
│   ├── db.js               # PostgreSQL pool
│   ├── package.json
│   └── routes/
│       ├── auth.js         # Login / token verify
│       ├── products.js     # Product listing + categories
│       └── orders.js       # Order CRUD
├── database/
│   ├── schema.sql          # Table definitions + indexes
│   └── seed.sql            # Demo retailers, products, orders
├── docker/
│   ├── Dockerfile.backend  # Node.js image
│   ├── Dockerfile.frontend # Nginx + static files
│   └── nginx.conf          # Reverse proxy config
├── docker-compose.yml
└── .env.example
```

## Validation

```bash
# Check all containers are running
docker compose ps

# Test API health
curl http://localhost:8080/api/health

# Test login
curl -s -X POST http://localhost:8080/api/auth/login \
  -H "Content-Type: application/json" \
  -d '{"email":"erik@larssonmat.se","password":"password"}' | jq .

# List products
curl -s http://localhost:8080/api/products | jq '.[0]'
```

## Cleanup

```bash
docker compose down -v     # Remove containers + volumes (deletes DB data)
docker compose down        # Remove containers only (keeps DB volume)
```

---

## License

This project is developed and owned by **CloudBlitz**, a product of **Greamio Technologies Private Limited**.
Unauthorized copying, distribution, or commercial usage is strictly prohibited without prior written permission.
Intended strictly for educational and training purposes under CloudBlitz programs.

© 2026 Greamio Technologies Private Limited. All rights reserved.
