# Sonometri DB Architecture & Egress Trade-Off Study

> **Author:** William Anthony  
> **Date:** December 6, 2026  
> **Target System:** `sonometri-db` (Acoustic / Sensor Web Platform)  
> **Selected Architecture:** Oracle Cloud Infrastructure (OCI) Always Free — **PostgreSQL 16 + TimescaleDB + PgBouncer (TLS)** with **10 TB/month free outbound network transfer**

---

## 1. Problem Statement

On December 4, 2026 — just **4 days** into the monthly billing cycle — the `sonometri-db` PostgreSQL instance on Neon Free Tier hit **96% (4.8 GB of 5 GB)** of its monthly public network transfer allowance:

- **Observed burn rate:** ~1.2 GB/day (projected **~36 GB/month**)
- **Primary causes on sensor / acoustic web dashboards:**
  1. Repeated polling of raw historical time-series rows (`SELECT *` without incremental cursors or DB-side aggregation).
  2. Lack of a shared read cache (`Cache-Control` edge cache or Redis) in front of PostgreSQL, causing every browser poll to re-query Postgres over the public network.
  3. Transferring heavy payloads or full `pg_dump` exports over the public internet.

---

## 2. Why Multi-Account Free-Tier Rotation Was Rejected

An initial idea was to chain multiple Neon Free Tier accounts across separate email addresses to extend the 5 GB limit. This approach was **rejected** for both policy and engineering reasons:

1. **Terms of Service violation:** Cycling multiple free-tier accounts to evade per-account usage limits violates provider acceptable-use policies and risks suspension of every linked database.
2. **Split-brain data corruption:** Four accounts mean four isolated PostgreSQL instances. Switching `DATABASE_URL` mid-month fragments time-series history across separate databases and breaks continuity for charts, analytics, and queries.
3. **Insufficient math:** Even 4 × 5 GB = 20 GB would still exhaust around Day 16 at a ~1.2 GB/day burn rate.

The proper engineering solution is **one single, durable database with massive legitimate egress capacity**, paired with **time-series rollups and read caching**.

---

## 3. 2026 Database & Egress Research Matrix

| Platform | Engine | Monthly Free Egress / Transfer | Free Storage & Compute | Trade-Off Assessment |
| --- | --- | --- | --- | --- |
| **Oracle Cloud Always Free (Selected)** | Self-hosted **PostgreSQL 16 + TimescaleDB** | **10 TB/month FREE** (2,000× Neon Free) | Up to 4 ARM Ampere A1 OCPUs, 24 GB RAM, 200 GB block storage | **Winner.** Full drop-in PostgreSQL compatibility, native time-series compression & rollups via TimescaleDB, zero egress anxiety. Requires initial Linux/Docker setup. |
| **Cloudflare R2 + D1** | Object Storage + SQLite | **\$0 Unlimited Egress (R2)**; 5M row reads/day (D1) | 10 GB R2 + 5 GB D1 (500 MB/db) | Best companion for offloading WAV/audio/binary files at \$0 egress; D1 requires rewriting Postgres SQL to SQLite. |
| **Upstash Redis (Cache Layer)** | Serverless Redis | **200 GB/month free bandwidth** | 250 MB memory, 500k commands/mo | Excellent read-cache layer in front of Postgres, not a primary relational database. |
| **Aiven Free PostgreSQL** | Managed PostgreSQL | Network transfer included (no 5 GB hard cap) | 1 GB disk, 1 GB RAM, max 20 connections | Easy drop-in managed Postgres, but pauses after inactivity and has tight 1 GB / 20-connection ceiling. |
| **Turso Free Tier** | libSQL (SQLite) | 500M row reads/mo, 10M writes/mo | 5 GB storage, up to 100 DBs | Great for SQLite web apps, requires migrating off PostgreSQL. |
| **TiDB Cloud Starter** | Distributed SQL (MySQL / PG-compat) | 250M Request Units/mo | 5–25 GiB depending on cluster config | High throughput managed serverless SQL, but not native PostgreSQL + TimescaleDB. |
| **Azure for Students (GitHub Student Pack)** | Managed Postgres or VM | Covered by **\$100/year student credit** | Flexible (no credit card required with `.ac.id`) | Strong legitimate student fallback; credits expire annually. |
| **MongoDB Atlas (GitHub Student Pack)** | Document / Time-Series DB | Covered by **\$50 Atlas credit** | Flexible | Requires NoSQL schema migration from PostgreSQL. |
| **Neon Free / Supabase Free** | Managed PostgreSQL | **5 GB/month** | 500 MB DB storage | Same 5 GB egress ceiling; migrating Neon → Supabase without caching does not solve the transfer cap. |
| **Neon Launch Plan (Paid)** | Managed PostgreSQL | **500 GB/month included** | Usage-based (\$0.09–\$0.10/GB overage) | Zero-migration paid scaling option if managed serverless Postgres is required. |

