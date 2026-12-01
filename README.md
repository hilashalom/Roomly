# Roomly

Roomly is a second-hand marketplace for furniture and home goods. Users can register, post items with photos, and browse, search and filter listings by category.

Built from scratch as a full-stack web application:

- **Client:** React (Vite) + React Router
- **Server:** Node.js + Express (REST API)
- **Database:** MySQL

## Features

- Register, log in and log out
- Create, edit and delete your own listings (title, description, price, category, condition, city, up to 5 photos)
- Mark a listing as sold, or available again
- Browse listings and view a listing with its photos and the seller's name and phone
- Search by text, filter by category and price range, sort by newest or price
- Paged results (12 per page)
- Contact the seller by phone or WhatsApp
- Edit your profile (name and phone)

## Documentation

- [Product Requirements (PRD)](docs/PRD.md)
- [Software Requirements Specification (SRS)](docs/SRS.md)

## Requirements

- Node.js 20 or newer
- MySQL 8

## Run locally

### 1. Create the database

Open a terminal in the project folder and run (you will be asked for your MySQL password):

```
mysql -u root -p < database/schema.sql
mysql -u root -p < database/seed.sql
```

(Or open both files in MySQL Workbench and run them, `schema.sql` first.)

### 2. Start the server

```
cd server
npm install
cp .env.example .env
```

Open `server/.env` and fill in your MySQL password (`DB_PASSWORD`) and a long random text for `JWT_SECRET`. Then:

```
npm run dev
```

Check that it works by opening http://localhost:3001/api/health - you should see `{"status":"ok","database":"connected"}`.

Optional demo data (a demo user and 8 sample listings, run it once after step 1): `npm run seed-demo`. Demo login: `demo@roomly.test` / `demo1234`.

### 3. Start the client

In a second terminal:

```
cd client
npm install
npm run dev
```

Open http://localhost:5173.

## Production build

```
cd client
npm install
npm run build
cd ../server
npm install
npm start
```

When `client/dist` exists, the Express server also serves the React app, so one server provides the whole site.

## Project structure

```
database/   schema.sql (tables), seed.sql (categories)
docs/       PRD.md, SRS.md
server/     Express API (src/routes, src/middleware, src/utils), scripts/seedDemo.js
client/     React app (src/pages, src/components)
```

## API summary

| Method | Path | Description |
| --- | --- | --- |
| POST | /api/auth/register | Create an account |
| POST | /api/auth/login | Log in |
| GET | /api/auth/me | Current user (needs login) |
| PUT | /api/auth/me | Update name and phone (needs login) |
| GET | /api/categories | List categories |
| GET | /api/listings?search=&category=&minPrice=&maxPrice=&sort=&page= | Browse, search, filter, sort and page |
| GET | /api/listings/mine | My listings (needs login) |
| GET | /api/listings/:id | Listing details |
| POST | /api/listings | Create listing (needs login) |
| PUT | /api/listings/:id | Edit own listing |
| PATCH | /api/listings/:id/status | Mark own listing as sold or available |
| DELETE | /api/listings/:id | Delete own listing |
| GET | /api/images/:id | Photo of a listing |
