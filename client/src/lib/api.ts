export type Role = "admin" | "buyer";
export interface User { id: number; nama: string; username: string; role: Role }
export type Kategori = "Makanan" | "Minuman" | "Dessert" | "Snack";
export const KATEGORI: Kategori[] = ["Makanan", "Minuman", "Dessert", "Snack"];
export interface MenuItem {
  id: number;
  nama: string;
  kategori: Kategori;
  harga: number;
  deskripsi: string | null;
  image_url: string | null;
  tersedia: boolean;
}
export type OrderStatus = "Pending" | "Diproses" | "Selesai" | "Dibatalkan";
export const ORDER_STATUS: OrderStatus[] = ["Pending", "Diproses", "Selesai", "Dibatalkan"];
export interface OrderItem { id: number; menu_item_id: number | null; nama_menu: string; qty: number; harga_satuan: number; subtotal: number }
export interface Order {
  id: number;
  user_id: number;
  nama_buyer: string;
  status: OrderStatus;
  metode_bayar: string;
  catatan: string | null;
  total_harga: number;
  created_at: string;
  items: OrderItem[];
}
export interface Anggota { nama: string; nim: string }
export interface InstanceInfo { instance: string; hostname: string }
export interface Stats { total_menu: number; total_pesanan: number; pesanan_pending: number; pendapatan: number; total_buyer: number }

async function request<T>(method: string, url: string, body?: unknown): Promise<T> {
  const res = await fetch(`/api${url}`, {
    method,
    credentials: "same-origin",
    headers: body ? { "Content-Type": "application/json" } : undefined,
    body: body ? JSON.stringify(body) : undefined,
  });
  const data = await res.json().catch(() => ({}));
  if (!res.ok) throw new Error(data.error || `Request gagal (${res.status})`);
  return data as T;
}

export const api = {
  get: <T>(url: string) => request<T>("GET", url),
  post: <T>(url: string, body?: unknown) => request<T>("POST", url, body ?? {}),
  put: <T>(url: string, body: unknown) => request<T>("PUT", url, body),
  patch: <T>(url: string, body: unknown) => request<T>("PATCH", url, body),
  del: <T>(url: string) => request<T>("DELETE", url),
};

export const rupiah = (n: number) =>
  new Intl.NumberFormat("id-ID", { style: "currency", currency: "IDR", maximumFractionDigits: 0 }).format(n);

export const tanggal = (s: string) =>
  new Intl.DateTimeFormat("id-ID", { dateStyle: "medium", timeStyle: "short" }).format(new Date(s));