---

## 4. Why This Architecture Was Selected

Choosing **Oracle Cloud Always Free (Ampere A1 ARM) running PostgreSQL 16 + TimescaleDB + PgBouncer (TLS)** wins on every engineering criterion for `sonometri-db`:

1. **2,000× Egress Headroom:** **10 TB/month free outbound transfer** eliminates monthly transfer cutoffs even under heavy live dashboard polling.
2. **Zero Code Rewrite:** Existing PostgreSQL schemas, queries, ORMs (Prisma, Drizzle, SQLAlchemy, `pg`), and SQL types work out of the box — only `DATABASE_URL` changes.
3. **Built for Acoustic & Sensor Time-Series (`TimescaleDB`):**
   - **Hypertables** automatically partition sensor readings by time.
   - **Continuous Aggregates** pre-compute 1-minute / 1-hour decibel & spectral rollups so web charts fetch ~100 summary rows instead of scanning tens of thousands of raw samples.
   - **Native Compression** reduces historical disk footprint by 70–90%.
4. **Serverless-Safe Connection Pooling (`PgBouncer`):** Web platforms hosted on Vercel/Cloudflare open bursts of short-lived connections. PgBouncer in `transaction` mode absorbs up to 500 concurrent client connections into 25 persistent Postgres backend connections over TLS on port `6432`.
5. **Security & Zero-Egress Backups:** Raw PostgreSQL port `5432` stays private inside the Docker bridge network; only TLS-enforced PgBouncer (`6432`) and SSH (`22`) are exposed through UFW + OCI Security Lists. Daily `pg_dump` snapshots stay local on the VM (0 bytes of public egress).

---

## 5. System Architecture Flow

```mermaid
flowchart LR
    Browser["Web Users & Dashboard"] -->|"HTTPS + Edge Cache (s-maxage=10)"| WebApp["Web App / API (Vercel / Backend)"]
    Sensors["Acoustic Sensors / Edge Nodes"] -->|"Ingest API"| WebApp
    WebApp -->|"TLS (sslmode=require) :6432"| PgBouncer["PgBouncer (Transaction Pooler)"]
    PgBouncer -->|"Internal Docker Network :5432"| PG["PostgreSQL 16 + TimescaleDB"]
    PG -->|"Hypertables + 1m Continuous Aggregates"| PG
    PG -->|"Daily Local Cron pg_dump (0 Public Egress)"| Backups["Local Compressed Backups (/backups)"]
    WebApp -.->|"Optional Audio / WAV Files ($0 Egress)"| R2["Cloudflare R2 Object Storage"]
```

---

## 6. How It Works: Production Deployment & Migration Blueprint

### A. Oracle Cloud VM Configuration (Singapore `ap-singapore-1`)
- **Shape:** `VM.Standard.A1.Flex` (Ampere ARM64), 2–4 OCPUs, 12–24 GB RAM, 50 GB Boot Volume
- **OS:** Ubuntu 24.04 Minimal `aarch64`
- **Networking:** Reserve a static Public IPv4; allow ingress TCP `22` (SSH) and TCP `6432` (PgBouncer TLS) only
- **Tip:** If Free Tier ARM capacity is temporarily full in Singapore, upgrading to PAYG while staying strictly inside Always Free quotas (≤ 4 A1 OCPUs, ≤ 24 GB RAM, ≤ 200 GB storage, ≤ 10 TB egress) remains **\$0/month** — add a \$1 OCI Budget Alert as a guardrail.

### B. Container Stack (`docker-compose.yml`)

