import { useEffect, useMemo, useState } from "react";
import { RiAddLine, RiCheckLine } from "@remixicon/react";
import { Button } from "@/components/base/buttons/button";
import { SearchField } from "@/components/base/search-field/search-field";
import { SegmentedControl, SegmentedControlItem } from "@/components/base/segmented-control/segmented-control";
import { Skeleton } from "@/components/base/skeleton/skeleton";
import { toast } from "@/components/base/toast/toast";
import { MenuImage } from "@/components/app/menu-image";
import { PageTitle } from "@/components/app/layout";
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
    () =>
      (menu ?? []).filter(
        (m) => (kategori === "Semua" || m.kategori === kategori) && m.nama.toLowerCase().includes(q.toLowerCase()),
      ),
    [menu, q, kategori],
  );

  return (
    <>
      <PageTitle
        title="Menu"
        description="Pilih menu, tambahkan ke keranjang, lalu pesan."
        actions={count > 0 && <Button onClick={() => setOpen(true)}>Lihat Keranjang ({count})</Button>}
      />

      <div className="mb-6 flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <SegmentedControl
          aria-label="Kategori"
          selectedKeys={[kategori]}
          onSelectionChange={(keys) => setKategori(String([...keys][0] ?? "Semua"))}
          className="self-start overflow-x-auto"
        >
          {["Semua", ...KATEGORI].map((k) => (
            <SegmentedControlItem key={k} id={k}>{k}</SegmentedControlItem>
          ))}
        </SegmentedControl>
        <SearchField aria-label="Cari menu" placeholder="Cari menu…" value={q} onChange={setQ} className="sm:w-64" />
      </div>

      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
        {menu === null &&
          Array.from({ length: 6 }).map((_, i) => <Skeleton key={i} className="h-80 rounded-3xl" />)}

        {filtered.map((m) => {
          const inCart = lines.find((l) => l.menu.id === m.id)?.qty ?? 0;
          return (
            <article key={m.id} className="flex flex-col overflow-hidden rounded-3xl border border-border-button-default bg-background-primary-default shadow-xs">
              <MenuImage src={m.image_url} alt={m.nama} className="aspect-[16/10] w-full" />
              <div className="flex flex-1 flex-col gap-2 p-4">
                <span className="text-caption-1-medium text-text-tertiary">{m.kategori}</span>
                <h3 className="text-headline-semibold text-text-primary">{m.nama}</h3>
                <p className="line-clamp-2 text-body-2-regular text-text-secondary">{m.deskripsi}</p>
                <div className="mt-auto flex items-center justify-between pt-2">
                  <span className="text-headline-semibold text-text-primary">{rupiah(m.harga)}</span>
                  <Button
                    size="small"
                    variant={inCart ? "secondary" : "primary"}
                    leadingIcon={inCart ? RiCheckLine : RiAddLine}
                    onClick={() => {
                      add(m);
                      toast(`${m.nama} ditambahkan`, { status: "success", duration: 2000 });
                    }}
                  >
                    {inCart ? `${inCart} di keranjang` : "Tambah"}
                  </Button>
                </div>
              </div>
            </article>
          );
        })}
      </div>

      {menu !== null && filtered.length === 0 && (
        <p className="py-16 text-center text-body-regular text-text-tertiary">Menu tidak ditemukan.</p>
      )}
    </>
  );
}
