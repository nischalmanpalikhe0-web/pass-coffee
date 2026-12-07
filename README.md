# PASS Coffee

*The one and only coffee shop.*

A full-stack web application for a coffee shop. Customers browse the menu, fill a cart and place an order. An admin logs in to manage orders and the menu.

## Features

**Customers**
- Browse the menu by category: Hot Coffee, Cold Coffee and Pastries
- Add items to a cart, change quantities (max 20 per item); the cart survives a page refresh
- Place an order; prices are re-read from the database on the server
- Contact page

**Admin**
- Login with a username and password (bcrypt hashed, JWT session valid for 8 hours)
- View orders, mark them Pending or Completed, change item quantities, or delete an order
- Manage the menu: add, read, edit and delete items

## Tech stack

| Layer | Tools |
|---|---|
| Front end | React 18, Vite, React Router 6, Axios, SWR |
| Back end | Node.js, Express 5, CORS |
| Database | MySQL (`mysql2`) |
| Security | `bcryptjs`, `jsonwebtoken` |

## Project structure

```
pass-coffee/
├── package.json            # root scripts (dev, build, start)
├── client/                 # React app (Vite, port 3000)
│   └── src/
│       ├── App.jsx         # routes
│       ├── api.js          # Axios instance, adds the admin token
│       ├── hooks.js
│       ├── context/        # CartContext, AuthContext
│       └── elements/       # Home, Menu, Cart, Contact, Login, ...
│           └── admin/      # Orders, ManageMenu, MenuForm, ReadItem, ...
└── server/                 # Express API (port 5000)
    ├── server.js           # all API routes
    ├── db.js               # connection, table creation, seed data
    ├── database.sql        # schema for manual setup
    ├── env.example         # copy to .env
    ├── data/               # menuSeed.js, imageData.js
    └── public/images/      # menu and background images
```

## Pages

| Path | Page | Access |
|---|---|---|
| `/` | Home | Public |
| `/menu` | Menu | Public |
| `/cart` | Cart and Place Order | Public |
| `/contact` | Contact | Public |
| `/admin/login` | Admin login | Public |
| `/admin/orders` | Orders | Admin |
| `/admin/menu` | Manage Menu | Admin |
| `/admin/menu/new` | Add Item | Admin |
| `/admin/menu/:id` | Read Item | Admin |
| `/admin/menu/:id/edit` | Edit Item | Admin |

## Getting started

### Requirements
- Node.js 18 or newer
- A running MySQL server

### Setup

1. Install dependencies for the root, server and client:
   ```bash
   npm install
   npm run install-all
   ```
2. Create the server settings file:
   ```bash
   cp server/env.example server/.env
   ```
   Then edit `server/.env`:
   ```
   PORT=5000
   DB_HOST=localhost
   DB_PORT=3306
   DB_USER=root
   DB_PASSWORD=your-mysql-password
   DB_NAME=pass_coffee
   JWT_SECRET=replace-with-a-long-random-string
   ADMIN_USERNAME=admin
   ADMIN_PASSWORD=admin123
   ```
3. Start both servers:
   ```bash
   npm run dev
   ```
4. Open <http://localhost:3000>.

On first start the server creates the `pass_coffee` database, its tables, six sample menu items and the admin account. `server/database.sql` is only needed for manual setup.

### Admin login

Use the `ADMIN_USERNAME` and `ADMIN_PASSWORD` from `server/.env` at `/admin/login`. Change the default password and `JWT_SECRET` before deploying.

### Production

```bash
npm run build   # builds client/dist
npm start       # Express serves the API and the built React app
```

## Scripts

| Command | What it does |
|---|---|
| `npm run install-all` | Installs server and client dependencies |
| `npm run dev` | Runs the API and the Vite client together |
| `npm run server` | API only, with nodemon |
| `npm run client` | Client only |
| `npm run build` | Builds the client |
| `npm start` | Starts the server (serves `client/dist` if it exists) |

## API

| Method | Endpoint | Access | Purpose |
|---|---|---|---|
| GET | `/api/images` | Public | Site and menu image data |
| GET | `/api/categories` | Public | Menu categories |
| GET | `/api/menu` | Public | List items (optional `?category=`) |
| GET | `/api/menu/:id` | Public | One item |
| POST | `/api/menu` | Admin | Add an item |
| PUT | `/api/menu/:id` | Admin | Edit an item |
| DELETE | `/api/menu/:id` | Admin | Delete an item |
| POST | `/api/login` | Public | Returns a JWT |
| POST | `/api/orders` | Public | Place an order |
| GET | `/api/orders` | Admin | List orders with items |
| PATCH | `/api/orders/:id` | Admin | Set status (`Pending` or `Completed`) |
| PATCH | `/api/orders/:orderId/items/:itemId` | Admin | Change quantity (0 removes the line) |
| DELETE | `/api/orders/:id` | Admin | Delete an order |

Admin routes need the header `Authorization: Bearer <token>`.

## Database

MySQL database `pass_coffee`:

| Table | Columns |
|---|---|
| `menu_items` | id, name, category, price (won), description, image, created_at |
| `orders` | id, total, status (default `Pending`), created_at |
| `order_items` | id, order_id (FK, `ON DELETE CASCADE`), menu_item_id (nullable), name, price, quantity |
| `admins` | id, username (unique), password_hash |

- One order has one or more order items.
- `order_items` copies the item name and price, so old orders stay correct after menu edits or deletes.
- `menu_items.image` holds a key from `server/data/imageData.js`. The image files are in `server/public/images/`.

## Security notes

- Passwords are hashed with bcrypt; admin routes require a valid JWT.
- All menu and order input is validated on the server.
- Orders are created in a database transaction and use prices from the database.
- `server/.env` is listed in `.gitignore`. Do not commit it.