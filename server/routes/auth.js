import { Router } from "express";
import bcrypt from "bcryptjs";
import { pool } from "../db.js";

const router = Router();

router.get("/me", (req, res) => res.json({ user: req.session.user || null }));

router.post("/login", async (req, res) => {
  const { username, password } = req.body || {};
  if (!username || !password) return res.status(400).json({ error: "Username dan password wajib diisi" });
  const [rows] = await pool.query("SELECT * FROM users WHERE username = ?", [username]);
  const user = rows[0];
  if (!user || !(await bcrypt.compare(password, user.password_hash))) {
    return res.status(401).json({ error: "Username atau password salah" });
  }
  req.session.user = { id: user.id, nama: user.nama, username: user.username, role: user.role };
  res.json({ user: req.session.user });
});

router.post("/register", async (req, res) => {
  const { nama, username, password } = req.body || {};
  if (!nama || !username || !password) return res.status(400).json({ error: "Semua field wajib diisi" });
  if (password.length < 6) return res.status(400).json({ error: "Password minimal 6 karakter" });
  const [exists] = await pool.query("SELECT id FROM users WHERE username = ?", [username]);
  if (exists.length) return res.status(409).json({ error: "Username sudah dipakai" });
  const hash = await bcrypt.hash(password, 10);
  const [r] = await pool.query(
    "INSERT INTO users (nama, username, password_hash, role) VALUES (?, ?, ?, 'buyer')",
    [nama, username, hash],
  );
  req.session.user = { id: r.insertId, nama, username, role: "buyer" };
  res.status(201).json({ user: req.session.user });
});

router.post("/logout", (req, res) => {
  req.session.destroy(() => res.json({ ok: true }));
});

export default router;
