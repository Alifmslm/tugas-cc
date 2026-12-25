import mysql from "mysql2/promise";

// Koneksi ke Database Server (bisa instance terpisah — atur lewat .env)
export const dbConfig = {
  host: process.env.DB_HOST || "localhost",
  port: Number(process.env.DB_PORT || 3306),
  user: process.env.DB_USER || "root",
  password: process.env.DB_PASSWORD || "",
  database: process.env.DB_NAME || "restoran",
};

export const pool = mysql.createPool({ ...dbConfig, connectionLimit: 10 });
