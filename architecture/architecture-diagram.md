# NordicMart — Container Architecture (Text Diagram)

```
┌─────────────────────────────────────────────────────────────────┐
│                        Docker Host                               │
│  ┌─────────────────────────────────────────────────────────────┐│
│  │ bridge network: nordicmart_net (nordic_internal)             ││
│  │                                                              ││
│  │  ┌──────────────┐    :80      ┌─────────────────────────┐   ││
│  │  │   Browser    │ ──────────► │  web (nginx + Vite SPA) │   ││
│  │  └──────────────┘             │  nordicmart-web         │   ││
│  │                                 └───────────┬─────────────┘   ││
│  │                                    /api/*    │ proxy          ││
│  │                                              ▼                ││
│  │                                 ┌─────────────────────────┐   ││
│  │                                 │  api (Node Express)     │   ││
│  │                                 │  nordicmart-api :3000   │   ││
│  │                                 └───────────┬─────────────┘   ││
│  │                                    TCP 5432   │                ││
│  │                                              ▼                ││
│  │                                 ┌─────────────────────────┐   ││
│  │                                 │  db (PostgreSQL 16)     │   ││
│  │                                 │  nordicmart-db          │   ││
│  │                                 └───────────┬─────────────┘   ││
│  │                                              │                ││
│  │  named volume: postgres_data ────────────────┘                ││
│  └──────────────────────────────────────────────────────────────┘│
└─────────────────────────────────────────────────────────────────┘
```

**Traffic flow**

1. User hits **port 80** on the host; only `web` publishes `80:80`.
2. Static assets are served by **nginx**; `/api/*` is **reverse-proxied** to `api:3000`.
3. **API** connects to **PostgreSQL** using `DATABASE_URL` over the internal network.
4. Database files persist in **Docker volume** `nordicmart_postgres_data` (survives `docker compose down` without `-v`).
