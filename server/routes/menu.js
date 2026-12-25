import { Router } from "express";
import { pool } from "../db.js";
import { requireRole } from "../middleware/auth.js";

const router = Router();
const KATEGORI = ["Makanan", "Minuman", "Dessert", "Snack"];

function parseMenu(body) {
  const nama = String(body.nama || "").trim();
  const kategori = body.kategori;
  const harga = Number(body.harga);
  if (!nama) return { error: "Nama menu wajib diisi" };
  if (!KATEGORI.includes(kategori)) return { error: "Kategori tidak valid" };
  if (!Number.isInteger(harga) || harga < 0) return { error: "Harga tidak valid" };
  return {
    data: [nama, kategori, harga, body.deskripsi || null, body.image_url || null, body.tersedia === false ? 0 : 1],
  };
}

// Read (publik): buyer hanya lihat menu yang tersedia, admin lihat semua
router.get("/", async (req, res) => {
  const isAdmin = req.session.user?.role === "admin";
  const [rows] = await pool.query(
    `SELECT * FROM menu_items ${isAdmin ? "" : "WHERE tersedia = 1"} ORDER BY kategori, nama`,
  );
  res.json(rows.map((r) => ({ ...r, tersedia: !!r.tersedia })));
});

// Create
router.post("/", requireRole("admin"), async (req, res) => {
  const { data, error } = parseMenu(req.body || {});
  if (error) return res.status(400).json({ error });
  const [r] = await pool.query(
    "INSERT INTO menu_items (nama, kategori, harga, deskripsi, image_url, tersedia) VALUES (?, ?, ?, ?, ?, ?)",
    data,
  );
  res.status(201).json({ id: r.insertId });
});

// Update
router.put("/:id", requireRole("admin"), async (req, res) => {
  const { data, error } = parseMenu(req.body || {});
  if (error) return res.status(400).json({ error });
  const [r] = await pool.query(
    "UPDATE menu_items SET nama=?, kategori=?, harga=?, deskripsi=?, image_url=?, tersedia=? WHERE id=?",
    [...data, req.params.id],
  );
  if (!r.affectedRows) return res.status(404).json({ error: "Menu tidak ditemukan" });
  res.json({ ok: true });
});

// Delete
router.delete("/:id", requireRole("admin"), async (req, res) => {
  const [r] = await pool.query("DELETE FROM menu_items WHERE id = ?", [req.params.id]);
  if (!r.affectedRows) return res.status(404).json({ error: "Menu tidak ditemukan" });
  res.json({ ok: true });
});

export default router;
