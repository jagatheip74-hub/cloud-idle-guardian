# API Documentation

## Health

- `GET /api/health`

## Authentication

- `POST /api/auth/login`

Demo credentials:

```json
{"email":"admin@cloudguardian.local","password":"admin123"}
```

## Servers

- `GET /api/servers`
- `GET /api/servers/:id`
- `POST /api/servers`
- `DELETE /api/servers/:id`
- `POST /api/servers/:id/metrics`

Agent metric submission requires `X-Agent-Token`.

## Applications

- `GET /api/applications`
- `POST /api/applications`

## Guardian and optimization

- `GET /api/guardian`
- `GET /api/recommendations`
- `POST /api/recommendations/:id/simulate`

## Operations

- `GET /api/alerts`
- `GET /api/analytics`
- `GET /api/reports/csv`
