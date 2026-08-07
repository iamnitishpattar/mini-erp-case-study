# Mini ERP & CRM Operations Portal

A full-stack operations portal built for wholesale/distribution companies. Features include role-based authentication, customer CRM, inventory management with stock ledger tracking, and transactional sales challan generation.

## 🚀 Tech Stack

### Backend
- **Node.js + Express.js**
- **TypeScript** (Strict mode)
- **Prisma ORM** (Configured for SQLite/Postgres)
- **Zod** (Schema validation)
- **JWT & bcrypt** (Authentication & Security)

### Frontend
- **React 18** (Vite)
- **TypeScript**
- **Axios** (API Client with interceptors)
- **React Router v6**
- **Custom CSS Design System** (Zero dependencies, fully responsive dark mode)

## ✨ Core Features

1. **Role-Based Access Control (RBAC)**
   - Roles: `ADMIN`, `SALES`, `WAREHOUSE`, `ACCOUNTS`.
   - UI and API routes are conditionally protected based on the user's role.

2. **Customer CRM**
   - Create and manage customer profiles (Retail, Wholesale, Distributor).
   - Track follow-up dates and attach chronological follow-up notes.

3. **Product & Inventory Management**
   - Catalog management (SKU, categories, pricing).
   - Track current stock levels and set Minimum Stock Alerts.
   - Dedicated ledger to track all manual Stock IN/OUT movements.

4. **Sales Challans**
   - Create a multi-item challan saved in a `DRAFT` state.
   - When confirmed, the backend performs a transactional check to ensure sufficient stock exists for all items before reducing inventory and finalizing the challan.

## 🛠️ Local Development Setup

### 1. How the Server Was Set Up
The backend is a Node.js (Express) application strictly typed with TypeScript. It uses Prisma ORM to interact with the database. The frontend is a React 18 SPA bootstrapped with Vite. Both run concurrently in development mode.

### 2. How Environment Variables Are Managed
Environment variables are managed securely using `.env` files. 
- In the `backend/`, a `.env` file must contain the `DATABASE_URL`, `JWT_SECRET`, and `PORT`. 
- In the `frontend/`, Vite utilizes `.env` files (e.g., `VITE_API_URL`) to configure the backend API endpoint dynamically across environments.

### 3. How to Run the Project Locally
**Prerequisites:** Node.js v18+ and npm.

**Backend Setup:**
```bash
cd backend
npm install
# Setup the database and seed test data
npm run db:push
npm run db:seed
# Start the development server (runs on http://localhost:5000)
npm run dev
```

**Frontend Setup:**
```bash
# In a new terminal window
cd frontend
npm install
# Start the Vite development server (runs on http://localhost:5173)
npm run dev
```

## 🔐 Default Seeded Credentials
When you run the seed script, the following demo users are created (Password for all: `password123`):
- admin@erp.com
- sales@erp.com
- warehouse@erp.com
- accounts@erp.com

## ☁️ How to Deploy the Project
Deployment instructions are fully documented in the `AWS_DEPLOYMENT_GUIDE.md` file located in the root directory. It covers deploying the Database to Amazon RDS, the Backend to Elastic Beanstalk, and the Frontend to S3 + CloudFront.

## 💡 Any Assumptions Made
1. **Stock Validation:** It is assumed that stock must NEVER go below 0. If a challan tries to deduct more stock than available, the entire transaction is rolled back and an error is returned.
2. **Product Snapshots:** It is assumed that historical challans should not change if a product's name or price changes in the future, which is why product snapshot data is saved in the `ChallanItem` table.
3. **Draft Challans:** It is assumed that Draft challans do not affect inventory levels until they are moved to the "Confirmed" state.
4. **Local Database:** It is assumed the reviewer will evaluate this locally, so a `docker-compose.yml` file is provided for Postgres, but the Prisma schema can be easily switched to SQLite for zero-setup execution.

## 📚 API Documentation
- See `mini_erp_postman_collection.json` in the root directory. Import this into Postman to test the backend directly.

## 🏗️ Architecture Explanation

The system follows a standard Client-Server architecture separated into distinct layers for modularity and scalability.

```mermaid
graph TD
    Client[React Frontend SPA] -->|REST API / JSON| Gateway[Express.js API Router]
    
    subgraph Node.js Backend
        Gateway --> Auth[Auth Middleware / JWT]
        Auth --> Controllers[Controllers Layer]
        Controllers --> Services[Business Logic Services]
        Services --> ORM[Prisma ORM]
    end
    
    ORM -->|Read/Write| DB[(Relational Database)]
```

- **Frontend:** A React 18 Single Page Application (SPA) built with Vite. It handles state management, routing, and UI interactions. It communicates with the backend via Axios.
- **Backend (API):** A Node.js and Express application written in TypeScript. 
  - **Controllers:** Handle HTTP requests, responses, and Zod input validation.
  - **Services:** Contain the core business logic (e.g., transactional logic for Challan creation and stock deduction).
- **Data Access:** Prisma ORM acts as the data access layer, providing a type-safe interface.
- **Database:** A relational database (configured for SQLite for zero-config local testing, fully compatible with PostgreSQL) stores all business entities.

## ⚠️ Known Limitations & Incomplete Parts

While the core modules are fully operational, the following limitations exist due to the time constraints of the assignment:

1. **Bonus Features Not Implemented:** PDF invoice exports, AWS S3 image uploads, and GitHub actions CI/CD pipelines were skipped to focus on core logic.
2. **Local Database Fallback:** The project defaults to SQLite to allow reviewers to run the project instantly without setting up Docker or PostgreSQL, though the Prisma schema easily maps to PostgreSQL.
3. **Advanced Filtering:** While basic search is implemented across core modules, complex multi-field filtering (e.g., filtering stock movements by specific date ranges) is limited.
4. **Pagination Optimization:** Standard offset-based pagination is implemented rather than cursor-based pagination.

## 📋 Submission Details

Here are the details explicitly requested for the case study submission:

1. **GitHub repository link:** [https://github.com/iamnitishpattar/mini-erp-case-study](https://github.com/iamnitishpattar/mini-erp-case-study)
2. **Live frontend URL:** N/A - Opted for local setup + screen recording (as permitted by the instructions).
3. **Live backend API URL:** N/A - Opted for local setup + screen recording.
4. **Test login credentials for all roles:**
   - **Admin:** `admin@erp.com` / `password123`
   - **Sales:** `sales@erp.com` / `password123`
   - **Warehouse:** `warehouse@erp.com` / `password123`
   - **Accounts:** `accounts@erp.com` / `password123`
5. **Postman collection or API documentation:** Included in the root of this repository as `mini_erp_postman_collection.json`.
6. **README with setup and deployment instructions:** You are currently reading it! (Also see `DOCUMENTATION.md` for explicit requirement breakdowns).
7. **Short explanation of architecture:** See the **Architecture Explanation** section above.
8. **Known limitations or incomplete part:** See the **Known Limitations & Incomplete Parts** section above.
