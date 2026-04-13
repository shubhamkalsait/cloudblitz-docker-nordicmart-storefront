# NordicMart — Container Architecture (Text Diagram)

```
┌─────────────────────────────────────────────────────────────────┐
│                        Docker Host                               │
│  ┌─────────────────────────────────────────────────────────────┐│
│  │ bridge network: nordicmart_net                               ││
│  │                                                              ││
│  │  ┌──────────────┐  :8080    ┌──────────────────────────┐    ││
│  │  │   Browser    │ ────────► │  frontend (nginx + SPA)  │    ││
│  │  └──────────────┘           │  nordicmart_frontend      │    ││
│  │                             └────────────┬─────────────┘    ││
│  │                                /api/*     │ proxy            ││
│  │                                           ▼                  ││
│  │                             ┌──────────────────────────┐    ││
│  │                             │  api (Node Express)      │    ││
│  │                             │  nordicmart_api :3000    │    ││
│  │                             └────────────┬─────────────┘    ││
│  │                                TCP 5432   │                  ││
│  │                                           ▼                  ││
│  │                             ┌──────────────────────────┐    ││
│  │                             │  db (PostgreSQL 15)      │    ││
│  │                             │  nordicmart_db           │    ││
│  │                             └────────────┬─────────────┘    ││
│  │                                           │                  ││
│  │  named volume: nordicmart_postgres_data ──┘                  ││
│  └─────────────────────────────────────────────────────────────┘│
└─────────────────────────────────────────────────────────────────┘
```

**Traffic flow**

1. User hits **port 8080** on the host (configurable via `APP_PORT`); only `frontend` publishes `${APP_PORT:-8080}:80`.
2. Static assets are served by **nginx**; `/api/*` is **reverse-proxied** to `api:3000`.
3. **API** connects to **PostgreSQL** using `DATABASE_URL` over the internal network.
4. Database files persist in **Docker volume** `nordicmart_postgres_data` (survives `docker compose down` without `-v`).
