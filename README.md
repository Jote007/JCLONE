# EV Kenya — Electric Vehicle Marketplace

Kenya's premier marketplace for electric vehicles. Browse, filter, and reserve EVs with secure escrow down payments via Pesapal.

## Tech Stack

- **Frontend**: Next.js 14 (App Router, TypeScript, Tailwind CSS)
- **Backend**: Node.js + Express + TypeScript + Prisma ORM v7
- **Database**: PostgreSQL 16
- **Payments**: Pesapal (Kenyan payment aggregator — M-Pesa, Visa, Bank Transfer)

---

## Project Structure

```
JCLONE/
├── frontend/          # Next.js 14 app (App Router)
├── backend/           # Express API + Prisma ORM
│   ├── src/
│   │   ├── index.ts          # Entry point
│   │   ├── lib/
│   │   │   ├── prisma.ts     # Prisma client (Prisma v7 + pg adapter)
│   │   │   └── pesapal.ts    # Pesapal API integration
│   │   ├── routes/
│   │   │   ├── vehicles.ts   # Vehicle CRUD routes
│   │   │   └── payments.ts   # Payment initiation, IPN, status
│   │   └── seed.ts           # Database seeder
│   ├── prisma/
│   │   └── schema.prisma     # Database schema
│   └── prisma.config.ts      # Prisma v7 configuration
└── docker-compose.yml        # PostgreSQL + backend services
```

---

## Quick Start

### 1. Prerequisites

- Node.js 18+
- Docker & Docker Compose (for PostgreSQL)
- Pesapal sandbox credentials (sign up at [developer.pesapal.com](https://developer.pesapal.com))

### 2. Clone & Install Dependencies

```bash
# Install backend dependencies
cd backend
npm install

# Install frontend dependencies
cd ../frontend
npm install
```

### 3. Environment Variables

**Backend** — copy and fill in:
```bash
cp backend/.env.example backend/.env
```

Required values in `backend/.env`:
```
DATABASE_URL="postgresql://postgres:password@localhost:5432/ev_platform"
PORT=4000
FRONTEND_URL=http://localhost:3000
PESAPAL_CONSUMER_KEY=your_pesapal_consumer_key
PESAPAL_CONSUMER_SECRET=your_pesapal_consumer_secret
PESAPAL_API_URL=https://cybqa.pesapal.com/pesapalv3
PESAPAL_IPN_URL=http://your-server.com/api/payments/ipn
```

> For sandbox testing, use `https://cybqa.pesapal.com/pesapalv3`.
> For production, use `https://pay.pesapal.com/v3`.

**Frontend** — copy and fill in:
```bash
cp frontend/.env.local.example frontend/.env.local
```

```
NEXT_PUBLIC_API_URL=http://localhost:4000/api
```

### 4. Start PostgreSQL via Docker

```bash
docker-compose up -d postgres
```

### 5. Run Database Migrations & Seed

```bash
cd backend

# Run migrations
npm run db:migrate

# Seed with sample vehicles
npm run db:seed
```

### 6. Start Development Servers

```bash
# Terminal 1 — Backend
cd backend
npm run dev

# Terminal 2 — Frontend
cd frontend
npm run dev
```

- Frontend: http://localhost:3000
- Backend API: http://localhost:4000
- Health check: http://localhost:4000/health

---

## API Endpoints

### Vehicles

| Method | Path | Description |
|--------|------|-------------|
| GET | `/api/vehicles` | List vehicles (supports `brand`, `minRange`, `maxRange`, `year`, `minYear`, `maxYear` query params) |
| GET | `/api/vehicles/:id` | Get vehicle by ID |
| GET | `/api/vehicles/brands` | List all brands |
| GET | `/api/vehicles/filters/meta` | Get filter metadata (years, range min/max) |

### Payments

| Method | Path | Description |
|--------|------|-------------|
| POST | `/api/payments/initiate` | Initiate a Pesapal payment for a vehicle down payment |
| POST | `/api/payments/ipn` | Pesapal IPN webhook callback |
| GET | `/api/payments/status/:orderId` | Get order/payment status |

---

## Database Schema

- **Brand** — EV manufacturers (BYD, Tesla, Nissan, VW, Hyundai)
- **Vehicle** — EV listings with specs, pricing, images
- **Order** — Customer reservations with Pesapal tracking

---

## Docker Compose (Full Stack)

To run the full stack including the backend in Docker:

```bash
# Create a .env file at repo root with Pesapal credentials:
PESAPAL_CONSUMER_KEY=your_key
PESAPAL_CONSUMER_SECRET=your_secret
PESAPAL_IPN_URL=https://your-server.com/api/payments/ipn

# Start all services
docker-compose up -d
```

---

## Prisma Notes (v7 Breaking Changes)

This project uses **Prisma v7**, which has breaking changes from v5/v6:

- The `url` field in `datasource db` block in `schema.prisma` is no longer supported
- Database URL is configured in `prisma.config.ts` via the `datasource.url` option
- `PrismaClient` requires either an `adapter` (e.g. `@prisma/adapter-pg`) or `accelerateUrl`
- This project uses `@prisma/adapter-pg` with the `pg` npm package for direct PostgreSQL connections

---

## Pesapal Integration

1. Register for a Pesapal developer account at [developer.pesapal.com](https://developer.pesapal.com)
2. Get your sandbox Consumer Key and Consumer Secret
3. Set `PESAPAL_IPN_URL` to your publicly accessible server URL (use ngrok for local development)
4. The IPN endpoint `/api/payments/ipn` handles Pesapal payment notifications

---

## License

MIT — built for Kenya's clean energy future.
