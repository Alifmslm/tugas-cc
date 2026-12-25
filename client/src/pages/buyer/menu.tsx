import { useEffect, useMemo, useState } from "react";
import { RiAddLine, RiCheckLine, RiShoppingBag3Line } from "@remixicon/react";
import { Button } from "@/components/ui/button";
import { SearchInput } from "@/components/ui/field";
import { Skeleton } from "@/components/ui/panel";
import { toast } from "@/components/ui/toast";
import { MenuImage } from "@/components/app/menu-image";
import { EmptyState, PageTitle } from "@/components/app/layout";
import { useCart } from "@/context/cart";
import { api, KATEGORI, rupiah } from "@/lib/api";
import type { MenuItem } from "@/lib/api";

export function BuyerMenuPage() {
  const { lines, add, count, setOpen } = useCart();
  const [menu, setMenu] = useState<MenuItem[] | null>(null);
  const [q, setQ] = useState("");
  const [kategori, setKategori] = useState<string>("Semua");

  useEffect(() => {
    api.get<MenuItem[]>("/menu").then(setMenu).catch((e) => toast("Gagal memuat menu", { status: "error", description: e.message }));
  }, []);

  const filtered = useMemo(
    () => (menu ?? []).filter((m) => (kategori === "Semua" || m.kategori === kategori) && m.nama.toLowerCase().includes(q.toLowerCase())),
    [menu, q, kategori],
  );

  return (
    <>
      <PageTitle
        title="Menu"
        description="Pilih menu, masukkan keranjang, lalu pesan."
        actions={count > 0 && <Button variant="yellow" icon={RiShoppingBag3Line} onClick={() => setOpen(true)}>Keranjang ({count})</Button>}
      />

      <div className="mb-10 flex flex-col gap-5 sm:flex-row sm:items-center sm:justify-between">
        <div className="p5-tabs" role="group" aria-label="Kategori">
          {["Semua", ...KATEGORI].map((k) => (
            <button key={k} type="button" className="p5-tab" aria-pressed={kategori === k} onClick={() => setKategori(k)}>
              <span>{k}</span>
            </button>
          ))}
        </div>
        <SearchInput aria-label="Cari menu" placeholder="Cari menu…" value={q} onChange={setQ} className="sm:w-64" />
      </div>

      <div className="grid grid-cols-1 gap-8 sm:grid-cols-2 lg:grid-cols-3">
        {menu === null && Array.from({ length: 6 }).map((_, i) => <Skeleton key={i} className="h-80" />)}

        {filtered.map((m, i) => {
          const inCart = lines.find((l) => l.menu.id === m.id)?.qty ?? 0;
          return (
            <article key={m.id} className="p5-card relative flex flex-col" style={{ transform: `rotate(${i % 2 ? 1 : -1}deg)` }}>
              <div className="relative overflow-hidden border-b-[3px] border-p5-black">
                <MenuImage src={m.image_url} alt={m.nama} className="aspect-[16/10] w-full" />
                <div aria-hidden className="p5-halftone absolute inset-0 opacity-25 mix-blend-multiply" />
              </div>
              <span className="absolute -left-3 top-3 -skew-x-12 bg-p5-red px-3 py-1 text-p5-white shadow-hard-sm">
                <span className="inline-block skew-x-12 font-display text-lg">{rupiah(m.harga)}</span>
              </span>
              {inCart > 0 && (
                <span className="absolute -right-3 -top-3 flex size-10 rotate-12 items-center justify-center rounded-full border-[3px] border-p5-black bg-p5-yellow font-display text-lg">{inCart}</span>
              )}
              <div className="flex flex-1 flex-col gap-2 p-5">
                <span className="font-mono text-[11px] uppercase tracking-widest text-p5-red">{m.kategori}</span>
                <h3 className="font-display text-2xl uppercase leading-tight">{m.nama}</h3>
                <p className="line-clamp-2 text-sm text-p5-black/70">{m.deskripsi}</p>
                <div className="mt-auto flex justify-end pt-3">
                  <Button
                    size="sm"
                    variant={inCart ? "yellow" : "ink"}
                    icon={inCart ? RiCheckLine : RiAddLine}
                    onClick={() => {
                      add(m);
                      toast(`${m.nama} +1`, { status: "success", duration: 1800 });
                    }}
                  >
                    {inCart ? "Tambah lagi" : "Tambah"}
                  </Button>
                </div>
              </div>
            </article>
          );
        })}
      </div>

      {menu !== null && filtered.length === 0 && <EmptyState>Menu tidak ditemukan</EmptyState>}
    </>
  );
}
