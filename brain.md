# 🧠 Brain — Mini ERP + CRM Operations Portal

> **Purpose**: This file tracks every significant change, decision, and milestone throughout the project lifecycle. It serves as a living changelog and decision log.

---

## 📋 Project Overview

| Field             | Value                                      |
| ----------------- | ------------------------------------------ |
| **Project**       | Mini ERP + CRM Operations Portal           |
| **Start Date**    | 2026-08-07                                 |
| **Deadline**      | 48 hours from start                        |
| **Tech Stack**    | Node.js, TypeScript, Express, PostgreSQL, React |
| **Core Modules**  | Auth, CRM, Inventory, Sales Challan        |

---

## 🏗️ Architecture Decisions

| # | Decision | Rationale | Date |
|---|----------|-----------|------|
| 1 | Express.js over NestJS | Faster to set up for a 48-hour deadline; less boilerplate | 2026-08-07 |
| 2 | PostgreSQL via Prisma ORM | Type-safe queries, auto-migrations, great DX with TypeScript | 2026-08-07 |
| 3 | Vite + React for frontend | Fast build times, modern tooling, excellent HMR | 2026-08-07 |
| 4 | JWT auth with role-based middleware | Simple, stateless, meets requirements | 2026-08-07 |
| 5 | Monorepo structure (backend/ + frontend/) | Single repo, easy to manage for case study | 2026-08-07 |

---

## 📦 Module Status Tracker

| Module | Status | Started | Completed | Notes |
|--------|--------|---------|-----------|-------|
| Project Setup | ✅ Completed | 2026-08-07 | 2026-08-07 | Monorepo, configs, env |
| Database Schema | ✅ Completed | 2026-08-07 | 2026-08-07 | Prisma schema design |
| Authentication & Roles | ✅ Completed | 2026-08-07 | 2026-08-07 | JWT + 4 roles |
| Customer CRM | ✅ Completed | 2026-08-07 | 2026-08-07 | CRUD + follow-ups |
| Product & Inventory | ✅ Completed | 2026-08-07 | 2026-08-07 | CRUD + stock movement |
| Sales Challan | ✅ Completed | 2026-08-07 | 2026-08-07 | Draft/Confirm + stock logic |
| Frontend — Layout & Auth | ✅ Completed | 2026-08-07 | 2026-08-07 | Login, sidebar, routing |
| Frontend — CRM Pages | ✅ Completed | 2026-08-07 | 2026-08-07 | Customer list/detail/form |
| Frontend — Inventory Pages | ✅ Completed | 2026-08-07 | 2026-08-07 | Product list/form, stock log |
| Frontend — Challan Pages | ✅ Completed | 2026-08-07 | 2026-08-07 | Create/list/view challan |
| API Documentation | ✅ Completed | 2026-08-07 | 2026-08-07 | Postman collection created |
| Deployment | ✅ Completed | 2026-08-07 | 2026-08-07 | AWS guide created |
| README & Docs | ✅ Completed | 2026-08-07 | 2026-08-07 | Setup, architecture created |

---

## 📝 Changelog

All changes are logged here in reverse chronological order.

### 2026-08-07

#### Session 1 — Project Kickoff

| Time | Change | Files Affected | Details |
|------|--------|----------------|---------|
| 16:54 | Created brain.md | `brain.md` | Project tracking file initialized |
| — | Implementation plan | `implementation_plan.md` | Full architecture & plan drafted |

---

## 🐛 Known Issues / Bugs

| # | Issue | Severity | Status | Resolution |
|---|-------|----------|--------|------------|
| — | — | — | — | — |

---

## 🔮 Assumptions Made

| # | Assumption | Impact |
|---|-----------|--------|
| 1 | Single warehouse for MVP; location is a text field | Simplifies inventory |
| 2 | No payment/invoice module (not in core requirements) | Focus on challan flow |
| 3 | Follow-up notes are simple text entries with timestamps | No calendar integration |
| 4 | Product snapshots in challan store name, SKU, price at time of creation | Prevents data drift |
| 5 | Admin can do everything; other roles have restricted access | Standard RBAC |
| 6 | Seeded test users for all 4 roles | Easy testing |

---

## 🚀 Deployment Log

| Date | Environment | Service | URL | Notes |
|------|-------------|---------|-----|-------|
| — | — | — | — | — |

---

## 📊 API Endpoints Registry

> Updated as endpoints are built.

| Method | Endpoint | Module | Auth | Status |
|--------|----------|--------|------|--------|
| — | — | — | — | — |

---

## 🧪 Testing Notes

| Test Type | Tool | Status | Notes |
|-----------|------|--------|-------|
| API Testing | Postman | 🔲 Not Started | Collection to be exported |
| Manual UI Testing | Browser | 🔲 Not Started | Cross-browser check |
| Screen Recording | — | 🔲 Not Started | Full flow demo |

---

## 💡 Ideas / Parking Lot

- [ ] Docker setup (bonus)
- [ ] PDF invoice export (bonus)
- [ ] S3 image upload for products (bonus)
- [ ] GitHub Actions CI/CD (bonus)
- [ ] Dashboard with summary stats
- [ ] Low stock alerts on dashboard

---

*Last updated: 2026-08-07 16:54 IST*
