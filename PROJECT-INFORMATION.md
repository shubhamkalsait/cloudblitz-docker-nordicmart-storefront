# PROJECT-INFORMATION.md — NordicMart B2B Wholesale Portal
**Powered by CloudBlitz | Greamio Technologies Private Limited**

---

## 1. Client Overview

**Company:** NordicMart Wholesale AB
**Industry:** Food & Grocery Distribution (B2B)
**Size:** Mid-size — 28 employees, 340+ active retail clients across Scandinavia
**Geography:** Stockholm HQ, distribution hubs in Oslo and Helsinki
**Business Model:** Wholesale distributor — retailers place bulk orders online; NordicMart fulfils from regional warehouses

---

## 2. Business Scenario — The World Before CloudBlitz

Step into NordicMart's IT setup in early 2024 and you'd find exactly one server, affectionately nicknamed *Björn* by the warehouse team. It was a physical Ubuntu 20.04 box tucked behind the Stockholm office kitchen, hosting the PHP 5.6 storefront, the PostgreSQL database, and a hand-stitched Nginx config that nobody fully understood. Deployments happened by SSHing into Björn, dragging in a zip archive, and running `php artisan migrate` while hoping the Nginx service hadn't locked up overnight.

The ordering window — Monday and Tuesday 06:00–10:00 CET — was when Scandinavian retailers placed their weekly bulk orders. During those four hours, Björn would groan under the load of 180+ simultaneous sessions. On a bad week, it crashed. In January 2024, it crashed twice. The second crash took seven hours to recover because the sysadmin was on parental leave and the PHP developer, Marcus, didn't have sudo access.

The business impact was immediate and painful: 34 retailers submitted orders by fax that week. Three switched to a competitor.

The CEO, Ingrid Ekström, didn't ask for a root cause analysis. She asked: *"How do we make sure this never happens again?"*

That question led them to CloudBlitz.

---

## 3. Problem Statement

When the CloudBlitz assessment team reviewed NordicMart's infrastructure, the findings were blunt:

- **Single point of failure:** The entire business ran on one unmanaged physical server with no backup.
- **No isolation:** The database, application, and web server shared the same disk and process space. One runaway query could bring everything down.
- **Manual, risky deployments:** There was no staging environment. Changes went directly to production during business hours.
- **No observability:** There were no logs aggregated anywhere. When something went wrong, Marcus would grep `/var/log/nginx/error.log` manually.
- **Developer friction:** Onboarding a new developer took two days of environment setup on their laptop, with zero guarantee it matched production.

The financial exposure was real: each hour of Monday downtime cost NordicMart an estimated SEK 48,000 in lost orders.

---

## 4. Why NordicMart Came to CloudBlitz

Ingrid had looked at managed cloud hosting, but the quotes came back too expensive for a company of their size. A technology advisor recommended CloudBlitz after seeing our containerisation work for a Danish retail client.

What NordicMart needed was a team that could:
- Containerise their application without a complete rewrite
- Guarantee that any developer could spin up a perfect replica of production in minutes
- Make deployments a non-event rather than a prayer
- Deliver results within four weeks before the next seasonal ordering peak

CloudBlitz was selected over two other vendors because we committed to a working, testable solution by Week 3 — not a slide deck.

---

## 5. Our Solution Approach

### Assessment (Days 1–3)
The CloudBlitz DevOps engineer spent three days with Marcus, mapping every service Björn was running, every cron job, every config file, and every undocumented dependency. The application logic was sound — only the infrastructure was the problem.

### Architecture Decision
The team decided on **Docker + Docker Compose** over Kubernetes for one deliberate reason: NordicMart had no in-house ops staff. A three-container Compose setup that any developer could understand in an afternoon was infinitely more maintainable than a K8s cluster that would require ongoing expertise to manage.

### Technology Modernisation
During containerisation, the team took the opportunity to port the PHP backend to **Node.js + Express** — a modern, lightweight stack that the junior developers NordicMart was planning to hire would already know. The frontend was rebuilt as a clean Vanilla JavaScript SPA, deliberately avoiding heavy frameworks to keep the cognitive overhead low for a small team.

### Infrastructure Design
Three containers, one Docker network:
1. **PostgreSQL 15** — database with persistent named volume, health-checked before anything else starts
2. **Node.js API** — stateless, starts only when DB is healthy
3. **Nginx frontend** — serves static files and reverse-proxies `/api/*` to the Node.js container

