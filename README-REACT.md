# Ogilloflex Car Hire — React Frontend

This version migrates the customer website and admin portal to **React + Vite** while retaining the existing **Node.js/Express API and MongoDB Atlas database**.

## Architecture

React + Vite → Node.js/Express REST API → MongoDB Atlas (`ogilloflex`)

Customers do **not** need accounts to book.

## Setup

1. Keep your existing `.env` in the project root. Do not commit it.
2. Confirm `MONGODB_DB=ogilloflex` and your current Atlas URI.
3. Install dependencies:

```bash
npm install
```

4. Build React:

```bash
npm run build
```

5. Start the Node server:

```bash
npm start
```

6. Open:

- Customer: http://localhost:3000
- Admin: http://localhost:3000/admin

For development with hot reload, run `npm run dev` in one terminal and `npm start` for the API in another; Vite's dev server is normally on port 5173.

## MongoDB safety

The React migration does not change the database name or collection model. It consumes the existing API endpoints for vehicles, availability, bookings, admin sessions, bookings, vehicles and enquiries.

Before production, keep credentials only in environment variables and rotate any credentials that have ever been exposed in chat or source control.
