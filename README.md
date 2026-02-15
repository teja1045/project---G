# Cloud Kitchen Web Application (React + Node.js)

This project is a cloud kitchen web app where the UI is rendered dynamically from backend APIs.

## What was rectified
- Removed dependency on `npm install` for backend runtime by replacing Express with Node.js built-in HTTP server.
- Removed split frontend build tooling requirement for local run (Vite) and now serve a React UI directly from Node.
- Kept React-based dynamic UI and Node.js API endpoints.

## Stack
- **Backend:** Node.js native HTTP server
- **Frontend:** React (CDN) rendered in browser

## Features
- `GET /api/content` for dynamic homepage/menu/queue content
- `POST /api/orders` for quick order creation with validation
- Dynamic category filtering, menu rendering, queue rendering, and order form submission

## Run locally
```bash
cd server
npm run dev
```

Open `http://localhost:4000`.
