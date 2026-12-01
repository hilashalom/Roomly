# Roomly - Product Requirements Document (PRD)

**Product:** Roomly - second-hand furniture and home goods marketplace
**Version:** 1.0
**Date:** December 2026
**Team:** Hila Shalom, Yam Philosof, Tomer Raz
**Related:** [SRS](./SRS.md) - [README](../README.md)

---

## 1. Overview

Roomly is a web application where people sell and buy second-hand furniture and home goods: sofas, beds, tables, chairs, storage, lighting, TVs, kitchen items and decor. Registered users post items with photos and a description. Anyone can browse, search and filter the items, and contact the seller directly.

### 1.1 Problem

- People who move apartment or renovate need to get rid of furniture quickly, and usable items are often thrown away.
- Buyers who furnish a home on a budget have to search through huge general classified sites where furniture is mixed with thousands of unrelated products.
- General sites have no categories and filters designed for home items.

### 1.2 Vision

"Give furniture a second home."

### 1.3 Target audience

| Audience | Needs |
| --- | --- |
| People moving or renovating | Sell many large items fast, mark them as sold |
| Renters and students | Find cheap furniture near them, filter by price |
| Anyone freeing up space | Post an item in a couple of minutes |

---

## 2. Goals

### 2.1 Product goals

1. A registered user can post an item with photos in under two minutes.
2. A buyer can find a relevant item in three interactions or fewer (search, filter, open).
3. A buyer can contact a seller directly from the listing page.

### 2.2 Project goals (academic)

1. Cover every scope item of the course brief (see the traceability table in the SRS).
2. Build the server, client and database from scratch.
3. Deploy a working end-to-end demo.
4. Deliver: specification document, YouTube video, poster, presentation and the GitHub repository.

---

## 3. Users

| User | Description | Main needs |
| --- | --- | --- |
| Visitor | Not logged in | Browse, search, filter and view listings and seller contact details |
| Registered user | Has an account | Everything a visitor can do, plus post and manage own listings, and edit the profile |

One account type is used for both selling and buying.

---

## 4. Scope

Priority uses MoSCoW: **M**ust, **S**hould, **W**on't (this version).

### 4.1 Features

| ID | Feature | Priority | Source |
| --- | --- | --- | --- |
| F1 | Registration (name, email, phone, password) | M | Brief |
| F2 | Login and logout | M | Brief |
| F3 | Create a listing: title, description, price, category, condition, city, 1-5 photos | M | Brief |
| F4 | Edit own listing, including photos | M | Brief |
| F5 | Delete own listing | M | Brief |
| F6 | Browse listings, newest first | M | Brief |
| F7 | Listing details page: photos, details, seller name and phone | M | Brief |
| F8 | Text search | M | Brief |
| F9 | Category filter | M | Brief |
| F10 | "My listings" page | M | Brief |
| F11 | Mark a listing as sold, or available again | S | Added |
| F12 | Price range filter and sorting (newest, price low to high, price high to low) | S | Added |
| F13 | Pagination of the listings grid | S | Added |
| F14 | WhatsApp contact button on the listing page | S | Added |
| F15 | Edit profile (name and phone) | S | Added |
| F16 | Email verification, password reset | W | - |
| F17 | Favorites, reports, admin panel | W | - |
| F18 | In-app messaging, ratings | W | - |
| F19 | Online payments, shipping | W | - |

The "Added" features (F11-F15) are small additions that a second-hand marketplace needs in practice. They were approved by the team and do not require new infrastructure.

### 4.2 Out of scope

- Any handling of money. Deals and payments happen directly between users.
- Email sending, so no email verification or password reset in this version.
- Moderation tools and an admin role.

---

## 5. User stories

| ID | As a... | I want to... | Acceptance criteria |
| --- | --- | --- | --- |
| US-1 | Visitor | register an account | Name, unique email, phone and a password of at least 6 characters are required. After registering I am logged in. |
| US-2 | User | log in and log out | Wrong credentials show one generic error. Logout clears my session. |
| US-3 | Seller | post an item with photos | Title, description, price, category, condition, city and 1-5 photos (JPG, PNG or WEBP, up to 2MB) are required. The listing is visible immediately. |
| US-4 | Seller | edit or delete my listing | Only I can edit or delete it. I can add and remove photos while editing. Deleting needs confirmation. |
| US-5 | Seller | mark an item as sold | A sold item gets a "Sold" label and disappears from the browse page. I can mark it available again. |
| US-6 | Buyer | search by text | Matches title and description. |
| US-7 | Buyer | filter by category and price range | Filters combine. I can clear them in one click. |
| US-8 | Buyer | sort results | Newest, price low to high, price high to low. |
| US-9 | Buyer | page through many results | 12 items per page with Previous and Next. |
| US-10 | Buyer | see the listing details | Gallery, price, condition, city, description, seller name and phone. |
| US-11 | Buyer | contact the seller | The phone is a tap-to-call link, and a WhatsApp button opens a chat with a prepared message. |
| US-12 | User | update my name and phone | The new details appear on my listings. |
| US-13 | User | see all my listings | Including sold ones, with edit, sold and delete actions. |

---

## 6. UX overview

**Screens:** Home (browse), Listing details, Register, Log in, Post an item, Edit listing, My listings, My profile.

**Design principles:** clean card layout with large photos, one primary action per screen, clear success and error messages, responsive layout that works on phones.

**Categories:** Sofas & Armchairs, Beds & Mattresses, Tables, Chairs & Stools, Storage & Dressers, Lighting, TVs & Electronics, Kitchen & Dining, Decor, Outdoor & Garden, Other.

**Language:** English.

---

## 7. Plan

| Stage | Content | Exit criteria |
| --- | --- | --- |
| 1 | Concept, specification, technical design | Documents ready |
| 2 | Database and server | API works with the database |
| 3 | Client | All screens connected to the API |
| 4 | Integration and testing | All required operations tested |
| 5 | Deployment | Public link works end to end |
| 6 | Deliverables | Specification, video, poster, presentation, GitHub link |

**Team roles (suggested):** database and server, client and design, testing and presentation. Everyone presents the part they know.

---

## 8. Risks

| Risk | Mitigation |
| --- | --- |
| Short deadline | Scope kept small, features ranked with MoSCoW |
| Photos stored in the database may grow the database | Limit of 5 photos per listing and 2MB per photo |
| Free hosting limits | Single server for client and API, simple database |
| Invalid or malicious uploads | Type, size and content checks on the server |

## 9. Decisions

| # | Decision |
| --- | --- |
| D1 | Concept: furniture and home goods |
| D2 | Name: Roomly |
| D3 | Interface language: English |
| D4 | The seller's name and phone are shown on the listing so buyers can contact them directly |
| D5 | Added features: sold status, price filter and sorting, pagination, WhatsApp button, profile edit |
| D6 | Not included: email verification, favorites, reports, admin panel, messaging |
