import { Router } from "express";
import os from "node:os";
import { pool } from "../db.js";
import { requireRole } from "../middleware/auth.js";

const router = Router();

// Info instance — dipakai untuk membuktikan Load Balancer bekerja
router.get("/info", (req, res) => {
  res.json({ instance: process.env.INSTANCE_NAME || "1", hostname: os.hostname() });
});

// Anggota kelompok (landing page "Built by")
router.get("/anggota", async (req, res) => {
  const [rows] = await pool.query("SELECT nama, nim FROM anggota_kelompok ORDER BY urutan, id");
  res.json(rows);
});

// Ringkasan dashboard admin
router.get("/stats", requireRole("admin"), async (req, res) => {
  const [[s]] = await pool.query(`SELECT
      (SELECT COUNT(*) FROM menu_items) AS total_menu,
      (SELECT COUNT(*) FROM orders) AS total_pesanan,
      (SELECT COUNT(*) FROM orders WHERE status = 'Pending') AS pesanan_pending,
      (SELECT COALESCE(SUM(total_harga), 0) FROM orders WHERE status = 'Selesai') AS pendapatan,
      (SELECT COUNT(*) FROM users WHERE role = 'buyer') AS total_buyer`);
  res.json(Object.fromEntries(Object.entries(s).map(([k, v]) => [k, Number(v)])));
});

export default router;
