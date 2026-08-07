# Project Documentation

This document explicitly addresses the required documentation points for the Mini ERP case study.

## 1. How the Server Was Set Up

The project follows a decoupled client-server architecture:
- **Backend (Server):** Built using **Node.js** and **Express.js**, completely written in strict **TypeScript**. 
  - **Prisma ORM** is used to bridge the application logic with the database.
  - **Zod** is used for request payload validation.
  - **JWT (JSON Web Tokens)** handles stateless, role-based authentication.
- **Frontend (Client):** Bootstrapped using **Vite** with **React 18** and **TypeScript**. It utilizes React Router for client-side routing and Axios for API communication.
- **Database:** Set up locally with **SQLite** for zero-configuration testing. The Prisma schema is structured so it can be swapped to PostgreSQL simply by changing the provider string and connection URL.

## 2. How Environment Variables Are Managed

Environment variables are kept out of source control and managed locally using `.env` files:
- **Backend:** A `.env` file in the `backend/` directory stores sensitive keys.
  - `DATABASE_URL`: Connection string for Prisma (e.g., `"file:./dev.db"`).
  - `JWT_SECRET`: Secret key for signing authentication tokens.
  - `PORT`: The port on which the Express server runs (defaults to `5000`).
- **Frontend:** A `.env` file in the `frontend/` directory stores configuration exposed to the Vite build process.
  - `VITE_API_URL`: Points to the backend endpoint (e.g., `http://localhost:5000/api`).

## 3. How to Run the Project Locally

**Prerequisites:** You must have Node.js (v18+) and npm installed.

### Backend Start
Open a terminal in the root folder and run:
```bash
cd backend
npm install
npm run db:generate   # Generates the Prisma client
npm run db:push       # Pushes schema to the local SQLite db
npm run db:seed       # Seeds the database with default users and mock data
npm run dev           # Starts the backend on http://localhost:5000
```

### Frontend Start
Open a **new** terminal in the root folder and run:
```bash
cd frontend
npm install
npm run dev           # Starts the frontend on http://localhost:5173
```

*Note: Once started, you can log in using `admin@erp.com` with the password `password123`.*

## 4. How to Deploy the Project

If you wish to deploy the project to the cloud using free platforms, follow these steps:

**Database (Supabase / Neon):**
1. Create a free PostgreSQL database on Neon.tech or Supabase.
2. Copy the Connection URI.

**Backend (Render / Railway):**
1. Connect your GitHub repository to Render as a "Web Service".
2. Set the Build Command to: `npm install && npx prisma generate`
3. Set the Start Command to: `npm run build && npm start`
4. In the Environment Variables section, add your `DATABASE_URL` and `JWT_SECRET`.

**Frontend (Vercel / Netlify):**
1. Connect your GitHub repository to Vercel.
2. Ensure the Framework Preset is set to "Vite".
3. In Environment Variables, add `VITE_API_URL` pointing to your deployed Render backend URL.
4. Click Deploy.

*(Note: Advanced AWS deployment instructions are also available in `AWS_DEPLOYMENT_GUIDE.md`)*

## 5. Any Assumptions Made

1. **Stock Integrity:** It is assumed that stock levels must NEVER be allowed to drop below 0. If a sales challan attempts to deduct more stock than is available, the backend transaction will roll back and return a `400 Bad Request` error.
2. **Draft Challans:** It is assumed that Challans in a "DRAFT" state are purely preparatory and do not physically deduct inventory stock. Stock is only deducted when the status changes to "CONFIRMED".
3. **Product Snapshots:** It is assumed that historical sales records should not change if a product's name or price changes in the future. Therefore, product details (name, SKU, price) are snapshotted and saved into the `ChallanItem` table at the moment of creation.
4. **Local Evaluation:** It is assumed the evaluator prefers a frictionless local setup. Therefore, the project utilizes SQLite by default so no Docker containers or standalone database servers are required to run the code.
