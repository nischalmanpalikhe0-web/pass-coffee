-- PASS Coffee schema. The server creates these tables and seed data
-- automatically on startup; this file is provided for reference or manual setup.

CREATE DATABASE IF NOT EXISTS pass_coffee;
USE pass_coffee;

CREATE TABLE IF NOT EXISTS menu_items (
  id INT AUTO_INCREMENT PRIMARY KEY,
  name VARCHAR(100) NOT NULL,
  category VARCHAR(50) NOT NULL,
  price INT NOT NULL,
  description VARCHAR(255) NOT NULL DEFAULT '',
  image VARCHAR(50) NOT NULL, -- key from server/data/imageData.js
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

CREATE TABLE IF NOT EXISTS admins (
  id INT AUTO_INCREMENT PRIMARY KEY,
  username VARCHAR(50) NOT NULL UNIQUE,
  password_hash VARCHAR(255) NOT NULL
);

CREATE TABLE IF NOT EXISTS orders (
  id INT AUTO_INCREMENT PRIMARY KEY,
  total INT NOT NULL,
  status VARCHAR(20) NOT NULL DEFAULT 'Pending',
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

CREATE TABLE IF NOT EXISTS order_items (
  id INT AUTO_INCREMENT PRIMARY KEY,
  order_id INT NOT NULL,
  menu_item_id INT NULL,
  name VARCHAR(100) NOT NULL,
  price INT NOT NULL,
  quantity INT NOT NULL,
  FOREIGN KEY (order_id) REFERENCES orders(id) ON DELETE CASCADE
);

INSERT INTO menu_items (name, category, price, description, image) VALUES
  ('Espresso',   'Hot Coffee',  4000, 'Bold and intense',               'espresso'),
  ('Americano',  'Hot Coffee',  5000, 'Energizing',                     'americano'),
  ('Latte',      'Hot Coffee',  5500, 'Smooth and milky',               'latte'),
  ('Cappuccino', 'Hot Coffee',  5500, 'Rich foam, cocoa dust',          'cappuccino'),
  ('Mojito',     'Cold Coffee', 6000, 'Iced coffee with mint and lime', 'mojito'),
  ('Biscuits',   'Pastries',    3000, 'Freshly baked butter biscuits',  'biscuits');
