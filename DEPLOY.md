# Deploy LeadTrack on a VPS

Default ports (uncommon — avoids clashes with 3000/5000/3001/5001):

| Service  | Port |
|----------|------|
| Frontend | **3847** |
| Backend  | **7845** |

---

## Docker deploy (recommended)

### 1. Requirements on VPS

- Docker Engine + Docker Compose plugin
- Open firewall:

```bash
sudo ufw allow 3847/tcp
sudo ufw allow 7845/tcp
```

### 2. Clone project

```bash
cd /var/www
git clone <your-repo-url> lead_managment
cd lead_managment
```

### 3. Create `.env` at project root

```bash
cp .env.docker.example .env
nano .env
```

Set at minimum:

```env
NEXT_PUBLIC_API_URL=http://YOUR_VPS_IP:7845
MONGODB_URI=mongodb+srv://...          # Atlas or local Mongo
JWT_SECRET=long_random_secret
CLIENT_URL=http://YOUR_VPS_IP:3847
ADMIN_EMAIL=admin@example.com
ADMIN_PASSWORD=change_me
ADMIN_NAME=Admin
```

> `NEXT_PUBLIC_API_URL` is passed at **build time** into the frontend image. Change it → rebuild.

### 4. Build & start

```bash
docker compose up -d --build
docker compose ps
docker compose logs -f
```

### 5. Verify

- API: `http://YOUR_VPS_IP:7845/api/health`
- App: `http://YOUR_VPS_IP:3847`

### 6. Update after code changes

```bash
git pull
docker compose up -d --build
```

### 7. Stop / remove

```bash
docker compose down          # stop containers
docker compose down -v       # also remove volumes (if using mongo profile)
```

### Optional — MongoDB in Docker

If you don't use Atlas, enable the bundled MongoDB:

1. In `.env`, set:
   ```env
   MONGODB_URI=mongodb://mongo:27017/lead_management
   ```
2. Start with profile:
   ```bash
   docker compose --profile mongo up -d --build
   ```

---

## PM2 deploy (alternative, no Docker)

Change ports anytime via `.env` / PM2 `ecosystem.config.cjs`.

### 1. Server requirements

- Node.js **18+**
- MongoDB (local or Atlas)
- PM2: `npm i -g pm2`

Open firewall ports you use, e.g.:

```bash
sudo ufw allow 3847/tcp
sudo ufw allow 7845/tcp
```

---

### 2. Clone & install

```bash
cd /var/www/lead_managment   # your path

cd backend && npm ci --omit=dev && cd ..
cd frontned && npm ci && cd ..
```

---

### 3. Environment files

#### Backend — `backend/.env`

```bash
cp backend/.env.production.example backend/.env
nano backend/.env
```

Set at minimum:

- `MONGODB_URI`
- `JWT_SECRET` (long random string)
- `CLIENT_URL=http://YOUR_VPS_IP:3847` (or your domain)
- `PORT=7845`
- `ADMIN_EMAIL` / `ADMIN_PASSWORD`

#### Frontend — build-time API URL

```bash
cp frontned/.env.production.example frontned/.env.production
nano frontned/.env.production
```

Set:

```env
NEXT_PUBLIC_API_URL=http://YOUR_VPS_IP:7845
PORT=3847
```

> **Important:** `NEXT_PUBLIC_API_URL` must be correct **before** `npm run build`.

---

### 4. Build frontend

```bash
cd frontned
npm run build
cd ..
```

Backend has no compile step — runs directly with Node.

---

### 5. Start with PM2

From project root:

```bash
pm2 start ecosystem.config.cjs
pm2 status
pm2 logs
pm2 save
pm2 startup   # follow the printed command once
```

#### Manual start (without PM2)

```bash
# Terminal 1 — API
cd backend && npm start

# Terminal 2 — Web
cd frontned && npm run start:prod
```

---

## Nginx reverse proxy (optional)

Example for domain `leadtrack.example.com` → frontend, API on `/api`:

```nginx
server {
    listen 80;
    server_name leadtrack.example.com;

    location / {
        proxy_pass http://127.0.0.1:3847;
        proxy_http_version 1.1;
        proxy_set_header Upgrade $http_upgrade;
        proxy_set_header Connection 'upgrade';
        proxy_set_header Host $host;
        proxy_cache_bypass $http_upgrade;
    }

    location /api {
        proxy_pass http://127.0.0.1:7845;
        proxy_http_version 1.1;
        proxy_set_header Host $host;
        proxy_set_header X-Real-IP $remote_addr;
    }
}
```

If using Nginx on port 80/443, set:

- `CLIENT_URL=https://leadtrack.example.com`
- `NEXT_PUBLIC_API_URL=https://leadtrack.example.com` (if API proxied under same host)  
  **or** `https://api.leadtrack.example.com` (separate subdomain)

Then rebuild frontend / Docker image after changing `NEXT_PUBLIC_API_URL`.

---

## Port reference

| Variable | App | Default |
|----------|-----|---------|
| `PORT` | backend | 7845 |
| `PORT` | frontned | 3847 |
| `HOST` | backend | 0.0.0.0 |
| `CLIENT_URL` | backend CORS | http://localhost:3847 |
| `NEXT_PUBLIC_API_URL` | frontned | http://localhost:7845 |
