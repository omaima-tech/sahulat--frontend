# Sahulat Frontend — React, Vite & Express AI Gateway

This `frontend/` folder contains the Sahulat web application (React + JavaScript + Vite + Tailwind CSS), local customer reviews, and the separate Node.js/Express AI Advisor gateway (`server.js` + `api/index.js`), wired directly to your external **Sahulat Backend** (`sahulat-backend`).

## Architecture Split

```mermaid
flowchart LR
  Client["React 19 + Vite SPA (frontend/src)"] -->|REST + JWT + 15s Poll| Backend["Sahulat Backend API (backend/app.js)"]
  Client -->|SSE / JSON| FrontendAPI["Frontend Express Gateway (frontend/server.js)"]
  Client -->|Local State| Reviews["Local Verified Reviews (localStorage)"]
  FrontendAPI -->|GEMINI_API_KEY| Gemini["Gemini AI Technical Advisor"]
  Backend -->|Mongoose| MongoDB["MongoDB Atlas"]
  Backend -->|Multer| Cloudinary["Cloudinary Docs"]
```

- **Sahulat Backend (`VITE_API_URL`, default `http://localhost:5000/api`)**: Handles JWT authentication (`/auth/*`), bookings, public limited QR tracking (`/bookings/track/:trackingNumber`), slot availability & conflict guards (`/providers/slots`, `/providers/availability`), provider credential uploads (`/providers/*`), idempotent customer wallet payments (`/wallet/*`), notifications (`/notifications/*`), and admin governance (`/admin/*`).
- **Frontend Server (`server.js`)**: Serves the React SPA and keeps the **Sahulat AI Technical Advisor** (`/api/ai/chat`, `/api/ai/recommendations`) isolated on `GEMINI_API_KEY`.
- **Customer Reviews & Exports**: Reviews stay locally in `localStorage`; Admin reports & booking receipts support CSV download and browser PDF printing (`window.print`).

## Local Setup
1. Start your **Sahulat Backend** on port `5000` and make sure `CLIENT_URL` in the backend `.env` includes your frontend origin (e.g. `http://localhost:3000`).
2. Copy `.env.example` to `.env` inside `frontend/` and configure:
   - `VITE_API_URL=http://localhost:5000/api`
   - `GEMINI_API_KEY=...` (for the AI Advisor)
   - `VITE_GOOGLE_MAPS_API_KEY=...` (for the Office Map)
3. Install dependencies and run:
   ```bash
   npm install
   npm run dev
   ```

## GitHub + Vercel Deployment
1. Deploy `sahulat-backend` to Vercel first and note its API URL (e.g. `https://your-backend.vercel.app/api`).
2. Push `frontend/` to GitHub / import in Vercel with **Root Directory** set to `frontend`.
3. Add the environment variables in **Vercel Project Settings -> Environment Variables**:
   - `VITE_API_URL` (`https://your-backend.vercel.app/api`)
   - `GEMINI_API_KEY`
   - `VITE_GOOGLE_MAPS_API_KEY`
4. Set `CLIENT_URL` in your deployed `sahulat-backend` environment variables to your Vercel frontend URL (`https://your-frontend.vercel.app`) so CORS allows authenticated requests.
