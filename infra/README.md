# Infrastructure

This project uses **Docker Compose** as the **IaC** surface (no separate Terraform in-repo):

- **`docker-compose.yml`** — networks, volumes, services `db`, `api`, `frontend`
- **`database/schema.sql`** — table definitions (mounted as `01_schema.sql`)
- **`database/seed.sql`** — demo data (mounted as `02_seed.sql`)

```bash
docker compose up -d --build
```

For a cloud extension, mirror the same topology on **ECS** or **Kubernetes** using the same images.
