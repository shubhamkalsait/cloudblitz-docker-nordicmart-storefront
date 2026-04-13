# Monitoring (local / Compose)

- **Container health:** `docker compose ps` — all **healthy** or **running**
- **Logs:** `docker compose logs -f api db`
- **Metrics (extension):** Prometheus + Grafana sidecars; not included in core lab

**Quick checks:**

```bash
curl -s http://localhost:8080/api/health | jq .
docker stats --no-stream
```
