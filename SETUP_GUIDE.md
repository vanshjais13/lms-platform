# Library Management System Setup Guide

Follow these steps after cloning the project from GitHub.

## 1. Clone the Project

```bash
git clone YOUR_GITHUB_REPO_URL
cd LMS-MERN
```

Replace `YOUR_GITHUB_REPO_URL` with the actual GitHub repository link.

## 2. Install Dependencies

```bash
npm install
```

## 3. Install PostgreSQL

Install PostgreSQL on your system.

Check that PostgreSQL is available:

```bash
psql --version
```

## 4. Create `.env` File

In the root folder of the project, create a file named `.env`.

Add this:

```env
PORT=4000
DATABASE_URL=postgres://postgres:postgres@localhost:5432/library_management
VITE_API_URL=http://127.0.0.1:4000
```

If your PostgreSQL password is different, update this part:

```env
DATABASE_URL=postgres://postgres:YOUR_PASSWORD@localhost:5432/library_management
```

## 5. Create the Database

Run:

```bash
createdb library_management
```

If `createdb` does not work, run:

```bash
psql -U postgres
```

Then inside PostgreSQL:

```sql
CREATE DATABASE library_management;
\q
```

## 6. Run Schema and Seed Files

```bash
psql -U postgres -d library_management -f database/schema.sql
psql -U postgres -d library_management -f database/seed.sql
```

## 7. Start the Project

```bash
npm run dev
```

Frontend:

```text
http://127.0.0.1:5173
```

Backend:

```text
http://127.0.0.1:4000
```

Backend health check:

```text
http://127.0.0.1:4000/api/health
```

## 8. Login Credentials

Default Admin:

```text
User ID: adm
Password: adm
```

Default User:

```text
User ID: user
Password: user
```

You can also create a new user or admin account from the Sign Up form.

## 9. Files to Push to GitHub

Push these:

```text
client/
server/
database/
package.json
package-lock.json
README.md
SETUP_GUIDE.md
.env.example
.gitignore
```

Do not push these:

```text
.env
node_modules/
dist/
*.log
```

These are already covered by `.gitignore`.
