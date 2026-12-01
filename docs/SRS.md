# Roomly - Software Requirements Specification (SRS)

**Version:** 1.0 - **Date:** December 2026
**Team:** Hila Shalom, Yam Philosof, Tomer Raz
**Related:** [PRD](./PRD.md) - [README](../README.md)

---

## 1. Introduction

### 1.1 Purpose

This document defines the functional and non-functional requirements of Roomly, a second-hand furniture and home goods marketplace, and describes its architecture and data model.

### 1.2 Scope

Roomly lets users register, post item listings with photos, and browse, search and filter listings. It consists of a React client, a Node.js and Express REST API and a MySQL database. All three were built from scratch.

### 1.3 Definitions

| Term | Meaning |
| --- | --- |
| Listing | An ad for one item |
| Seller | A registered user who owns a listing |
| Visitor | A person who is not logged in |
| JWT | JSON Web Token, the signed token used to keep a user logged in |
| REST API | The set of HTTP addresses that the client uses to talk to the server |

### 1.4 Requirement conventions

Requirements have unique IDs (for example FR-LIST-3). "Shall" marks a mandatory requirement.

---

## 2. Overall description

### 2.1 Product perspective

A standalone web application with three tiers: browser client, server, relational database.

### 2.2 User classes

| Class | Permissions |
| --- | --- |
| Visitor | Browse, search, filter, view listing details and seller contact details, register, log in |
| Registered user | Visitor permissions, plus create listings, edit, delete and mark as sold only their own listings, and edit their profile |

### 2.3 Operating environment

Modern desktop and mobile browsers (Chrome, Edge, Firefox, Safari). Server: Node.js 20 or newer. Database: MySQL 8.

### 2.4 Constraints

- Technologies are limited to Node.js, React and a relational database (MySQL).
- No payments, messaging, email sending or admin role.
- Interface language: English.

### 2.5 Assumptions

- Users contact each other directly (phone or WhatsApp). Deals happen outside the system.
- Phone numbers entered by users are shown publicly on their listings. The registration and profile forms say so.

---

## 3. Functional requirements

### 3.1 Accounts (AUTH)

| ID | Requirement |
| --- | --- |
| FR-AUTH-1 | The system shall let a visitor register with name, email, phone and password. |
| FR-AUTH-2 | The email shall be unique. Registering an existing email shall fail with a clear message. |
| FR-AUTH-3 | Passwords shall be stored only as bcrypt hashes. |
| FR-AUTH-4 | The system shall let a user log in with email and password. A wrong email or password shall produce the same generic error. |
| FR-AUTH-5 | After login the system shall issue a signed token valid for 7 days, which the client sends with protected requests. |
| FR-AUTH-6 | The system shall let a user log out, which removes the token from the client. |
| FR-AUTH-7 | The system shall restore the session on page reload if a valid token exists. |

### 3.2 Profile (PROF)

| ID | Requirement |
| --- | --- |
| FR-PROF-1 | A logged-in user shall be able to change their name and phone. |
| FR-PROF-2 | The email shall be shown but not editable. |

### 3.3 Listings (LIST)

| ID | Requirement |
| --- | --- |
| FR-LIST-1 | A logged-in user shall be able to create a listing with title, description, price, category, condition, city and 1-5 photos. |
| FR-LIST-2 | The owner shall be able to edit all listing fields, remove existing photos and add new ones, keeping 1-5 photos in total. |
| FR-LIST-3 | The owner shall be able to delete a listing, after a confirmation step. The photos shall be deleted with it. |
| FR-LIST-4 | The system shall refuse edit, delete and status change requests from anyone except the owner. |
| FR-LIST-5 | The owner shall be able to mark a listing as sold, and as available again. |
| FR-LIST-6 | A user shall see all of their own listings, including sold ones, on a "My listings" page. |
| FR-LIST-7 | Anyone shall be able to open a listing and see its photos, details and the seller's name and phone. |
| FR-LIST-8 | A sold listing shall show a "Sold" label and a notice on its page. |

### 3.4 Discovery (DISC)

