# NordicMart — Troubleshooting

## Port 8080 already in use

**Symptom**: `bind: address already in use` on `0.0.0.0:8080`.

**Fix**: Edit `APP_PORT` in `.env` (e.g. `APP_PORT=9090`) and restart with `docker compose up -d`.

## API returns 502 from nginx

**Symptom**: Browser shows nginx 502; `api` container unhealthy.

**Checks**:

```bash
docker compose logs api
docker compose exec api wget -qO- http://127.0.0.1:3000/health
```

**Common causes**: DB not ready (wait for `healthy`), wrong `DATABASE_URL`.

## Database empty after recreate

**Symptom**: `products` table missing.

**Cause**: Volume removed with `docker compose down -v` or fresh volume.

**Fix**: Re-run stack; `database/schema.sql` and `database/seed.sql` run automatically on first initialisation of an empty data directory.

## Apple Silicon build slowness

Use BuildKit (default in recent Docker). Ensure enough RAM allocated in Docker Desktop.
