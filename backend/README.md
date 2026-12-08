# Lawn Management

This repository contains a React/Vite frontend and an Express/MongoDB backend. To use it independently, connect it only to accounts and services that you own or are authorized to use.

## Important before running

The existing ignored `backend/.env` and `frontend/.env` are local machine configuration and are not changed by this guide. Before starting either app, replace the database and provider settings with accounts you own. In particular, do not start the backend while its `MONGO_URI` points to the internship/team database, and do not use team/customer data without permission.

Credentials previously present in tracked setup documentation have been removed. If any were real, rotate them with their providers; removing them from the current files does not remove them from Git history.

## Local setup

Prerequisites: Node.js, a MongoDB database you own (local MongoDB or your own MongoDB Atlas cluster), and Redis if you want Redis-backed caching/session features.

1. Copy `backend/.env.example` to `backend/.env` and set your own database URI and a long random `JWT_SECRET`.
2. Set `PORT=8080` in the backend environment, matching the frontend's default API URL.
3. Configure the integrations you plan to use (details below). Never commit `.env` files or service-account credentials.
4. Install and start the backend:

   ```powershell
   cd backend
   npm install
   npm run dev
   ```

5. Copy `frontend/.env.example` to `frontend/.env`, add your own Firebase web app settings if you want push notifications, then install and start the frontend:

   ```powershell
   cd frontend
   npm install
   npm run dev
   ```

The Vite frontend is configured for `http://localhost:3000`; `VITE_API_URL` should be the backend origin, such as `http://localhost:8080` (without `/api`).

## Initial administrator

Set `SUPERADMIN_NAME`, `SUPERADMIN_EMAIL`, and a unique `SUPERADMIN_PASSWORD` in your private `backend/.env`, then run `npm run bootstrap:superadmin` from the `backend` directory. This creates or promotes the initial SuperAdmin account. After signing in, use **Staff & Accounts** to create Admin, Manager, and Staff accounts. Never commit these credentials.

## Your provider accounts

- **MongoDB:** Create a separate database/user. Set `MONGO_URI` in `backend/.env`; never reuse the team database credentials.
- **JWT:** Generate a new unpredictable `JWT_SECRET` for your own installation.
- **Redis:** Set `REDIS_URL` to your own Redis instance. The backend can start without Redis, but Redis-backed features will not be available.
- **Cloudinary:** Set `ENABLE_CLOUDINARY=true` and your own `CLOUDINARY_CLOUD_NAME`, `CLOUDINARY_API_KEY`, and `CLOUDINARY_API_SECRET` for uploads and generated PDFs.
- **Email:** Set `ENABLE_EMAIL=true`, your own `BREVO_API_KEY`, and a verified sender address in `EMAIL_USER`.
- **Firebase push notifications:** Set `VITE_ENABLE_FIREBASE=true`, your own Firebase web configuration, and VAPID key in `frontend/.env`. Set `FIREBASE_CREDENTIALS_FILE` in `backend/.env` to your own Firebase Admin service-account JSON file. The Firebase web config is public client configuration, but must refer to your own Firebase project.

Optional integrations are unavailable until their own credentials are configured. The app should still be used only with data and services you control.

## Deployment

For hosted deployment, set frontend `VITE_API_URL` to your backend's public HTTPS origin. Set backend `NODE_ENV=production`, `MONGO_URI`, `JWT_SECRET`, `PORT`, `CLIENT_URL`, and `FRONTEND_URL`; use the frontend origin (scheme and hostname, no path) for both URL settings. Set secrets in the hosting provider's secret/environment settings, not in source files, and replace every placeholder in the example environment file. Do not deploy against a shared or development database.

## Notes

- `backend/seeder.js` is not present in this repository; the old seed instructions have been removed. Do not assume a demo admin account exists.
- Firebase push notifications require both the frontend Firebase web app settings and backend Admin credentials to belong to the same Firebase project.
