-- Roomly database schema (MySQL 8)
-- WARNING: running this file deletes and recreates all Roomly tables.
-- On a hosted database where you cannot create databases, delete the
-- CREATE DATABASE and USE lines below and select the database in your client instead.

CREATE DATABASE IF NOT EXISTS roomly CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;
USE roomly;

DROP TABLE IF EXISTS listing_images;
DROP TABLE IF EXISTS listings;
DROP TABLE IF EXISTS categories;
DROP TABLE IF EXISTS users;

-- Registered users (sellers and buyers share the same account type)
CREATE TABLE users (
  id            INT AUTO_INCREMENT PRIMARY KEY,
  name          VARCHAR(100) NOT NULL,
  email         VARCHAR(255) NOT NULL UNIQUE,
  phone         VARCHAR(20)  NOT NULL,
  password_hash VARCHAR(255) NOT NULL,
  created_at    TIMESTAMP    NOT NULL DEFAULT CURRENT_TIMESTAMP
);

-- Fixed list of furniture / home categories
CREATE TABLE categories (
  id   INT AUTO_INCREMENT PRIMARY KEY,
  name VARCHAR(100) NOT NULL UNIQUE
);

-- Item listings (one row per ad)
CREATE TABLE listings (
  id             INT AUTO_INCREMENT PRIMARY KEY,
  user_id        INT NOT NULL,
  category_id    INT NOT NULL,
  title          VARCHAR(120)  NOT NULL,
  description    TEXT          NOT NULL,
  price          DECIMAL(10,2) NOT NULL,
  item_condition ENUM('New','Like New','Good','Fair') NOT NULL,
  city           VARCHAR(80)   NOT NULL,
  status         ENUM('available','sold') NOT NULL DEFAULT 'available',
  created_at     TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
  updated_at     TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  CONSTRAINT chk_listings_price CHECK (price >= 0),
  CONSTRAINT fk_listings_user     FOREIGN KEY (user_id)     REFERENCES users(id)      ON DELETE CASCADE,
  CONSTRAINT fk_listings_category FOREIGN KEY (category_id) REFERENCES categories(id),
  INDEX idx_listings_user (user_id),
  INDEX idx_listings_category (category_id),
  INDEX idx_listings_status_created (status, created_at)
);

-- Photos of a listing, stored directly in the database
CREATE TABLE listing_images (
  id         INT AUTO_INCREMENT PRIMARY KEY,
  listing_id INT NOT NULL,
  mime_type  VARCHAR(50) NOT NULL,
  data       LONGBLOB    NOT NULL,
  created_at TIMESTAMP   NOT NULL DEFAULT CURRENT_TIMESTAMP,
  CONSTRAINT fk_images_listing FOREIGN KEY (listing_id) REFERENCES listings(id) ON DELETE CASCADE,
  INDEX idx_images_listing (listing_id)
);
