# MediTrack

MediTrack is a role-based hospital-management demo with separate patient, doctor, nurse, technician, and administrator experiences. The project has a React/Vite frontend and an Express/MongoDB backend.

## Requirements

- Node.js 18 or later
- A MongoDB database (MongoDB Atlas is supported)

## Local setup

1. Create the backend environment file:

   ```bash
   cd meditrack-backend
   cp .env.example .env
   ```

2. In `.env`, set a real `MONGO_URI`, a long random `JWT_SECRET`, and a strong `ADMIN_SECRET`. Never commit this file.

3. Install and start the backend:

   ```bash
   npm ci
   npm run dev
   ```

   The API is available at `http://localhost:5000`; OpenAPI documentation is at `http://localhost:5000/api/docs`.

4. In a second terminal, install and start the frontend:

   ```bash
   cd meditrack-frontend
   cp .env.example .env
   npm ci
   npm run dev
   ```

   Set `VITE_API_URL=http://localhost:5000/api` for local development.

## Demo users

Create or restore the demo users without deleting any existing database records:

```bash
cd meditrack-backend
npm run seed:users
```

The command requires `MONGO_URI` and `ADMIN_SECRET` (or `SEED_ADMIN_PASSWORD`). The default non-admin demo password is `password123`; override it with `SEED_USER_PASSWORD` before running this command outside local development.

| Role | Email | Password |
| --- | --- | --- |
| Admin | `admin@meditrack.test` | value of `SEED_ADMIN_PASSWORD` or `ADMIN_SECRET` |
| Doctor | `aisha@meditrack.test` | `password123` |
| Doctor | `brian@meditrack.test` | `password123` |
| Patient | `jane@meditrack.test` | `password123` |
| Patient | `john@meditrack.test` | `password123` |
| Nurse | `faith@meditrack.test` | `password123` |
| Technician | `kevin@meditrack.test` | `password123` |

`npm run seed` recreates hospitals, appointments, and prescriptions as well as demo accounts. It deliberately refuses to run unless you explicitly set `RESET_SEED=true`, because it deletes existing MediTrack collections:

```bash
RESET_SEED=true npm run seed
```

## Deployment

Deploy the backend and frontend as separate Vercel projects.

1. **Backend:** choose `meditrack-backend` as the project root. Set `MONGO_URI`, `MONGO_DB`, `JWT_SECRET`, `JWT_TTL`, `ADMIN_SECRET`, `APP_URL`, and `CORS_ORIGIN` in Vercel environment variables. Set both `APP_URL` and `CORS_ORIGIN` to the deployed frontend URL.
2. **Frontend:** choose `meditrack-frontend` as the project root. Set `VITE_API_URL` to the deployed backend URL plus `/api`, for example `https://your-api.vercel.app/api`.
3. Configure MongoDB Atlas Network Access to allow the deployment environment, and use a database user limited to this application database.

## Production checklist

- Replace all demo passwords and avoid running any seed command in production.
- Use a unique, high-entropy `JWT_SECRET` and `ADMIN_SECRET`.
- Verify `CORS_ORIGIN` contains only the deployed frontend origin(s) before public launch.
- Use HTTPS only, rotate database credentials, and set least-privilege MongoDB permissions.
- Back up MongoDB and verify restore procedures before storing live patient information.
- Complete a privacy, security, and regulatory review appropriate for your deployment region; this demo is not production-ready for real medical records without that work.

## Validation

```bash
cd meditrack-backend && npm test
cd ../meditrack-frontend && npm run build
```
