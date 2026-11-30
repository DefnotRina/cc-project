# Cloud Management System Web Application

A full-stack, cloud-ready operations and management web application built with **React**, **Vite**, **TypeScript**, **Tailwind CSS**, and **Supabase**.

---

## 🚀 Quick Start Guide

### 1. Prerequisites
- Node.js 18+ and npm installed
- A free account at [Supabase](https://supabase.com) (or a self-hosted PostgreSQL instance)

### 2. Install Dependencies
```bash
npm install
```

### 3. Setup the Database in Supabase
1. Create a new project in [Supabase](https://supabase.com).
2. Go to the **SQL Editor** tab in the Supabase dashboard.
3. Open `supabase_schema.sql` from this repository, copy all the SQL code, and paste it into the editor.
4. Click **Run**. This will generate all 12 tables and configure permissions automatically.

### 4. Connect Environment Variables
1. Copy `.env.example` to `.env.local`:
   ```bash
   cp .env.example .env.local
   ```
2. In your Supabase Dashboard, go to **Project Settings** -> **API**.
3. Copy:
   - **Project URL** -> paste into `VITE_SUPABASE_URL`
   - **anon / public key** -> paste into `VITE_SUPABASE_ANON_KEY`

### 5. Run Locally
```bash
npm run dev
```
Open your browser at `http://localhost:8080`.

---

## ☁️ Cloud Deployment Options

### Option A: Static Hosting (Vercel, Netlify, AWS S3 + CloudFront, Firebase)
1. Set the environment variables (`VITE_SUPABASE_URL` and `VITE_SUPABASE_ANON_KEY`) in your hosting dashboard.
2. Build command:
   ```bash
   npm run build
   ```
3. Output directory: `dist/`

### Option B: Docker Container (AWS ECS, Google Cloud Run, Azure, EC2)
Build and run the container:
```bash
docker build \
  --build-arg VITE_SUPABASE_URL=your-supabase-url \
  --build-arg VITE_SUPABASE_ANON_KEY=your-anon-key \
  -t cloud-web-app .

docker run -p 80:80 cloud-web-app
```
