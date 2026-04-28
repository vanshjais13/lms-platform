# Library Management System

Fresh TypeScript implementation from the supplied Excel workbook.

## Stack

- React + TypeScript frontend
- Express + TypeScript API
- PostgreSQL schema and seed data

## Run locally

```bash
npm install
npm run dev
```

The frontend runs on `http://127.0.0.1:5173` and the API runs on `http://127.0.0.1:4000`.

## Demo logins

- Admin: `adm` / `adm`
- User: `user` / `user`

## Connect PostgreSQL

1. Install PostgreSQL and make sure `psql` works in your terminal.

2. Create `.env` from the sample:

```bash
copy .env.example .env
```

3. Edit `.env` if your PostgreSQL username/password is different:

```env
PORT=4000
DATABASE_URL=postgres://postgres:postgres@localhost:5432/library_management
VITE_API_URL=http://127.0.0.1:4000
```

4. Create and seed the database:

```bash
createdb library_management
psql -d library_management -f database/schema.sql
psql -d library_management -f database/seed.sql
```

5. Start the app:

```bash
npm run dev
```

6. Test the API:

Open `http://127.0.0.1:4000/api/health`

The frontend currently has sample in-memory data for immediate UI testing. The backend is connected to PostgreSQL through `server/src/db.ts`, and API routes are available for catalog, memberships, issues, issue requests, and bootstrap loading.

Useful API endpoints:

- `GET /api/bootstrap`
- `GET /api/catalog`
- `POST /api/catalog`
- `PATCH /api/catalog/:serialNo/stock`
- `DELETE /api/catalog/:serialNo`
- `GET /api/issues`
- `POST /api/issues`
- `GET /api/issue-requests`
- `PATCH /api/issue-requests/:requestId`

## Assumptions

- Fine is calculated at 10 currency units per overdue day after the selected return date.
- Membership charges are 500 for six months, 900 for one year, and 1600 for two years.
- Books and movies share one catalog table with a `type` column.
- The Excel chart link is represented as an on-screen chart page for navigation reference.