Port 8080 is the single external exposure point. Nothing else is reachable from outside.

---

## 6. Proposed Architecture

```
Internet / Retailer Browser
         │
    :8080 (host)
         │
┌────────▼──────────────────┐
│    Nginx Container        │   nordicmart_frontend
│  ├── Serves: HTML/CSS/JS  │
│  └── Proxies: /api/* ─────┼──► Node.js API :3000
└───────────────────────────┘         │ nordicmart_api
                                      │
                             ┌────────▼──────────┐
                             │  PostgreSQL :5432  │   nordicmart_db
                             │  (internal only)  │
                             └────────────────────┘

All containers → nordicmart_net (bridge)
DB persisted  → nordicmart_postgres_data (named volume)
```

---

## 7. Project Execution Flow

### SDLC Model: Agile — 2-week sprints

**Sprint 1 — Foundation**
- Docker environment setup
- Node.js API scaffolding (auth, products, orders)
- PostgreSQL schema design
- Basic frontend login and catalog

**Sprint 2 — Features + Integration**
- Cart and order placement flow
- Order history page
- Nginx reverse proxy configuration
- Environment variable management
- Full end-to-end testing

**Sprint 3 — Hardening + Handover**
- Health checks on all containers
- Volume persistence validation
- `docker compose up` from cold start tested on three different machines
- Documentation and knowledge transfer to Marcus

---

## 8. Team Structure

| Role | Person | Responsibility |
|---|---|---|
| Project Manager | Neha Sharma | Timeline, client communication, sprint reviews |
| DevOps Engineer (Lead) | Arjun Mehta | Docker setup, Nginx, CI/CD groundwork |
| Backend Developer | Priya Iyer | Node.js API, PostgreSQL schema, authentication |
| Frontend Developer | Rohan Das | HTML/CSS/JS SPA, API integration |
| QA Engineer | Divya Kapoor | End-to-end testing, edge cases, browser compatibility |

---

## 9. Meetings Structure

### Daily Standup (9:00 AM, 15 min)
- What was completed yesterday?
- What is planned for today?
- Any blockers?

### Sprint Planning (Monday, 1 hour)
- Review backlog tickets
- Estimate effort for each ticket
- Assign ownership

### Sprint Review (Friday, 45 min)
- Live demo to Ingrid Ekström (client)
- Feedback incorporated into next sprint backlog

### Retrospective (Friday, 30 min)
- What went well?
- What slowed us down?
- One process improvement per sprint

---

## 10. Simulated Ticketing System

**TICKET-101**
- Title: Set up Docker Compose with three-container architecture
- Description: Create `docker-compose.yml` with PostgreSQL, Node.js API, and Nginx frontend. Configure internal network and named volume.
- Priority: Critical
- Assigned: Arjun Mehta
- Status: Done

**TICKET-102**
- Title: Design PostgreSQL schema for retailers, products, orders
- Description: Create `schema.sql` with all four tables, indexes, foreign key constraints. Validate with seed data.
- Priority: High
- Assigned: Priya Iyer
- Status: Done

**TICKET-103**
- Title: Build authentication API (login + token verify)
- Description: `POST /api/auth/login` with bcrypt password verification. Simple base64 token for demo-level auth.
- Priority: High
- Assigned: Priya Iyer
- Status: Done

**TICKET-104**
- Title: Build product catalog page with search and filter
- Description: Frontend catalog page calling `GET /api/products`. Implement live search input and category dropdown filter.
- Priority: High
- Assigned: Rohan Das
- Status: Done

**TICKET-105**
- Title: Implement cart and order placement flow
- Description: Cart state in memory. `POST /api/orders` creates order and items in a DB transaction. Show success state.
- Priority: High
- Assigned: Priya Iyer + Rohan Das
- Status: Done

**TICKET-106**
- Title: Add Docker healthchecks to all services
- Description: `pg_isready` for PostgreSQL. HTTP check on `/health` for Node.js. `depends_on: condition: service_healthy` in Compose.
- Priority: Medium
- Assigned: Arjun Mehta
- Status: Done

**TICKET-107**
- Title: Write README and student documentation
- Description: Complete `README.md` with architecture, setup steps, and validation commands. Create `STUDENT-INSTRUCTION.md`.
- Priority: Medium
- Assigned: Neha Sharma
- Status: Done

---

## 11. Day-to-Day Activities (Student Simulation)

You are Arjun Mehta, the DevOps engineer on this engagement. Here's what a typical day looks like:

