# Infrastructure

This project uses **Docker Compose** as the **IaC** surface (no separate Terraform in-repo):

- **`docker-compose.yml`** — networks, volumes, services `db`, `api`, `web`
- **`docker/postgres/init.sql`** — seed data

```bash
docker compose up -d --build
```

For a cloud extension, mirror the same topology on **ECS** or **Kubernetes** using the same images.