```yaml
services:
  postgres:
    image: timescale/timescaledb:latest-pg16
    container_name: sonometri-postgres
    restart: unless-stopped
    env_file: .env
    command:
      - postgres
      - -c
      - shared_buffers=2GB
      - -c
      - effective_cache_size=6GB
      - -c
      - work_mem=32MB
      - -c
      - max_connections=100
      - -c
      - shared_preload_libraries=timescaledb,pg_stat_statements
      - -c
      - password_encryption=scram-sha-256
      - -c
      - ssl=on
      - -c
      - ssl_cert_file=/etc/postgres/certs/server.crt
      - -c
      - ssl_key_file=/etc/postgres/certs/server.key
    volumes:
      - pgdata:/var/lib/postgresql/data
      - ./certs:/etc/postgres/certs:ro
      - ./backups:/backups
    healthcheck:
      test: ["CMD-SHELL", "pg_isready -U ${POSTGRES_USER} -d ${POSTGRES_DB}"]
      interval: 10s
      timeout: 5s
      retries: 5

  pgbouncer:
    image: edoburu/pgbouncer:latest
    container_name: sonometri-pgbouncer
    restart: unless-stopped
    depends_on:
      postgres:
        condition: service_healthy
    environment:
      DATABASE_URL: "postgres://${POSTGRES_USER}:${POSTGRES_PASSWORD}@postgres:5432/${POSTGRES_DB}"
      POOL_MODE: "transaction"
      MAX_CLIENT_CONN: "500"
      DEFAULT_POOL_SIZE: "25"
      AUTH_TYPE: "scram-sha-256"
      CLIENT_TLS_SSLMODE: "require"
      CLIENT_TLS_KEY_FILE: "/etc/pgbouncer/certs/server.key"
      CLIENT_TLS_CERT_FILE: "/etc/pgbouncer/certs/server.crt"
      SERVER_TLS_SSLMODE: "require"
    ports:
      - "6432:5432"
    volumes:
      - ./certs:/etc/pgbouncer/certs:ro

volumes:
  pgdata:
```

### C. One-Shot Neon → Oracle Migration

```bash
# 1. Dump once from Neon
docker exec -i sonometri-postgres pg_dump \
  "postgresql://<NEON_USER>:<NEON_PASS>@<NEON_HOST>/<NEON_DB>?sslmode=require" \
  --format=custom --no-owner --no-acl \
  > ~/sonometri-db/backups/neon_migration.dump

# 2. Restore into Oracle PostgreSQL + TimescaleDB
docker exec -i sonometri-postgres pg_restore \
  --username=sonometri_app --dbname=sonometri \
  --no-owner --no-acl --clean --if-exists \
  < ~/sonometri-db/backups/neon_migration.dump

# 3. Verify row counts
docker exec -it sonometri-postgres psql -U sonometri_app -d sonometri -c \
  "SELECT schemaname, relname, n_live_tup FROM pg_stat_user_tables ORDER BY n_live_tup DESC;"
```

### D. Application-Side Egress & Latency Guardrails

1. **Audit heaviest queries via `pg_stat_statements`:**
   ```sql
   SELECT query, calls, rows, round(mean_exec_time::numeric, 2) AS avg_ms
   FROM pg_stat_statements
   ORDER BY rows DESC
   LIMIT 10;
   ```
2. **Stop `SELECT *` and full-history polling:** Query only required columns with cursor-based incremental fetches (`WHERE created_at > $last_ts`) and DB-side `time_bucket` rollups.
3. **Cache shared read routes:** Set `Cache-Control: public, s-maxage=10, stale-while-revalidate=30` on read-only dashboard endpoints (or place Upstash Redis in front of hot routes).
4. **Offload large audio/binary files:** Store WAV recordings or spectrogram images in **Cloudflare R2** (\$0 egress) and store only lightweight metadata + URLs in PostgreSQL.

---

## 7. Cutover Verification Checklist

- [ ] OCI `VM.Standard.A1.Flex` created in `ap-singapore-1` with Reserved Public IPv4
- [ ] UFW + OCI Security List restricted to TCP `22` and TCP `6432`
- [ ] `docker compose ps` shows both `sonometri-postgres` and `sonometri-pgbouncer` healthy
- [ ] Neon dump restored and `pg_stat_user_tables` row counts match source 100%
- [ ] App `DATABASE_URL` updated to `postgresql://sonometri_app:<PASS>@<OCI_IP>:6432/sonometri?sslmode=require` and live reads/writes verified
- [ ] Daily local cron backup tested and verified in `/home/ubuntu/sonometri-db/backups`
