import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import { RiArrowRightLine, RiCloudLine, RiRestaurantLine, RiTimeLine } from "@remixicon/react";
import { Button } from "@/components/base/buttons/button";
import { Avatar } from "@/components/base/avatar/avatar";
import { Chip } from "@/components/base/badges/chip";
import { MenuImage } from "@/components/app/menu-image";
import { useAuth } from "@/context/auth";
import { api, rupiah } from "@/lib/api";
import type { Anggota, MenuItem } from "@/lib/api";

const AVATAR_COLORS = ["blue", "lime", "pink", "neutral"] as const;

export function LandingPage() {
  const { user } = useAuth();
  const navigate = useNavigate();
  const [menu, setMenu] = useState<MenuItem[]>([]);
  const [anggota, setAnggota] = useState<Anggota[]>([]);

  useEffect(() => {
    api.get<MenuItem[]>("/menu").then((m) => setMenu(m.slice(0, 4))).catch(() => {});
    api.get<Anggota[]>("/anggota").then(setAnggota).catch(() => {});
  }, []);

  const primaryTarget = user ? (user.role === "admin" ? "/admin" : "/menu") : "/register";

  return (
    <div className="flex flex-col gap-16">
      {/* Hero */}
      <section className="flex flex-col items-center gap-6 rounded-3xl border border-border-button-default bg-background-primary-default px-6 py-16 text-center shadow-xs">
        <Chip color="orange" variant="caption"><RiTimeLine aria-hidden className="me-1 size-3.5" />Buka setiap hari 10.00 – 22.00</Chip>
        <h1 className="max-w-2xl text-display-3-semibold text-text-primary">Makanan rumahan, dipesan dari awan.</h1>
        <p className="max-w-xl text-headline-regular text-text-secondary">
          Pilih menu favoritmu, masukkan ke keranjang, dan pesan dalam hitungan detik. Bayar langsung di kasir saat pesanan siap.
        </p>
        <div className="flex flex-wrap justify-center gap-2">
          <Button trailingIcon={RiArrowRightLine} onClick={() => navigate(primaryTarget)}>
            {user ? "Buka Aplikasi" : "Mulai Pesan"}
          </Button>
          {!user && <Button variant="secondary" onClick={() => navigate("/login")}>Saya sudah punya akun</Button>}
        </div>
      </section>

      {/* Preview menu */}
      <section className="flex flex-col gap-6">
        <div className="flex items-end justify-between gap-4">
          <div className="flex flex-col gap-1">
            <h2 className="text-title-3-semibold text-text-primary">Menu favorit</h2>
            <p className="text-body-regular text-text-secondary">Sedikit gambaran dari dapur kami.</p>
          </div>
          <Button variant="ghost" trailingIcon={RiArrowRightLine} onClick={() => navigate(user?.role === "buyer" ? "/menu" : "/login")}>
            Lihat semua
          </Button>
        </div>
        <div className="grid grid-cols-2 gap-4 lg:grid-cols-4">
          {menu.map((m) => (
            <article key={m.id} className="overflow-hidden rounded-3xl border border-border-button-default bg-background-primary-default">
              <MenuImage src={m.image_url} alt={m.nama} className="aspect-[4/3] w-full" />
              <div className="flex flex-col gap-1 p-4">
                <span className="text-caption-1-medium text-text-tertiary">{m.kategori}</span>
                <span className="text-body-semibold text-text-primary">{m.nama}</span>
                <span className="text-body-medium text-text-secondary">{rupiah(m.harga)}</span>
              </div>
            </article>
          ))}
        </div>
      </section>

      {/* Built by */}
      <section className="flex flex-col items-center gap-6 border-t border-separator-border pt-10 pb-4">
        <div className="flex flex-col items-center gap-1 text-center">
          <span className="flex items-center gap-1.5 text-caption-1-semibold uppercase tracking-wider text-text-tertiary">
            <RiCloudLine aria-hidden className="size-4" /> Tugas Besar Komputasi Awan
          </span>
          <h2 className="text-title-3-semibold text-text-primary">Built by</h2>
        </div>
        <div className="grid w-full max-w-4xl grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-4">
          {anggota.map((a, i) => (
            <div key={a.nim + i} className="flex items-center gap-3 rounded-2xl border border-border-button-default bg-background-primary-default p-3">
              <Avatar size="lg" color={AVATAR_COLORS[i % AVATAR_COLORS.length]} initials={a.nama.slice(0, 1).toUpperCase()} />
              <div className="flex min-w-0 flex-col">
                <span className="truncate text-body-medium text-text-primary">{a.nama}</span>
                <span className="text-body-2-regular text-text-tertiary tabular-nums">{a.nim}</span>
              </div>
            </div>
          ))}
        </div>
        <p className="flex items-center gap-1.5 text-caption-1-regular text-text-tertiary">
          <RiRestaurantLine aria-hidden className="size-3.5" /> Warung Awan — prototype aplikasi pemesanan restoran
        </p>
      </section>
    </div>
  );
}
