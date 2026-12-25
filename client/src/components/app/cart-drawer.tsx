import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { RiDeleteBinLine, RiShoppingBag3Line, RiStore2Line } from "@remixicon/react";
import { Dialog } from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { NumberStepper, Textarea } from "@/components/ui/field";
import { Tag } from "@/components/ui/tag";
import { toast } from "@/components/ui/toast";
import { MenuImage } from "@/components/app/menu-image";
import { useCart } from "@/context/cart";
import { api, rupiah } from "@/lib/api";

export function CartDrawer({ open, onClose }: { open: boolean; onClose: () => void }) {
  const { lines, total, count, setQty, remove, clear } = useCart();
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
      onClose();
      toast(`Pesanan #${r.id} masuk!`, { status: "success", description: `Total ${rupiah(r.total_harga)} — bayar di kasir saat pesanan siap.` });
      navigate("/pesanan");
    } catch (e) {
      toast("Checkout gagal", { status: "error", description: (e as Error).message });
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <Dialog
      open={open}
      onClose={onClose}
      variant="drawer"
      title="Keranjang"
      description={`${count} item · ${lines.length} jenis menu`}
      icon={RiShoppingBag3Line}
      footer={
        <>
          <Button variant="white" size="sm" onClick={onClose}>Lanjut pilih</Button>
          <Button variant="red" size="sm" onClick={checkout} disabled={lines.length === 0 || submitting}>
            {submitting ? "Memproses…" : "Pesan sekarang"}
          </Button>
        </>
      }
    >
      {lines.length === 0 ? (
        <div className="flex flex-col items-center gap-3 py-16 text-center">
          <RiShoppingBag3Line aria-hidden className="size-14 text-p5-red" />
          <p className="font-display text-2xl uppercase">Keranjang masih kosong</p>
          <p className="font-mono text-xs uppercase tracking-wider text-p5-black/60">Yuk pilih menu dulu!</p>
        </div>
      ) : (
        <div className="flex flex-col gap-5">
          <ul className="flex flex-col gap-4">
            {lines.map((l) => (
              <li key={l.menu.id} className="flex items-center gap-3">
                <MenuImage src={l.menu.image_url} alt={l.menu.nama} className="size-14 shrink-0 -rotate-3 border-[3px] border-p5-black shadow-hard-sm" />
                <div className="flex min-w-0 flex-1 flex-col">
                  <span className="truncate font-display text-lg uppercase leading-tight">{l.menu.nama}</span>
                  <span className="font-mono text-xs text-p5-black/70">{rupiah(l.menu.harga)} × {l.qty}</span>
                </div>
                <NumberStepper aria-label={`Jumlah ${l.menu.nama}`} min={1} max={99} value={l.qty} onChange={(v) => setQty(l.menu.id, v)} />
                <Button variant="ghost" size="sm" iconOnly icon={RiDeleteBinLine} aria-label={`Hapus ${l.menu.nama}`} onClick={() => remove(l.menu.id)} />
              </li>
            ))}
          </ul>

          <div className="border-t-[3px] border-dashed border-p5-black/25" />
          <Textarea label="Catatan (opsional)" placeholder="Contoh: tidak pedas, es dipisah" value={catatan} onChange={setCatatan} maxLength={255} />

          <div className="flex items-center justify-between">
            <span className="p5-label">Pembayaran</span>
            <Tag color="cyan"><RiStore2Line aria-hidden className="size-3.5" /> Bayar di tempat</Tag>
          </div>

          <div className="p5-halftone flex items-center justify-between border-[3px] border-p5-black bg-p5-yellow px-4 py-3 shadow-hard">
            <span className="font-display text-2xl uppercase">Total</span>
            <span className="font-display text-3xl">{rupiah(total)}</span>
          </div>
        </div>
      )}
    </Dialog>
  );
}
