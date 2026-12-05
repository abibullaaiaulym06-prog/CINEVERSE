const mysql = require("mysql2/promise");

const pool = mysql.createPool({
  host: process.env.MYSQL_HOST || "127.0.0.1",
  port: Number(process.env.MYSQL_PORT || 3306),
  user: process.env.MYSQL_USER || "root",
  password: process.env.MYSQL_PASSWORD || "",
  database: process.env.MYSQL_DATABASE || "cineverse_sql",
  waitForConnections: true,
  connectionLimit: 10,
  queueLimit: 0
});

async function ensureDatabase() {
  const connection = await mysql.createConnection({
    host: process.env.MYSQL_HOST || "127.0.0.1",
    port: Number(process.env.MYSQL_PORT || 3306),
    user: process.env.MYSQL_USER || "root",
    password: process.env.MYSQL_PASSWORD || ""
  });
  await connection.query("CREATE DATABASE IF NOT EXISTS `cineverse_sql` CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci");
  await connection.end();
}

module.exports = { pool, ensureDatabase };
