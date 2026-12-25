import { Router } from "express";
import { pool } from "../db.js";
import { requireLogin, requireRole } from "../middleware/auth.js";

const router = Router();
const STATUS = ["Pending", "Diproses", "Selesai", "Dibatalkan"];

async function attachItems(orders) {
  if (!orders.length) return orders;
  const [items] = await pool.query("SELECT * FROM order_items WHERE order_id IN (?)", [orders.map((o) => o.id)]);
  return orders.map((o) => ({ ...o, items: items.filter((i) => i.order_id === o.id) }));
}

// Buyer membuat transaksi (checkout) — tanpa payment gateway
router.post("/", requireRole("buyer"), async (req, res) => {
  const { items, catatan } = req.body || {};
  if (!Array.isArray(items) || !items.length) return res.status(400).json({ error: "Keranjang kosong" });

  const conn = await pool.getConnection();
  try {
    await conn.beginTransaction();
    const ids = items.map((i) => Number(i.menu_item_id));
    const [menus] = await conn.query("SELECT * FROM menu_items WHERE id IN (?) AND tersedia = 1", [ids]);

    const lines = [];
    for (const it of items) {
      const menu = menus.find((m) => m.id === Number(it.menu_item_id));
      const qty = Number(it.qty);
      if (!menu) throw new Error("Ada menu yang tidak tersedia");
      if (!Number.isInteger(qty) || qty < 1 || qty > 99) throw new Error("Jumlah tidak valid");
      lines.push({ menu, qty, subtotal: menu.harga * qty });
    }
    const total = lines.reduce((s, l) => s + l.subtotal, 0);

    const [r] = await conn.query(
      "INSERT INTO orders (user_id, catatan, total_harga) VALUES (?, ?, ?)",
      [req.session.user.id, catatan || null, total],
    );
    for (const l of lines) {
      await conn.query(
        "INSERT INTO order_items (order_id, menu_item_id, nama_menu, qty, harga_satuan, subtotal) VALUES (?, ?, ?, ?, ?, ?)",
        [r.insertId, l.menu.id, l.menu.nama, l.qty, l.menu.harga, l.subtotal],
      );
    }
    await conn.commit();
    res.status(201).json({ id: r.insertId, total_harga: total });
  } catch (err) {
    await conn.rollback();
    res.status(400).json({ error: err.message });
  } finally {
    conn.release();
  }
});

// Buyer: riwayat sendiri | Admin: semua pesanan
router.get("/", requireLogin, async (req, res) => {
  const { id, role } = req.session.user;
  const [orders] = await pool.query(
    `SELECT o.*, u.nama AS nama_buyer FROM orders o JOIN users u ON u.id = o.user_id
     ${role === "admin" ? "" : "WHERE o.user_id = ?"} ORDER BY o.created_at DESC, o.id DESC`,
    role === "admin" ? [] : [id],
  );
  res.json(await attachItems(orders));
});

// Admin: update status pesanan
router.patch("/:id/status", requireRole("admin"), async (req, res) => {
  const { status } = req.body || {};
  if (!STATUS.includes(status)) return res.status(400).json({ error: "Status tidak valid" });
  const [r] = await pool.query("UPDATE orders SET status = ? WHERE id = ?", [status, req.params.id]);
  if (!r.affectedRows) return res.status(404).json({ error: "Pesanan tidak ditemukan" });
  res.json({ ok: true });
});

// Buyer: batalkan pesanan sendiri yang masih Pending
router.post("/:id/cancel", requireRole("buyer"), async (req, res) => {
  const [r] = await pool.query(
    "UPDATE orders SET status = 'Dibatalkan' WHERE id = ? AND user_id = ? AND status = 'Pending'",
    [req.params.id, req.session.user.id],
  );
  if (!r.affectedRows) return res.status(400).json({ error: "Pesanan tidak bisa dibatalkan" });
  res.json({ ok: true });
});

export default router;
