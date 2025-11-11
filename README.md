# Mess Management Fullstack

This project is a full-stack mess management app built for deployment on Vercel using serverless API routes and MongoDB Atlas.

## Quick deploy steps
1. Create a free MongoDB Atlas cluster, get connection string (MONGODB_URI).
2. Push this repo to GitHub.
3. Connect the GitHub repo to Vercel and set environment variable `MONGODB_URI` in the Vercel dashboard.
4. Deploy — Vercel will serve static files and API routes under `/api/*`.

## API
- GET /api/users
- POST /api/users
- DELETE /api/users/:id
- GET /api/meals
- POST /api/meals
- GET /api/deposits
- POST /api/deposits
- GET /api/settings
- PUT /api/settings

