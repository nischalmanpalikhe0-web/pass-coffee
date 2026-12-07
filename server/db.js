const mysql = require("mysql2/promise");
const bcrypt = require("bcryptjs");
const { menuSeed } = require("./data/menuSeed");

const connectionConfig = {
  host: process.env.DB_HOST || "localhost",
  port: Number(process.env.DB_PORT || 3306),
  user: process.env.DB_USER || "root",
  password: process.env.DB_PASSWORD || "",
};

const DB_NAME = process.env.DB_NAME || "pass_coffee";

if (!/^\w+$/.test(DB_NAME)) {
  throw new Error("DB_NAME may only contain letters, numbers and underscores");
}

let pool;

async function initDatabase() {
  const bootstrap = await mysql.createConnection(connectionConfig);
  await bootstrap.query(`CREATE DATABASE IF NOT EXISTS \`${DB_NAME}\``);
  await bootstrap.end();

  pool = mysql.createPool({
    ...connectionConfig,
    database: DB_NAME,
    connectionLimit: 10,
  });

  await pool.query(`
    CREATE TABLE IF NOT EXISTS menu_items (
      id INT AUTO_INCREMENT PRIMARY KEY,
      name VARCHAR(100) NOT NULL,
      category VARCHAR(50) NOT NULL,
      price INT NOT NULL,
      description VARCHAR(255) NOT NULL DEFAULT '',
      image VARCHAR(50) NOT NULL,
      created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
    )`);

  await pool.query(`
    CREATE TABLE IF NOT EXISTS admins (
      id INT AUTO_INCREMENT PRIMARY KEY,
      username VARCHAR(50) NOT NULL UNIQUE,
      password_hash VARCHAR(255) NOT NULL
    )`);

  await pool.query(`
    CREATE TABLE IF NOT EXISTS orders (
      id INT AUTO_INCREMENT PRIMARY KEY,
      total INT NOT NULL,
      status VARCHAR(20) NOT NULL DEFAULT 'Pending',
      created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
    )`);

  await pool.query(`
    CREATE TABLE IF NOT EXISTS order_items (
      id INT AUTO_INCREMENT PRIMARY KEY,
      order_id INT NOT NULL,
      menu_item_id INT NULL,
      name VARCHAR(100) NOT NULL,
      price INT NOT NULL,
      quantity INT NOT NULL,
      FOREIGN KEY (order_id) REFERENCES orders(id) ON DELETE CASCADE
    )`);

  const [[{ menuCount }]] = await pool.query("SELECT COUNT(*) AS menuCount FROM menu_items");
  if (menuCount === 0) {
    const rows = menuSeed.map((item) => [item.name, item.category, item.price, item.description, item.image]);
    await pool.query("INSERT INTO menu_items (name, category, price, description, image) VALUES ?", [rows]);
    console.log(`Seeded ${rows.length} menu items`);
  }

  const [[{ adminCount }]] = await pool.query("SELECT COUNT(*) AS adminCount FROM admins");
  if (adminCount === 0) {
    const username = process.env.ADMIN_USERNAME || "admin";
    const password = process.env.ADMIN_PASSWORD || "admin123";
    const hash = await bcrypt.hash(password, 10);
    await pool.query("INSERT INTO admins (username, password_hash) VALUES (?, ?)", [username, hash]);
    console.log(`Created default admin account "${username}"`);
  }
}

function getPool() {
  if (!pool) throw new Error("Database not initialised");
  return pool;
}

module.exports = { initDatabase, getPool };
