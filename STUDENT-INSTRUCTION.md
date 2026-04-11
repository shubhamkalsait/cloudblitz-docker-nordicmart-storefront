# STUDENT-INSTRUCTION.md — NordicMart B2B Wholesale Portal
**Powered by CloudBlitz | Greamio Technologies Private Limited**

---

## 1. Project Overview

You are building and running a **full-stack B2B wholesale ordering portal** for a fictional Scandinavian food distributor called NordicMart. The application consists of three Docker containers:

- **Frontend** — Nginx serving a Vanilla JavaScript SPA (login, product catalog, cart, orders)
- **Backend** — Node.js + Express REST API (auth, products, orders)
- **Database** — PostgreSQL 15 with retailers, products, orders, and order_items tables

The entire stack runs locally on Docker. You will `docker compose up --build`, validate that all three tiers work end-to-end, and be able to explain every component during a demo.

**Real-world context:** This is the exact type of project a junior DevOps engineer gets handed on their first engagement — a client wants their legacy application containerised so it can run identically on any machine.

---

## 2. Prerequisites

### Technical Requirements

| Requirement | Minimum Version |
|---|---|
| OS | macOS 12+, Ubuntu 22.04, or Windows 11 with WSL2 |
| Docker Desktop | 24.0+ (includes Docker Compose v2) |
| Git | Any recent version |
| curl | Pre-installed on macOS/Linux |
| A browser | Chrome or Firefox |

### Knowledge Requirements

Before starting, you should understand:
- What a Docker container is and how it differs from a VM
- What Docker Compose does and why it's used for multi-container apps
- Basic HTTP concepts: GET, POST, JSON, status codes
- What a reverse proxy is (at least conceptually)
- Basic terminal/shell usage

---

## 3. Prerequisite Setup

### Step 3.1 — Install Docker Desktop

