import { useCallback, useEffect, useMemo, useState } from "react";
import { RiRefreshLine } from "@remixicon/react";
import { Button } from "@/components/ui/button";
import { Select } from "@/components/ui/field";
import { Panel } from "@/components/ui/panel";
import { toast } from "@/components/ui/toast";
import { OrderStatusChip } from "@/components/app/order-status-chip";
import { EmptyState, PageTitle } from "@/components/app/layout";
import { api, ORDER_STATUS, rupiah, tanggal } from "@/lib/api";
import type { Order, OrderStatus } from "@/lib/api";

export function AdminOrdersPage() {
  const [orders, setOrders] = useState<Order[]>([]);
  const [filter, setFilter] = useState<string>("Semua");

  const load = useCallback(() => {
    api.get<Order[]>("/orders").then(setOrders).catch((e) => toast("Gagal memuat pesanan", { status: "error", description: e.message }));
  }, []);
  useEffect(load, [load]);

  const updateStatus = async (id: number, status: OrderStatus) => {
    try {
      await api.patch(`/orders/${id}/status`, { status });
      setOrders((os) => os.map((o) => (o.id === id ? { ...o, status } : o)));
      toast(`#${id} → ${status}`, { status: "success", duration: 2500 });
    } catch (e) {
      toast("Gagal mengubah status", { status: "error", description: (e as Error).message });
    }
  };

  const shown = useMemo(() => (filter === "Semua" ? orders : orders.filter((o) => o.status === filter)), [orders, filter]);

  return (
    <>
      <PageTitle
        title="Pesanan Masuk"
        description="Pantau transaksi buyer dan perbarui status pesanan."
        actions={<Button variant="white" icon={RiRefreshLine} onClick={load}>Refresh</Button>}
      />

      <div className="p5-tabs mb-10" role="group" aria-label="Filter status">
        {["Semua", ...ORDER_STATUS].map((s) => (
          <button key={s} type="button" className="p5-tab" aria-pressed={filter === s} onClick={() => setFilter(s)}>
            <span>{s} ({s === "Semua" ? orders.length : orders.filter((o) => o.status === s).length})</span>
          </button>
        ))}
      </div>

      {shown.length === 0 && <EmptyState>Tidak ada pesanan</EmptyState>}

      <div className="grid grid-cols-1 gap-8 lg:grid-cols-2">
        {shown.map((o) => (
          <Panel key={o.id} className="flex flex-col">
            <div className="flex flex-wrap items-center justify-between gap-3 border-b-[3px] border-p5-black bg-p5-black px-5 py-3 text-p5-white">
              <div className="flex flex-col">
                <div className="flex items-center gap-3">
                  <span className="font-display text-2xl">#{o.id}</span>
                  <OrderStatusChip status={o.status} />
                </div>
                <span className="font-mono text-xs uppercase text-p5-white/70">{o.nama_buyer} · {tanggal(o.created_at)}</span>
              </div>
              <Select
                aria-label={`Status pesanan #${o.id}`}
                size="sm"
                value={o.status}
                onChange={(v: OrderStatus) => v !== o.status && updateStatus(o.id, v)}
                options={ORDER_STATUS}
              />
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
            <div className="mt-auto flex items-center justify-between border-t-[3px] border-dashed border-p5-black/25 px-5 py-4">
              <span className="font-mono text-xs uppercase tracking-wider text-p5-black/60">{o.metode_bayar}</span>
              <span className="font-display text-2xl">{rupiah(o.total_harga)}</span>
            </div>
          </Panel>
        ))}
      </div>
    </>
  );
}
