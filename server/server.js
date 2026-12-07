require("dotenv").config();

const path = require("path");
const fs = require("fs");
const express = require("express");
const cors = require("cors");
const bcrypt = require("bcryptjs");
const jwt = require("jsonwebtoken");

const { initDatabase, getPool } = require("./db");
const { siteImages, menuImages, getMenuImage, isValidMenuImageKey } = require("./data/imageData");
const { CATEGORIES } = require("./data/menuSeed");

const PORT = Number(process.env.PORT || 5000);
const JWT_SECRET = process.env.JWT_SECRET || "pass-coffee-dev-secret-change-me";
const MAX_QUANTITY_PER_ITEM = 20;

if (!process.env.JWT_SECRET) {
  console.warn("JWT_SECRET is not set. Using an insecure development secret.");
}

const app = express();
app.use(cors());
app.use(express.json({ limit: "100kb" }));
app.use(
  "/images",
  express.static(path.join(__dirname, "public", "images"), { maxAge: "7d" })
);

const asyncHandler = (handler) => (req, res, next) =>
  Promise.resolve(handler(req, res, next)).catch(next);

function serializeMenuItem(row) {
  const image = getMenuImage(row.image);
  return {
    id: row.id,
    name: row.name,
    category: row.category,
    price: row.price,
    description: row.description,
    image: row.image,
    imageUrl: image ? image.url : null,
    imageAlt: image ? image.alt : row.name,
  };
}

function validateMenuItem(body) {
  const errors = [];
  const name = typeof body.name === "string" ? body.name.trim() : "";
  const description = typeof body.description === "string" ? body.description.trim() : "";
  const price = Number(body.price);

  if (!name || name.length > 100) errors.push("Name is required (max 100 characters).");
  if (!CATEGORIES.includes(body.category)) errors.push(`Category must be one of: ${CATEGORIES.join(", ")}.`);
  if (!Number.isInteger(price) || price < 0 || price > 1000000) errors.push("Price must be a whole number of won.");
  if (description.length > 255) errors.push("Description must be 255 characters or fewer.");
  if (!isValidMenuImageKey(body.image)) errors.push("Choose an image from the image data list.");

  return { errors, value: { name, category: body.category, price, description, image: body.image } };
}

function parseId(value) {
  const id = Number(value);
  return Number.isInteger(id) && id > 0 ? id : null;
}

function requireAdmin(req, res, next) {
  const header = req.headers.authorization || "";
  const token = header.startsWith("Bearer ") ? header.slice(7) : null;
  if (!token) return res.status(401).json({ error: "Login required" });
  try {
    req.admin = jwt.verify(token, JWT_SECRET);
    next();
  } catch {
    res.status(401).json({ error: "Session expired, please log in again" });
  }
}

/* ---------- Images ---------- */

app.get("/api/images", (req, res) => {
  res.json({ siteImages, menuImages });
});

/* ---------- Menu ---------- */

app.get("/api/categories", (req, res) => res.json(CATEGORIES));

app.get(
  "/api/menu",
  asyncHandler(async (req, res) => {
    const { category } = req.query;
    const pool = getPool();
    const [rows] = category
      ? await pool.query("SELECT * FROM menu_items WHERE category = ? ORDER BY id", [category])
      : await pool.query("SELECT * FROM menu_items ORDER BY FIELD(category, ?), id", [CATEGORIES]);
    res.json(rows.map(serializeMenuItem));
  })
);

app.get(
  "/api/menu/:id",
  asyncHandler(async (req, res) => {
    const id = parseId(req.params.id);
    if (!id) return res.status(400).json({ error: "Invalid id" });
    const [rows] = await getPool().query("SELECT * FROM menu_items WHERE id = ?", [id]);
    if (!rows.length) return res.status(404).json({ error: "Menu item not found" });
    res.json(serializeMenuItem(rows[0]));
  })
);

app.post(
  "/api/menu",
  requireAdmin,
  asyncHandler(async (req, res) => {
    const { errors, value } = validateMenuItem(req.body);
    if (errors.length) return res.status(400).json({ error: errors.join(" ") });
    const [result] = await getPool().query(
      "INSERT INTO menu_items (name, category, price, description, image) VALUES (?, ?, ?, ?, ?)",
      [value.name, value.category, value.price, value.description, value.image]
    );
    res.status(201).json(serializeMenuItem({ id: result.insertId, ...value }));
  })
);

