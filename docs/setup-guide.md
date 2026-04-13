# NordicMart — Setup Guide

## 1. Install Docker

- **macOS**: Docker Desktop
- **Linux**: Docker Engine + Compose plugin

Verify:

```bash
docker version
docker compose version
```

## 2. Clone and configure

```bash
cd docker-nordicmart-storefront
cp .env.example .env
```

Edit `.env` if you need non-default credentials. If you change DB password, update `DATABASE_URL` accordingly.

## 3. Start the stack

```bash
chmod +x scripts/setup.sh
./scripts/setup.sh
```

Or manually:

```bash
docker compose up -d --build
```

## 4. Validate

```bash
curl -s http://localhost:8080/api/health | jq .
curl -s http://localhost:8080/api/products | jq '.[0]'
docker compose ps
docker volume inspect nordicmart_postgres_data
```

## 5. Tear down

```bash
docker compose down
```

Preserve DB data (default). To wipe the database volume:

```bash
docker compose down -v
```