| ID | Requirement |
| --- | --- |
| FR-DISC-1 | The browse page shall list available (not sold) listings, newest first by default. |
| FR-DISC-2 | The system shall search listings by text in the title and description. |
| FR-DISC-3 | The system shall filter listings by category. |
| FR-DISC-4 | The system shall filter listings by minimum and maximum price. The minimum shall not be higher than the maximum. |
| FR-DISC-5 | The system shall sort listings by newest, price low to high, or price high to low. |
| FR-DISC-6 | Search, category, price filters and sorting shall combine. |
| FR-DISC-7 | The listings shall be returned in pages of 12 items with the total number of items and pages. |
| FR-DISC-8 | When nothing matches, the page shall say so and offer a way to clear the filters. |

### 3.5 Contact (CONT)

| ID | Requirement |
| --- | --- |
| FR-CONT-1 | The listing page shall show the seller's phone as a tap-to-call link. |
| FR-CONT-2 | The listing page shall show a WhatsApp button, for users other than the owner, which opens a chat with the seller with a prepared message about the item. |

---

## 4. Interfaces

### 4.1 Screens

| Screen | Path | Access |
| --- | --- | --- |
| Home (browse) | / | Everyone |
| Listing details | /listings/:id | Everyone |
| Register | /register | Visitors |
| Log in | /login | Visitors |
| Post an item | /listings/new | Logged in |
| Edit listing | /listings/:id/edit | Owner |
| My listings | /my-listings | Logged in |
| My profile | /profile | Logged in |

Pages that need a login redirect visitors to the login page.

### 4.2 REST API

All paths start with `/api`. Request and response bodies are JSON, except for listing create and edit, which use a multipart form because of the photos. Errors return `{ "error": "message" }`.

| Method | Path | Login | Description |
| --- | --- | --- | --- |
| GET | /health | No | Server and database status |
| POST | /auth/register | No | Create an account |
| POST | /auth/login | No | Log in |
| GET | /auth/me | Yes | Current user |
| PUT | /auth/me | Yes | Update name and phone |
| GET | /categories | No | List categories |
| GET | /listings | No | Browse. Query: `search`, `category`, `minPrice`, `maxPrice`, `sort` (newest, price_asc, price_desc), `page`. Returns `{ items, total, page, pageSize, totalPages }` |
| GET | /listings/mine | Yes | Own listings, including sold |
| GET | /listings/:id | No | Listing details with photo ids and seller contact |
| POST | /listings | Yes | Create a listing |
| PUT | /listings/:id | Owner | Edit a listing (fields, `images`, `removeImageIds`) |
| PATCH | /listings/:id/status | Owner | Set status to `available` or `sold` |
| DELETE | /listings/:id | Owner | Delete a listing |
| GET | /images/:id | No | One photo |

Status codes: 200 and 201 success, 400 invalid input, 401 not logged in, 403 not the owner, 404 not found, 409 email already registered, 500 server error.

### 4.3 Input rules

| Field | Rule |
| --- | --- |
| Name | 2-100 characters |
| Email | Valid format, unique |
| Phone | 7-20 characters: digits, spaces, + or - |
| Password | At least 6 characters |
| Title | 3-120 characters |
| Description | 10-2000 characters |
| Price | Number from 0 to 1,000,000 (shown in NIS) |
| Condition | New, Like New, Good or Fair |
| City | 2-80 characters |
| Photos | 1-5 per listing, JPG, PNG or WEBP, up to 2MB each |

---

## 5. Data model

| Table | Purpose |
| --- | --- |
| users | Accounts |
| categories | Fixed list of categories |
| listings | Ads, with a status of `available` or `sold` |
| listing_images | Photos stored as binary data |

Relations: a user has many listings, a category has many listings, a listing has many photos. Deleting a user deletes their listings. Deleting a listing deletes its photos.