app.put(
  "/api/menu/:id",
  requireAdmin,
  asyncHandler(async (req, res) => {
    const id = parseId(req.params.id);
    if (!id) return res.status(400).json({ error: "Invalid id" });
    const { errors, value } = validateMenuItem(req.body);
    if (errors.length) return res.status(400).json({ error: errors.join(" ") });
    const [result] = await getPool().query(
      "UPDATE menu_items SET name = ?, category = ?, price = ?, description = ?, image = ? WHERE id = ?",
      [value.name, value.category, value.price, value.description, value.image, id]
    );
    if (!result.affectedRows) return res.status(404).json({ error: "Menu item not found" });
    res.json(serializeMenuItem({ id, ...value }));
  })
);

app.delete(
  "/api/menu/:id",
  requireAdmin,
  asyncHandler(async (req, res) => {
    const id = parseId(req.params.id);
    if (!id) return res.status(400).json({ error: "Invalid id" });
    const [result] = await getPool().query("DELETE FROM menu_items WHERE id = ?", [id]);
    if (!result.affectedRows) return res.status(404).json({ error: "Menu item not found" });
    res.json({ success: true });
  })
);

/* ---------- Auth ---------- */

app.post(
  "/api/login",
  asyncHandler(async (req, res) => {
    const username = typeof req.body.username === "string" ? req.body.username.trim() : "";
    const password = typeof req.body.password === "string" ? req.body.password : "";
    if (!username || !password) return res.status(400).json({ error: "Username and password are required" });

    const [rows] = await getPool().query("SELECT * FROM admins WHERE username = ?", [username]);
    const admin = rows[0];
    const valid = admin && (await bcrypt.compare(password, admin.password_hash));
    if (!valid) return res.status(401).json({ error: "Invalid username or password" });

    const token = jwt.sign({ id: admin.id, username: admin.username }, JWT_SECRET, { expiresIn: "8h" });
    res.json({ token, username: admin.username });
  })
);

/* ---------- Orders ---------- */

async function loadOrders(pool) {
  const [orders] = await pool.query("SELECT * FROM orders ORDER BY created_at DESC, id DESC");
  if (!orders.length) return [];
  const [items] = await pool.query(
    "SELECT * FROM order_items WHERE order_id IN (?) ORDER BY id",
    [orders.map((order) => order.id)]
  );
  return orders.map((order) => ({
    id: order.id,
    total: order.total,
    status: order.status,
    createdAt: order.created_at,
    items: items
      .filter((item) => item.order_id === order.id)
      .map((item) => ({
        id: item.id,
        menuItemId: item.menu_item_id,
        name: item.name,
        price: item.price,
        quantity: item.quantity,
      })),
  }));
}

async function recalculateOrderTotal(conn, orderId) {
  const [[{ itemCount }]] = await conn.query(
    "SELECT COUNT(*) AS itemCount FROM order_items WHERE order_id = ?",
    [orderId]
  );
  if (itemCount === 0) {
    await conn.query("DELETE FROM orders WHERE id = ?", [orderId]);
    return;
  }
  await conn.query(
    "UPDATE orders SET total = (SELECT SUM(price * quantity) FROM order_items WHERE order_id = ?) WHERE id = ?",
    [orderId, orderId]
  );
}

