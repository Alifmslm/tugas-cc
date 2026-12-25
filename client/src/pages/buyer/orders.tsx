import { useCallback, useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import { RiRefreshLine } from "@remixicon/react";
import { Button } from "@/components/ui/button";
import { ConfirmDialog } from "@/components/ui/dialog";
import { Panel } from "@/components/ui/panel";
import { toast } from "@/components/ui/toast";
import { OrderStatusChip } from "@/components/app/order-status-chip";
import { EmptyState, FullPageSpinner, PageTitle } from "@/components/app/layout";
import { api, rupiah, tanggal } from "@/lib/api";
import type { Order } from "@/lib/api";

export function BuyerOrdersPage() {
  const navigate = useNavigate();
  const [orders, setOrders] = useState<Order[] | null>(null);
  const [cancelId, setCancelId] = useState<number | null>(null);

  const load = useCallback(() => {
    api.get<Order[]>("/orders").then(setOrders).catch((e) => toast("Gagal memuat pesanan", { status: "error", description: e.message }));
  }, []);
  useEffect(load, [load]);

  const cancel = async () => {
    try {
      await api.post(`/orders/${cancelId}/cancel`);
      toast(`Pesanan #${cancelId} dibatalkan`, { status: "success" });
      load();
    } catch (e) {
      toast("Gagal membatalkan", { status: "error", description: (e as Error).message });
    }
  };

  return (
    <>
      <PageTitle
        title="Pesanan Saya"
        description="Riwayat transaksi dan status pesananmu."
        actions={<Button variant="white" icon={RiRefreshLine} onClick={load}>Refresh</Button>}
      />

      {orders === null && <FullPageSpinner />}
      {orders?.length === 0 && (
        <EmptyState action={<Button variant="red" onClick={() => navigate("/menu")}>Lihat menu</Button>}>Kamu belum punya pesanan</EmptyState>
      )}

      <div className="grid grid-cols-1 gap-8 lg:grid-cols-2">
        {orders?.map((o) => (
          <Panel key={o.id} className="relative flex flex-col">
            <div className="p5-on-dark flex flex-wrap items-center justify-between gap-2 bg-p5-black px-5 py-3 text-p5-white">
              <div className="flex items-center gap-3">
                <span className="font-display text-2xl">#{o.id}</span>
                <OrderStatusChip status={o.status} />
              </div>
              <span className="font-mono text-xs uppercase text-p5-white/70">{tanggal(o.created_at)}</span>
            </div>
            <ul className="flex flex-col gap-2 px-5 py-4">
              {o.items.map((i) => (
                <li key={i.id} className="flex justify-between gap-4">
                  <span><span className="font-display text-p5-red">{i.qty}×</span> {i.nama_menu}</span>
                  <span className="font-mono text-sm tabular-nums">{rupiah(i.subtotal)}</span>
                </li>
              ))}
            </ul>
            {o.catatan && <p className="mx-5 mb-4 border-l-4 border-p5-red bg-p5-paper px-3 py-2 text-sm">“{o.catatan}”</p>}
            <div className="mt-auto flex flex-wrap items-center justify-between gap-3 border-t-[3px] border-dashed border-p5-black/25 px-5 py-4">
              <span className="font-mono text-xs uppercase tracking-wider text-p5-black/60">{o.metode_bayar}</span>
              <div className="flex items-center gap-4">
                {o.status === "Pending" && (
                  <Button variant="white" size="sm" onClick={() => setCancelId(o.id)}>Batalkan</Button>
                )}
                <span className="font-display text-2xl">{rupiah(o.total_harga)}</span>
              </div>
            </div>
          </Panel>
        ))}
      </div>

      <ConfirmDialog
        open={cancelId !== null}
        onClose={() => setCancelId(null)}
        title={`Batalkan #${cancelId}?`}
        description="Pesanan yang dibatalkan tidak bisa diproses lagi."
        confirmLabel="Ya, batalkan"
        cancelLabel="Kembali"
        onConfirm={cancel}
      />
    </>
  );
}