| Table | Column | Type | Constraints |
| --- | --- | --- | --- |
| users | id | INT | Primary key |
| users | name | VARCHAR(100) | Not null |
| users | email | VARCHAR(255) | Not null, unique |
| users | phone | VARCHAR(20) | Not null |
| users | password_hash | VARCHAR(255) | Not null |
| users | created_at | TIMESTAMP | Default now |
| categories | id | INT | Primary key |
| categories | name | VARCHAR(100) | Not null, unique |
| listings | id | INT | Primary key |
| listings | user_id | INT | Foreign key to users, cascade delete |
| listings | category_id | INT | Foreign key to categories |
| listings | title | VARCHAR(120) | Not null |
| listings | description | TEXT | Not null |
| listings | price | DECIMAL(10,2) | Not null, at least 0 |
| listings | item_condition | ENUM | New, Like New, Good, Fair |
| listings | city | VARCHAR(80) | Not null |
| listings | status | ENUM | available (default), sold |
| listings | created_at, updated_at | TIMESTAMP | Automatic |
| listing_images | id | INT | Primary key |
| listing_images | listing_id | INT | Foreign key to listings, cascade delete |
| listing_images | mime_type | VARCHAR(50) | Not null |
| listing_images | data | LONGBLOB | Not null |
| listing_images | created_at | TIMESTAMP | Default now |

The SQL is in [`database/schema.sql`](../database/schema.sql) and [`database/seed.sql`](../database/seed.sql).

---

## 6. Non-functional requirements

### 6.1 Security (SEC)

| ID | Requirement |
| --- | --- |
| SEC-1 | Passwords shall be hashed with bcrypt. |
| SEC-2 | Secrets (database password, token secret) shall be kept in environment variables and never committed. |
| SEC-3 | All database queries shall use placeholders to prevent SQL injection. |
| SEC-4 | The server shall validate every input and shall not trust the client. |
| SEC-5 | The server shall check ownership before editing, deleting or changing the status of a listing. |
| SEC-6 | Uploaded files shall be checked for declared type, size, count and actual file content. |
| SEC-7 | Error responses shall not expose internal details. |

### 6.2 Usability (USA)

| ID | Requirement |
| --- | --- |
| USA-1 | The interface shall work on screens from phone to desktop. |
| USA-2 | Every action shall show a success or error message. |
| USA-3 | Destructive actions shall ask for confirmation. |
| USA-4 | Loading and empty states shall be shown. |

### 6.3 Performance (PERF)

| ID | Requirement |
| --- | --- |
| PERF-1 | Browse results shall be paged (12 per page) so pages stay fast. |
| PERF-2 | Listing queries shall use indexes on category, user and status. |

### 6.4 Maintainability (MAIN)

| ID | Requirement |
| --- | --- |
| MAIN-1 | Code shall be organized in routes, middleware and utilities on the server, and in pages and components on the client. |
| MAIN-2 | The project shall include a README with setup and run instructions. |

---

## 7. Architecture

```
Browser (React app)  --HTTP/JSON-->  Express API (Node.js)  --SQL-->  MySQL
```

- **Client:** React with Vite and React Router. All server calls are in `client/src/api.js`.
- **Server:** Express routes in `server/src/routes`, shared middleware in `server/src/middleware`, validation in `server/src/utils`.
- **Database:** MySQL, accessed through the `mysql2` library with a connection pool.
- **Login:** a JWT token is saved in the browser and sent in the `Authorization` header.
- **Photos:** stored in the database and returned through `/api/images/:id`, which keeps deployment simple.
- **Production:** one Node.js server serves both the API and the built React app.

---

## 8. Verification

| Requirement area | How it is verified |
| --- | --- |
| Accounts | Register, log in, log out, wrong password, duplicate email |
| Listings | Create with photo, view, edit, delete, mark as sold |
| Permissions | Try to edit or delete another user's listing, expect 403 |
| Discovery | Search, category, price range, sorting, paging |
| Input handling | Invalid email, empty fields, negative price, wrong file type, oversized file |
| Contact | Phone link and WhatsApp link open correctly |

---

## 9. Traceability to the course brief

| Brief requirement | Covered by |
| --- | --- |
| Pick a theme and purpose | Furniture and home goods marketplace (PRD section 1) |
| User registration | FR-AUTH-1 to FR-AUTH-7 |
| Create, edit, delete listings with photos and description | FR-LIST-1 to FR-LIST-3 |
| Search and category filtering | FR-DISC-2, FR-DISC-3 |
| Build server, client and database from scratch | Section 7 |
| Deploy a working end-to-end demo | Deployment section of the README |
| Deliverables | Specification, video, poster, presentation, GitHub link |

## 10. Change log

| Version | Date | Change |
| --- | --- | --- |
| 1.0 | December 2026 | First version, including sold status, price filter and sorting, pagination, WhatsApp button and profile edit |
