-- =====================================================================
-- Database: Restoran (Tugas Besar Komputasi Awan)
-- Jalankan: mysql -u root -p < db/schema.sql
-- =====================================================================

CREATE DATABASE IF NOT EXISTS restoran CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;
USE restoran;

DROP TABLE IF EXISTS order_items;
DROP TABLE IF EXISTS orders;
DROP TABLE IF EXISTS menu_items;
DROP TABLE IF EXISTS anggota_kelompok;
DROP TABLE IF EXISTS users;

-- Akun login (role: admin / buyer)
CREATE TABLE users (
  id            INT AUTO_INCREMENT PRIMARY KEY,
  nama          VARCHAR(100) NOT NULL,
  username      VARCHAR(50)  NOT NULL UNIQUE,
  password_hash VARCHAR(255) NOT NULL,
  role          ENUM('admin','buyer') NOT NULL DEFAULT 'buyer',
  created_at    TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- Daftar menu restoran
CREATE TABLE menu_items (
  id         INT AUTO_INCREMENT PRIMARY KEY,
  nama       VARCHAR(100) NOT NULL,
  kategori   ENUM('Makanan','Minuman','Dessert','Snack') NOT NULL DEFAULT 'Makanan',
  harga      INT NOT NULL,
  deskripsi  TEXT,
  image_url  VARCHAR(500),
  tersedia   TINYINT(1) NOT NULL DEFAULT 1,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- Transaksi / pesanan buyer (tanpa payment gateway)
CREATE TABLE orders (
  id          INT AUTO_INCREMENT PRIMARY KEY,
  user_id     INT NOT NULL,
  status      ENUM('Pending','Diproses','Selesai','Dibatalkan') NOT NULL DEFAULT 'Pending',
  metode_bayar VARCHAR(50) NOT NULL DEFAULT 'Bayar di Tempat',
  catatan     VARCHAR(255),
  total_harga INT NOT NULL,
  created_at  TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE
);

CREATE TABLE order_items (
  id           INT AUTO_INCREMENT PRIMARY KEY,
  order_id     INT NOT NULL,
  menu_item_id INT NULL,
  nama_menu    VARCHAR(100) NOT NULL,
  qty          INT NOT NULL,
  harga_satuan INT NOT NULL,
  subtotal     INT NOT NULL,
  FOREIGN KEY (order_id) REFERENCES orders(id) ON DELETE CASCADE,
  FOREIGN KEY (menu_item_id) REFERENCES menu_items(id) ON DELETE SET NULL
);

-- Anggota kelompok (ditampilkan di landing page "Built by")
CREATE TABLE anggota_kelompok (
  id     INT AUTO_INCREMENT PRIMARY KEY,
  nama   VARCHAR(100) NOT NULL,
  nim    VARCHAR(20)  NOT NULL,
  urutan INT NOT NULL DEFAULT 0
);

-- ---------------------------------------------------------------------
-- Seed data
-- ---------------------------------------------------------------------

-- admin / admin123   |   buyer / buyer123
INSERT INTO users (nama, username, password_hash, role) VALUES
('Administrator', 'admin', '$2b$10$QeEoNKtj1PAlw1GSMUl27uNzYFxovjO6ryLS8f7T18RrriTs5x/mK', 'admin'),
('Buyer Demo',    'buyer', '$2b$10$iySz9bw0AIGA/fsQ8uHbmuxA8LYQzNj2/484Wt1YGqDiG/arwXz.e', 'buyer');

-- GANTI dengan nama & NIM anggota kelompok kalian
INSERT INTO anggota_kelompok (nama, nim, urutan) VALUES
('Nama Anggota 1', '1301XXXXXX', 1),
('Nama Anggota 2', '1301XXXXXX', 2),
('Nama Anggota 3', '1301XXXXXX', 3),
('Nama Anggota 4', '1301XXXXXX', 4);

INSERT INTO menu_items (nama, kategori, harga, deskripsi, image_url) VALUES
('Nasi Goreng Spesial', 'Makanan', 28000, 'Nasi goreng dengan telur mata sapi, ayam suwir, dan kerupuk.', 'https://images.unsplash.com/photo-1512058564366-18510be2db19?w=600'),
('Mie Ayam Bakso',      'Makanan', 25000, 'Mie kenyal dengan topping ayam kecap dan bakso sapi.',        'https://images.unsplash.com/photo-1569718212165-3a8278d5f624?w=600'),
('Sate Ayam Madura',    'Makanan', 30000, '10 tusuk sate ayam dengan bumbu kacang khas Madura.',         'https://images.unsplash.com/photo-1529563021893-cc83c992d75d?w=600'),
('Ayam Geprek',         'Makanan', 22000, 'Ayam goreng tepung digeprek dengan sambal bawang.',            NULL),
('Es Teh Manis',        'Minuman',  6000, 'Teh melati dingin dengan gula asli.',                         'https://images.unsplash.com/photo-1556679343-c7306c1976bc?w=600'),
('Es Kopi Susu Aren',   'Minuman', 18000, 'Espresso, susu segar, dan gula aren.',                        'https://images.unsplash.com/photo-1461023058943-07fcbe16d735?w=600'),
('Jus Alpukat',         'Minuman', 15000, 'Alpukat segar diblender dengan susu cokelat.',                NULL),
('Pisang Goreng Keju',  'Snack',   15000, 'Pisang goreng renyah dengan parutan keju dan susu kental.',   NULL),
('Kentang Goreng',      'Snack',   14000, 'Kentang goreng renyah dengan saus sambal & mayo.',            'https://images.unsplash.com/photo-1573080496219-bb080dd4f877?w=600'),
('Es Krim Cokelat',     'Dessert', 12000, 'Dua scoop es krim cokelat dengan topping almond.',            'https://images.unsplash.com/photo-1563805042-7684c019e1cb?w=600');