app.post(
  "/api/orders",
  asyncHandler(async (req, res) => {
    const requested = Array.isArray(req.body.items) ? req.body.items : [];
    if (!requested.length || requested.length > 50) {
      return res.status(400).json({ error: "Your cart is empty" });
    }

    const quantities = new Map();
    for (const entry of requested) {
      const id = parseId(entry && entry.id);
      const quantity = Number(entry && entry.quantity);
      if (!id || !Number.isInteger(quantity) || quantity < 1) {
        return res.status(400).json({ error: "Invalid cart item" });
      }
      quantities.set(id, (quantities.get(id) || 0) + quantity);
    }
    for (const quantity of quantities.values()) {
      if (quantity > MAX_QUANTITY_PER_ITEM) {
        return res.status(400).json({ error: `Maximum ${MAX_QUANTITY_PER_ITEM} of each item per order` });
      }
    }

    const pool = getPool();
    const [menuRows] = await pool.query("SELECT id, name, price FROM menu_items WHERE id IN (?)", [
      [...quantities.keys()],
    ]);
    if (menuRows.length !== quantities.size) {
      return res.status(400).json({ error: "Some items are no longer on the menu" });
    }

    const lines = menuRows.map((row) => ({ ...row, quantity: quantities.get(row.id) }));
    const total = lines.reduce((sum, line) => sum + line.price * line.quantity, 0);

    const conn = await pool.getConnection();
    try {
      await conn.beginTransaction();
      const [orderResult] = await conn.query("INSERT INTO orders (total) VALUES (?)", [total]);
      await conn.query("INSERT INTO order_items (order_id, menu_item_id, name, price, quantity) VALUES ?", [
        lines.map((line) => [orderResult.insertId, line.id, line.name, line.price, line.quantity]),
      ]);
      await conn.commit();
      res.status(201).json({ id: orderResult.insertId, total });
    } catch (error) {
      await conn.rollback();
      throw error;
    } finally {
      conn.release();
    }
  })
);

app.get(
  "/api/orders",
  requireAdmin,
  asyncHandler(async (req, res) => {
    res.json(await loadOrders(getPool()));
  })
);

app.patch(
  "/api/orders/:id",
  requireAdmin,
  asyncHandler(async (req, res) => {
    const id = parseId(req.params.id);
    const allowed = ["Pending", "Completed"];
    if (!id) return res.status(400).json({ error: "Invalid id" });
    if (!allowed.includes(req.body.status)) return res.status(400).json({ error: "Invalid status" });
    const [result] = await getPool().query("UPDATE orders SET status = ? WHERE id = ?", [req.body.status, id]);
    if (!result.affectedRows) return res.status(404).json({ error: "Order not found" });
    res.json({ success: true });
  })
);

app.patch(
  "/api/orders/:orderId/items/:itemId",
  requireAdmin,
  asyncHandler(async (req, res) => {
    const orderId = parseId(req.params.orderId);
    const itemId = parseId(req.params.itemId);
    const quantity = Number(req.body.quantity);
    if (!orderId || !itemId) return res.status(400).json({ error: "Invalid id" });
    if (!Number.isInteger(quantity) || quantity < 0 || quantity > MAX_QUANTITY_PER_ITEM) {
      return res.status(400).json({ error: `Quantity must be between 0 and ${MAX_QUANTITY_PER_ITEM}` });
    }

    const conn = await getPool().getConnection();
    try {
      await conn.beginTransaction();
      const [result] =
        quantity === 0
          ? await conn.query("DELETE FROM order_items WHERE id = ? AND order_id = ?", [itemId, orderId])
          : await conn.query("UPDATE order_items SET quantity = ? WHERE id = ? AND order_id = ?", [
              quantity,
              itemId,
              orderId,
            ]);
      if (!result.affectedRows) {
        await conn.rollback();
        return res.status(404).json({ error: "Order item not found" });
      }
      await recalculateOrderTotal(conn, orderId);
      await conn.commit();
      res.json({ success: true });
    } catch (error) {
      await conn.rollback();
      throw error;
    } finally {
      conn.release();
    }
  })
);

app.delete(
  "/api/orders/:id",
  requireAdmin,
  asyncHandler(async (req, res) => {
    const id = parseId(req.params.id);
    if (!id) return res.status(400).json({ error: "Invalid id" });
    const [result] = await getPool().query("DELETE FROM orders WHERE id = ?", [id]);
    if (!result.affectedRows) return res.status(404).json({ error: "Order not found" });
    res.json({ success: true });
  })
);

/* ---------- Production: serve the built React app ---------- */

const clientBuild = path.join(__dirname, "..", "client", "dist");
if (fs.existsSync(clientBuild)) {
  app.use(express.static(clientBuild));
  app.get(/^\/(?!api|images).*/, (req, res) => res.sendFile(path.join(clientBuild, "index.html")));
}

app.use((err, req, res, next) => {
  console.error(err);
  res.status(500).json({ error: "Something went wrong on the server" });
});

initDatabase()
  .then(() => {
    app.listen(PORT, () => console.log(`PASS Coffee API listening on http://localhost:${PORT}`));
  })
  .catch((error) => {
    console.error("Could not connect to MySQL. Check your DB_* settings in server/.env", error.message);
    process.exit(1);
  });
