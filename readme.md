# Setup Guide Version 1.0

## Environment Configuration

### 1. Backend Environment (.env)

Create a `.env` file in the root directory:

```env
MONGO_URI=mongodb://localhost:27017/todo
```

### 2. Frontend Environment (.env.local)

Create a `.env.local` file in the `frontend` directory:

```env
NEXT_PUBLIC_API_URL=http://localhost:3000
```

## Quick Start Commands

1. **Install all dependencies:**

   ```bash
   yarn # or npm run install:all
   ```

2. **Start both services:**

   ```bash
   yarn run dev # or npm run dev
   ```

3. **Or start services separately:**

   ```bash
   # Terminal 1 - Backend
   yarn run start:dev # or npm run start:dev

   # Terminal 2 - Frontend
   yarn run frontend:dev # or npm run frontend:dev
   ```

## Access URLs

- **Backend API**: http://localhost:3000
- **Frontend App**: http://localhost:3001

## Infrastructure Setup

### 1. Start Infrastructure

```bash
./infra/local-infra-start.sh
```

### 2. Stop Infrastructure

```bash
./infra/local-infra-stop.sh
```

### 3. Access URLs

- **MongoDB**: http://localhost:8081
- **Redis**: http://localhost:5540
- **Swagger UI**: http://localhost:9090


## Local Env Start/Stop

### 1. Start Local Env

```bash
./local-env-start.sh
```

### 2. Stop Local Env

```bash
./local-env-stop.sh
```
