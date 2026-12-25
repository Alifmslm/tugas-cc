import { useCallback, useEffect, useMemo, useState } from "react";
import { RiRefreshLine } from "@remixicon/react";
import { Button } from "@/components/base/buttons/button";
import { Select, SelectItem } from "@/components/base/select/select";
import { SegmentedControl, SegmentedControlItem } from "@/components/base/segmented-control/segmented-control";
import { toast } from "@/components/base/toast/toast";
import { OrderStatusChip } from "@/components/app/order-status-chip";
import { PageTitle } from "@/components/app/layout";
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
      toast(`Pesanan #${id} → ${status}`, { status: "success", duration: 2500 });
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
        actions={<Button variant="secondary" leadingIcon={RiRefreshLine} onClick={load}>Refresh</Button>}
      />

      <SegmentedControl
        aria-label="Filter status"
        selectedKeys={[filter]}
        onSelectionChange={(keys) => setFilter(String([...keys][0] ?? "Semua"))}
        className="mb-6 overflow-x-auto"
      >
        {["Semua", ...ORDER_STATUS].map((s) => (
          <SegmentedControlItem key={s} id={s}>
            {s} ({s === "Semua" ? orders.length : orders.filter((o) => o.status === s).length})
          </SegmentedControlItem>
        ))}
      </SegmentedControl>

      {shown.length === 0 && (
        <p className="rounded-3xl border border-border-button-default bg-background-primary-default py-16 text-center text-body-regular text-text-tertiary">
          Tidak ada pesanan.
        </p>
      )}

      <div className="grid grid-cols-1 gap-4 lg:grid-cols-2">
        {shown.map((o) => (
          <article key={o.id} className="flex flex-col rounded-3xl border border-border-button-default bg-background-primary-default p-5 shadow-xs">
            <div className="flex items-start justify-between gap-3">
              <div className="flex flex-col">
                <div className="flex items-center gap-2">
                  <span className="text-headline-semibold text-text-primary">#{o.id}</span>
                  <OrderStatusChip status={o.status} />
                </div>
                <span className="text-body-2-regular text-text-secondary">{o.nama_buyer} · {tanggal(o.created_at)}</span>
              </div>
              <Select
                aria-label={`Status pesanan #${o.id}`}
                size="sm"
                selectedKey={o.status}
                onSelectionChange={(k) => k && k !== o.status && updateStatus(o.id, k as OrderStatus)}
              >
                {ORDER_STATUS.map((s) => <SelectItem key={s} id={s}>{s}</SelectItem>)}
              </Select>
            </div>
            <ul className="mt-4 flex flex-col gap-1.5 border-y border-separator-border py-3">
              {o.items.map((i) => (
                <li key={i.id} className="flex justify-between text-body-2-regular">
                  <span className="text-text-secondary">{i.qty}× {i.nama_menu}</span>
                  <span className="text-text-primary tabular-nums">{rupiah(i.subtotal)}</span>
                </li>
              ))}
            </ul>
            {o.catatan && <p className="mt-3 text-body-2-regular text-text-secondary">Catatan: {o.catatan}</p>}
            <div className="mt-auto flex items-center justify-between pt-3">
              <span className="text-body-2-regular text-text-tertiary">{o.metode_bayar}</span>
              <span className="text-headline-semibold text-text-primary">{rupiah(o.total_harga)}</span>
            </div>
          </article>
        ))}
      </div>
    </>
  );
}
