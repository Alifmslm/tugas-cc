import "dotenv/config";
import express from "express";
import session from "express-session";
import MySQLStoreFactory from "express-mysql-session";
import path from "node:path";
import fs from "node:fs";
import { fileURLToPath } from "node:url";
import { dbConfig, pool } from "./db.js";
import authRoutes from "./routes/auth.js";
import menuRoutes from "./routes/menu.js";
import orderRoutes from "./routes/orders.js";
import publicRoutes from "./routes/public.js";

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const PORT = Number(process.env.PORT || 3000);
const INSTANCE = process.env.INSTANCE_NAME || "1";

const app = express();
app.set("trust proxy", 1); // di belakang Load Balancer
app.use(express.json());

// Setiap response membawa header instance → mudah dicek via curl saat uji Load Balancer
app.use((req, res, next) => {
  res.setHeader("X-Instance", INSTANCE);
  next();
});

// Session disimpan di MySQL (bukan memori) supaya login tetap valid
// walaupun Load Balancer mengarahkan request ke instance yang berbeda.
const MySQLStore = MySQLStoreFactory(session);
app.use(
  session({
    secret: process.env.SESSION_SECRET || "ganti-secret-ini",
    resave: false,
    saveUninitialized: false,
    store: new MySQLStore({ ...dbConfig, createDatabaseTable: true }),
    cookie: { httpOnly: true, sameSite: "lax", maxAge: 1000 * 60 * 60 * 8 },
  }),
);

// Health check untuk target group Load Balancer
app.get("/health", async (req, res) => {
  try {
    await pool.query("SELECT 1");
    res.json({ status: "ok", instance: INSTANCE, db: "connected" });
  } catch {
    res.status(500).json({ status: "error", instance: INSTANCE, db: "disconnected" });
  }
});

app.use("/api/auth", authRoutes);
app.use("/api/menu", menuRoutes);
app.use("/api/orders", orderRoutes);
app.use("/api", publicRoutes);
app.use("/api", (req, res) => res.status(404).json({ error: "Not found" }));

// Sajikan hasil build React (client/dist)
const distDir = path.resolve(__dirname, "../client/dist");
if (fs.existsSync(distDir)) {
  app.use(express.static(distDir));
  app.get(/.*/, (req, res) => res.sendFile(path.join(distDir, "index.html")));
}

app.use((err, req, res, next) => {
  console.error(err);
  res.status(500).json({ error: "Terjadi kesalahan pada server" });
});

app.listen(PORT, () => console.log(`Server instance ${INSTANCE} berjalan di port ${PORT}`));
