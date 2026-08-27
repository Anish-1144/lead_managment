# School Leads Call Tracker — Backend

Express + MongoDB API for importing, tracking, and exporting school sales leads.

## Setup

```bash
cp .env.example .env   # set MONGODB_URI
npm install
npm run dev
```

## Endpoints

| Method | Route | Purpose |
|--------|-------|---------|
| GET | `/api/health` | Health check |
| POST | `/api/auth/register` | Register |
| POST | `/api/auth/login` | Login |
| GET | `/api/auth/me` | Current user (Bearer) |
| POST | `/api/leads/upload` | Import `.xlsx` (`file` field) |
| GET | `/api/leads` | List/filter (`category`, `status`, `city`, `search`, `page`, `limit`) |
| GET | `/api/leads/:id` | Lead detail |
| PATCH | `/api/leads/:id/status` | Update status + history `{ status, note }` |
| PATCH | `/api/leads/:id` | Edit lead fields |
| GET | `/api/leads/duplicates` | Unresolved duplicate flags |
| POST | `/api/leads/duplicates/:flagId/merge` | Merge `{ keepId, discardId }` |
| GET | `/api/leads/followups?range=today\|overdue\|upcoming` | Dynamic follow-ups |
| GET | `/api/leads/export` | Download `.xlsx` by category |
| GET | `/api/leads/stats` | Counts by category/status |

## Tests

```bash
npm run test:normalize
```
