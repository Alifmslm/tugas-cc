import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { RiDeleteBinLine, RiShoppingBag3Line, RiStore2Line } from "@remixicon/react";
import { Drawer, DrawerBody, DrawerFooter, DrawerHeader } from "@/components/base/drawer/drawer";
import { Button } from "@/components/base/buttons/button";
import { NumberField } from "@/components/base/number-field/number-field";
import { Textarea } from "@/components/base/textarea/textarea";
import { Chip } from "@/components/base/badges/chip";
import { Divider } from "@/components/base/divider/divider";
import { toast } from "@/components/base/toast/toast";
import { MenuImage } from "@/components/app/menu-image";
import { useCart } from "@/context/cart";
import { api, rupiah } from "@/lib/api";

export function CartDrawer({ isOpen, onOpenChange }: { isOpen: boolean; onOpenChange: (open: boolean) => void }) {
  const { lines, total, setQty, remove, clear } = useCart();
  const [catatan, setCatatan] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const navigate = useNavigate();

  const checkout = async () => {
    setSubmitting(true);
    try {
      const r = await api.post<{ id: number; total_harga: number }>("/orders", {
        items: lines.map((l) => ({ menu_item_id: l.menu.id, qty: l.qty })),
        catatan,
      });
      clear();
      setCatatan("");
      onOpenChange(false);
      toast(`Pesanan #${r.id} berhasil dibuat`, { status: "success", description: `Total ${rupiah(r.total_harga)} — bayar di kasir saat pesanan siap.` });
      navigate("/pesanan");
    } catch (e) {
      toast("Checkout gagal", { status: "error", description: (e as Error).message });
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <Drawer isOpen={isOpen} onOpenChange={onOpenChange} placement="end">
      <DrawerHeader title="Keranjang" description={`${lines.length} jenis menu`} icon={RiShoppingBag3Line} />
      <DrawerBody>
        {lines.length === 0 ? (
          <p className="py-10 text-center text-body-regular text-text-tertiary">Keranjang masih kosong. Yuk pilih menu dulu!</p>
        ) : (
          <div className="flex flex-col gap-4">
            {lines.map((l) => (
              <div key={l.menu.id} className="flex items-center gap-3">
                <MenuImage src={l.menu.image_url} alt={l.menu.nama} className="size-14 shrink-0 rounded-xl" />
                <div className="flex min-w-0 flex-1 flex-col">
                  <span className="truncate text-body-medium text-text-primary">{l.menu.nama}</span>
                  <span className="text-body-2-regular text-text-secondary">{rupiah(l.menu.harga)}</span>
                </div>
                <NumberField
                  aria-label={`Jumlah ${l.menu.nama}`}
                  size="small"
                  className="w-28"
                  minValue={1}
                  maxValue={99}
                  value={l.qty}
                  onChange={(v) => setQty(l.menu.id, Number.isNaN(v) ? 1 : v)}
                />
                <Button variant="ghost" size="small" iconOnly leadingIcon={RiDeleteBinLine} aria-label={`Hapus ${l.menu.nama}`} onClick={() => remove(l.menu.id)} />
              </div>
            ))}
            <Divider />
            <Textarea label="Catatan (opsional)" placeholder="Contoh: tidak pedas, es dipisah" value={catatan} onChange={setCatatan} maxLength={255} />
            <div className="flex items-center justify-between">
              <span className="text-body-regular text-text-secondary">Metode pembayaran</span>
              <Chip color="soft" variant="caption"><RiStore2Line aria-hidden className="me-1 size-3.5" />Bayar di Tempat</Chip>
            </div>
            <div className="flex items-center justify-between">
              <span className="text-headline-medium text-text-primary">Total</span>
              <span className="text-title-3-semibold text-text-primary">{rupiah(total)}</span>
            </div>
          </div>
        )}
      </DrawerBody>
      <DrawerFooter>
        <Button variant="secondary" onClick={() => onOpenChange(false)}>Lanjut Pilih</Button>
        <Button onClick={checkout} disabled={lines.length === 0 || submitting}>
          {submitting ? "Memproses…" : "Pesan Sekarang"}
        </Button>
      </DrawerFooter>
    </Drawer>
  );
}