**Mac:**
1. Go to [https://www.docker.com/products/docker-desktop](https://www.docker.com/products/docker-desktop)
2. Download Docker Desktop for your chip (Apple Silicon or Intel)
3. Open the `.dmg`, drag Docker to Applications, and launch it
4. Wait for the whale icon in the menu bar to stop animating — Docker is ready

**Ubuntu / WSL2:**
```bash
sudo apt-get update
sudo apt-get install -y ca-certificates curl gnupg
sudo install -m 0755 -d /etc/apt/keyrings
curl -fsSL https://download.docker.com/linux/ubuntu/gpg | sudo gpg --dearmor -o /etc/apt/keyrings/docker.gpg
sudo chmod a+r /etc/apt/keyrings/docker.gpg
echo "deb [arch=$(dpkg --print-architecture) signed-by=/etc/apt/keyrings/docker.gpg] \
  https://download.docker.com/linux/ubuntu $(. /etc/os-release && echo "$VERSION_CODENAME") stable" \
  | sudo tee /etc/apt/sources.list.d/docker.list > /dev/null
sudo apt-get update
sudo apt-get install -y docker-ce docker-ce-cli containerd.io docker-buildx-plugin docker-compose-plugin

# Allow running Docker without sudo
sudo usermod -aG docker $USER
newgrp docker
```

**Verify Docker is working:**
```bash
docker --version
# Docker version 24.x.x or higher

docker compose version
# Docker Compose version v2.x.x or higher

docker run hello-world
# Should print: "Hello from Docker!"
```

> **Common error:** `Cannot connect to the Docker daemon` — Docker Desktop is not running. Open Docker Desktop from Applications and wait for it to start.

---

## 4. Project Setup

### Step 4.1 — Navigate to the project

```bash
cd /path/to/curriculum-project/docker-nordicmart-storefront

# Confirm you are in the right place
ls
# You should see: README.md, docker-compose.yml, frontend/, backend/, database/, docker/
```

### Step 4.2 — Set up environment variables

```bash
cp .env.example .env
cat .env
```

Expected output:
```
POSTGRES_DB=nordicmart
POSTGRES_USER=nordicadmin
POSTGRES_PASSWORD=nordicpass
APP_PORT=8080
NODE_ENV=production
```

> You do not need to change anything for local development. The `.env` file is read by `docker compose` automatically.

### Step 4.3 — Understand the project structure

Before building, spend 5 minutes reviewing the key files:

```
frontend/index.html      → The single HTML file. 4 "pages" are hidden/shown via JS
frontend/app.js          → All frontend logic: login, routing, API calls, cart state
backend/server.js        → Express app: registers routes, starts server
backend/routes/          → auth.js, products.js, orders.js
database/schema.sql      → Run automatically when DB container starts
database/seed.sql        → Inserts 3 retailers, 12 products, 3 demo orders
docker/Dockerfile.backend → Builds the Node.js API image
docker/Dockerfile.frontend → Builds the Nginx image with static files
docker/nginx.conf        → The reverse proxy config (critical — proxies /api/* to Node.js)
docker-compose.yml       → Orchestrates all three containers
```

### Step 4.4 — Understand the Nginx reverse proxy

Open `docker/nginx.conf` and look at this block:

```nginx
location /api/ {
    proxy_pass http://api:3000;
}
```

This is why the frontend uses `/api/products` (relative URL), not `http://localhost:3000/api/products`. When the browser calls `/api/products`, Nginx intercepts that request and forwards it to the `api` container on the internal Docker network. The database is never exposed outside the Docker network at all.

---

## 5. Infrastructure Deployment (Running the Stack)

### Step 5.1 — Build and start all containers

```bash
docker compose up -d --build
```

What this does:
- `--build` forces Docker to rebuild images (important after code changes)
- `-d` runs containers in detached mode (background)

Expected output (abbreviated):
```
[+] Building 12.3s (18/18) FINISHED
[+] Running 3/3
 ✔ Container nordicmart_db        Healthy
 ✔ Container nordicmart_api       Started
 ✔ Container nordicmart_frontend  Started
```

### Step 5.2 — Check container health

```bash
docker compose ps
```

Expected output:
```
NAME                   IMAGE                    STATUS
nordicmart_db          postgres:15-alpine       Up (healthy)
nordicmart_api         nordicmart-api           Up
nordicmart_frontend    nordicmart-frontend      Up
```

> **If `nordicmart_api` shows `Restarting`:** The DB wasn't ready. Wait 10 seconds and run `docker compose ps` again. The `depends_on: condition: service_healthy` ensures the API only starts after Postgres passes its health check, but the first build can be slow.

### Step 5.3 — Verify the API health endpoint

```bash
curl http://localhost:8080/api/health
```

Expected response:
```json
{"status":"ok","service":"nordicmart-api","timestamp":"2024-04-15T08:30:00.000Z"}
```

### Step 5.4 — Check database was seeded

```bash
docker exec nordicmart_db psql -U nordicadmin -d nordicmart -c "SELECT name, email FROM retailers;"
```

Expected output:
```
     name       |          email
-----------------+-------------------------
 Erik Larsson   | erik@larssonmat.se
 Anna Björk     | anna@bjorkbutik.no
 Mikael Virtanen | mikael@virtanen.fi
(3 rows)
```

---

## 6. Application Walkthrough

### Step 6.1 — Open the app

```
http://localhost:8080
```

You should see the NordicMart login page with the green Nordic design.

### Step 6.2 — Log in

| Field | Value |
|---|---|
| Email | `erik@larssonmat.se` |
| Password | `password` |

After login, you will be redirected to the **Product Catalog** page.

### Step 6.3 — Browse and order

1. Browse the catalog — 12 Nordic food products are displayed
2. Use the **search bar** to search for "honey" — filters in real-time
3. Use the **category dropdown** to filter by "Dairy"
4. Set a quantity and click **Add to Cart** on any product
5. Click the **Cart** button in the top navigation
6. Click **Place Order** to submit
7. Click **My Orders** in the navigation — your order should appear with status `pending`

### Step 6.4 — Test the API directly

```bash
# Login and get a token
TOKEN=$(curl -s -X POST http://localhost:8080/api/auth/login \
  -H "Content-Type: application/json" \
  -d '{"email":"erik@larssonmat.se","password":"password"}' | \
  python3 -c "import sys,json; print(json.load(sys.stdin)['token'])")

echo "Token: $TOKEN"

# List products
curl -s -H "Authorization: Bearer $TOKEN" \
  http://localhost:8080/api/products | python3 -m json.tool | head -30

# Get orders
curl -s -H "Authorization: Bearer $TOKEN" \
  "http://localhost:8080/api/orders?retailer_id=1" | python3 -m json.tool
```

---

## 7. Understanding the Docker Network

### Step 7.1 — Inspect the network

```bash
docker network inspect nordicmart_net
```

You will see all three containers listed with their internal IP addresses. The `api` container and `db` container communicate using their service names (`db`, `api`) as hostnames — this is Docker's built-in DNS resolution.

### Step 7.2 — View container logs

```bash
# See API logs (request logs from Morgan)
docker logs nordicmart_api --tail 20

# See DB logs
docker logs nordicmart_db --tail 20

# Follow logs in real-time while using the app
docker logs nordicmart_api -f
```

### Step 7.3 — Connect to the database directly

```bash
docker exec -it nordicmart_db psql -U nordicadmin -d nordicmart

# Inside psql:
\dt              -- list all tables
SELECT * FROM products LIMIT 3;
SELECT * FROM orders;
\q               -- quit
```

---

## 8. Making Code Changes

### Step 8.1 — Changing the backend

Edit any file in `backend/routes/`. Then rebuild:

```bash
docker compose up -d --build api
# Only rebuilds and restarts the API container, not the DB
```

### Step 8.2 — Changing the frontend

Edit any file in `frontend/`. Then rebuild:

```bash
docker compose up -d --build frontend
```

### Step 8.3 — Changing the database schema

If you modify `database/schema.sql` or `seed.sql`, you must destroy the volume (Postgres only runs init scripts on a fresh data directory):

```bash
docker compose down -v   # WARNING: deletes all data
docker compose up -d --build
```

---

## 9. Sample Output

### Login API Response
```json
{
  "token": "MS4xNzEzMTcyMjAwMDAwMA==",
  "retailer": {
    "id": 1,
    "name": "Erik Larsson",
    "email": "erik@larssonmat.se",
    "store_name": "Larssons Mataffär",
    "city": "Stockholm"
  }
}
```

### Product List Response (first item)
```json
{
  "id": 1,
  "sku": "GRN-001",
  "name": "Organic Rolled Oats",
  "description": "Certified organic oats from Dalarna region",
  "category": "Grains",
  "price_sek": "45.00",
  "unit": "kg",
  "min_order_qty": 5,
  "stock_units": 2400,
  "in_stock": true
}
```

### `docker compose ps` (healthy state)
```
NAME                   STATUS              PORTS
nordicmart_db          Up (healthy)        5432/tcp
nordicmart_api         Up                  3000/tcp
nordicmart_frontend    Up                  0.0.0.0:8080->80/tcp
```

---

## 10. Common Errors and Fixes

### Error 1: `nordicmart_api` container keeps restarting

**Symptom:**
```
docker compose ps
nordicmart_api    Restarting
```

**Root Cause:** The API container started before PostgreSQL was ready to accept connections.

**Fix:**
```bash
# Wait 15 seconds, then check again
sleep 15 && docker compose ps

# If still restarting, check the API logs
docker logs nordicmart_api

# The healthcheck on the DB should prevent this, but on slow machines you may need:
docker compose restart api
```

---

### Error 2: Login returns 401 "Invalid credentials"

**Symptom:** You enter `erik@larssonmat.se` / `password` but get "Invalid credentials".

**Root Cause:** The seed data was not applied. This happens if the DB volume already existed from a previous run.

**Fix:**
```bash
docker compose down -v   # Delete the volume
docker compose up -d --build
# Wait 20 seconds for the DB to initialise with seed data
```

---

### Error 3: `Cannot connect to the Docker daemon`

**Symptom:** Any docker command fails with this error.

**Root Cause:** Docker Desktop is not running.

**Fix:** Open Docker Desktop from Applications (Mac) or start the service:
```bash
# Linux
sudo systemctl start docker
sudo systemctl enable docker
```

---

### Error 4: Port 8080 already in use

**Symptom:**
```
Error response from daemon: Ports are not available: exposing port TCP 0.0.0.0:8080
```

**Root Cause:** Something else (another container, a local server) is using port 8080.

**Fix:**
```bash
# Find what's using port 8080
lsof -i :8080

# Option 1: Kill that process
kill -9 <PID>

# Option 2: Change the port in .env
echo "APP_PORT=8081" >> .env
docker compose up -d
```

---

### Error 5: Frontend shows "Failed to load" after login

**Symptom:** Products page shows an error message after successfully logging in.

**Root Cause:** The API is not reachable from within Nginx. Usually because `api` container is not running.

**Fix:**
```bash
docker compose ps          # Check if api is Up
docker logs nordicmart_api  # Look for errors
docker compose restart api
```

---

### Error 6: Changes to `schema.sql` or `seed.sql` don't take effect

**Symptom:** You added a new product to `seed.sql` but it doesn't appear in the app.

**Root Cause:** PostgreSQL only runs `/docker-entrypoint-initdb.d/` scripts when the data directory is empty. Since the volume already exists, it skips them.

**Fix:**
```bash
docker compose down -v   # Removes the volume, allowing re-initialisation
docker compose up -d --build
```

---

## 11. Final Validation Checklist

Before presenting this project, confirm each item:

- [ ] `docker compose ps` shows all 3 containers as `Up`
- [ ] `curl http://localhost:8080/api/health` returns `{"status":"ok"}`
- [ ] Login with `erik@larssonmat.se` / `password` works in the browser
- [ ] Product catalog loads with 12 products
- [ ] Search filter works (type "honey" in search)
- [ ] Category filter works (select "Dairy")
- [ ] Add a product to cart and verify cart count increments
- [ ] Place an order and verify it appears on the Orders page
- [ ] `docker logs nordicmart_api` shows your HTTP requests
- [ ] `docker exec nordicmart_db psql -U nordicadmin -d nordicmart -c "SELECT COUNT(*) FROM products;"` returns `12`
- [ ] Can explain what the Nginx config does and why it's needed

---

## 12. Cleanup

```bash
# Stop and remove containers (keep DB data)
docker compose down

# Stop and remove containers AND delete all data (clean slate)
docker compose down -v

# Remove the built images as well
docker compose down -v --rmi all

# Check no containers remain
docker ps -a | grep nordicmart
```

> **Billing note:** This project runs entirely locally. There are no cloud costs. The only cost is disk space for the Docker images (~350 MB total).

---

© 2026 Greamio Technologies Private Limited. All rights reserved.