**8:45 AM** — Pull the latest branch. Run `docker compose up -d --build`. Check that all three containers show `(healthy)` in `docker compose ps`. If the API container restarts, check `docker logs nordicmart_api` for DB connection errors — usually the DB isn't ready yet and the health check interval needs adjusting.

**9:00 AM** — Standup. You report that Nginx is proxying correctly to the Node.js container. You raise a blocker: the seed script is being skipped on re-runs because Postgres skips `initdb` scripts if the data directory already exists. The workaround is to `docker compose down -v` and rebuild.

**10:30 AM** — Priya asks why `POST /api/orders` is returning a 500. You check the logs: `relation "order_items" does not exist`. The schema hasn't been applied. You confirm the volume needs to be wiped. Add a note to the `STUDENT-INSTRUCTION.md` about this exact error.

**2:00 PM** — Sprint review prep. You test the complete happy path: login → browse → add to cart → place order → check orders page. Works cleanly. You take screenshots for the demo.

**4:30 PM** — Rohan is getting CORS errors in his browser. You check — he's calling `http://localhost:3000/api/products` directly instead of going through Nginx at `http://localhost:8080/api/products`. This is why we have the reverse proxy. You update `app.js` to use `/api` (relative path) and explain why.

---

## 12. Delivery Timeline

| Week | Activity |
|---|---|
| Week 1 | Requirements, architecture design, environment setup, schema design |
| Week 2 | API development (auth, products, orders), DB schema finalised |
| Week 3 | Frontend development, Docker integration, end-to-end testing |
| Week 4 | Hardening, documentation, UAT with client, final handover |

**Total Duration:** 4 weeks
**Go-live Date:** Delivered before NordicMart's April ordering peak

---

## 13. Cost Estimation

| Item | Cost |
|---|---|
| DevOps Engineer (4 weeks) | ₹1,40,000 |
| Backend Developer (3 weeks) | ₹90,000 |
| Frontend Developer (2 weeks) | ₹60,000 |
| QA Engineer (1 week) | ₹25,000 |
| Project Manager (4 weeks, part-time) | ₹40,000 |
| **Total Project Cost** | **₹3,55,000 (~$4,200 USD)** |
| Ongoing infrastructure (VPS/cloud) | ₹3,500/month |

---

## 14. Outcomes and Business Impact

- **Zero downtime** during the April ordering window (first time in two years)
- **Deployment time** reduced from 45 minutes of risky manual steps to `docker compose up -d --build` in under 3 minutes
- **Developer onboarding** reduced from 2 days to 20 minutes
- **Staging environment** now exists for the first time — identical Compose file, different `.env`
- Marcus reported that for the first time in three years, he felt confident making changes on a Friday afternoon

---

## 15. How This Project Runs in a Real Company

In a real delivery, this project follows a rhythm that students rarely see in tutorials:

**The client doesn't care about Docker.** Ingrid Ekström cares that orders don't fail on Monday mornings. Every technical decision — the reverse proxy, the health checks, the named volume — exists to serve that business outcome.

**The real work is integration, not code.** Writing the Express routes took two days. Getting Nginx to correctly proxy WebSocket-free HTTP requests, managing container startup order, handling the case where the DB volume is pre-populated — that took four days of careful testing.

**Documentation is a deliverable.** The `STUDENT-INSTRUCTION.md` and `README.md` in this project are not afterthoughts. They were written for Marcus, who will maintain this system after CloudBlitz leaves. If Marcus can't run `docker compose up -d` and get a working system in 10 minutes without calling us, we have failed.

---

## 16. Key Learning for Students

By completing this project, you demonstrate:

- **Docker Compose multi-service architecture** — the most common pattern in real SME deployments
- **Nginx as a reverse proxy** — understanding why the browser never talks directly to Node.js
- **Container health checks and startup ordering** — production-critical, almost never covered in tutorials
- **Stateless API design** — the backend holds no session state; all auth state lives in the client token
- **Database schema design** — normalised tables, foreign keys, transactional order placement
- **Full-stack integration** — frontend → Nginx → API → PostgreSQL, all in one `docker compose up`
- **Environment variable management** — `.env.example` pattern, no hardcoded secrets

This maps directly to: **Junior DevOps Engineer, Platform Engineer, Backend Developer roles** at any company using Docker in their development or production workflow.

---

© 2026 Greamio Technologies Private Limited. All rights reserved.
