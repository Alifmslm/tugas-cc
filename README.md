# Warung Awan — Website Pemesanan Restoran

Website untuk **Tugas Besar BBK3CAB3 Komputasi Awan**. Website ini dipakai untuk mendemokan:

1. **Webserver on Instance**: aplikasi Node.js (Express + React) yang jalan di instance cloud
2. **Database Server on Instance**: MySQL/MariaDB di instance terpisah
3. **Load Balancer**: minimal 2 instance webserver. Badge **"Instance 1 / 2"** di navbar menunjukkan instance mana yang sedang melayani request

## Fitur

| Role | Fitur |
|------|-------|
| **Publik** | Landing page, preview menu, bagian **"Built by"** (nama + NIM anggota kelompok, diambil dari database) |
| **Buyer** | Register & login, lihat menu (filter kategori + search), keranjang, checkout (dummy "Bayar di Tempat", tanpa payment gateway), riwayat pesanan + status, batalkan pesanan yang masih Pending |
| **Admin** | Login, dashboard statistik, **CRUD menu** (tambah/ubah/hapus, tandai habis), kelola pesanan masuk (ubah status Pending → Diproses → Selesai / Dibatalkan) |
| **Semua** | Badge instance server (klik untuk request ulang) |

**Akun default** (dari `db/schema.sql`):
- Admin: `admin` / `admin123`
- Buyer: `buyer` / `buyer123`

## Tech Stack

- **Frontend**: React 19 + Vite + Tailwind CSS v4, dengan komponen UI buatan sendiri bergaya **Persona 5 × funky 80's** (`client/src/components/ui/*`)
- **Backend**: Node.js 22 + Express 5 (REST API di `/api/*`, sekaligus menyajikan hasil build React)
- **Database**: MySQL 8 / MariaDB 10+
- **Session**: disimpan di tabel MySQL (`express-mysql-session`), jadi login tetap valid walaupun Load Balancer memindahkan request ke instance lain

## Struktur Folder

```
├── client/                 # React (di-build jadi client/dist)
│   └── src/
│       ├── components/ui   # design system P5: button, field, dialog, toast, tag, decor, ...
│       ├── styles/         # globals.css (token warna/font) + p5.css (tekstur, animasi)
│       ├── components/app  # komponen aplikasi (header, cart drawer, instance badge)
│       ├── pages/          # landing, auth, buyer/*, admin/*
│       └── context/        # auth & keranjang
├── server/                 # Express API
│   ├── index.js            # entry point (+ /health untuk Load Balancer)
│   ├── db.js               # koneksi ke Database Server
│   ├── routes/             # auth, menu (CRUD), orders (transaksi), public (info, anggota, stats)
│   └── .env.example
├── db/schema.sql           # struktur tabel + seed data
└── deploy/                 # contoh config Nginx Load Balancer & systemd service
```

## Menjalankan di Lokal

```bash
# 1. Siapkan database
mysql -u root -p < db/schema.sql
mysql -u root -p -e "CREATE USER 'restoran'@'localhost' IDENTIFIED BY 'restoran123';
                     GRANT ALL ON restoran.* TO 'restoran'@'localhost';"

# 2. Konfigurasi
cp server/.env.example server/.env      # sesuaikan kredensial DB

# 3. Install + build + jalankan
npm run setup
npm start                                # buka http://localhost:3000
```

Mode development (hot reload): jalankan `npm run dev:server` dan `npm run dev:client` lalu buka `http://localhost:5173`.

> **Ganti data anggota kelompok** di bagian `INSERT INTO anggota_kelompok` pada `db/schema.sql` sebelum import, atau langsung di database:
> `UPDATE anggota_kelompok SET nama='Nama Asli', nim='1301XXXXXX' WHERE urutan=1;`

## Endpoint API

| Method | Endpoint | Akses | Keterangan |
|--------|----------|-------|------------|
| GET | `/health` | publik | health check LB (cek koneksi DB) |
| GET | `/api/info` | publik | nomor instance + hostname |
| GET | `/api/anggota` | publik | anggota kelompok |
| POST | `/api/auth/register` · `/login` · `/logout` | publik | autentikasi |
| GET | `/api/auth/me` | publik | user yang sedang login |
| GET | `/api/menu` | publik | daftar menu |
| POST · PUT · DELETE | `/api/menu[/:id]` | admin | CRUD menu |
| POST | `/api/orders` | buyer | checkout / buat transaksi |
| GET | `/api/orders` | login | buyer: milik sendiri, admin: semua |
| PATCH | `/api/orders/:id/status` | admin | ubah status pesanan |
| POST | `/api/orders/:id/cancel` | buyer | batalkan pesanan Pending |
| GET | `/api/stats` | admin | statistik dashboard |
