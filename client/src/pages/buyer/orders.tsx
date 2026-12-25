import { useCallback, useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import { RiRefreshLine } from "@remixicon/react";
import { Button } from "@/components/base/buttons/button";
import { AlertDialog } from "@/components/base/modal/modal";
import { toast } from "@/components/base/toast/toast";
import { OrderStatusChip } from "@/components/app/order-status-chip";
import { PageTitle } from "@/components/app/layout";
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
    await api.post(`/orders/${cancelId}/cancel`);
    toast(`Pesanan #${cancelId} dibatalkan`, { status: "success" });
    load();
  };

  return (
    <>
      <PageTitle
        title="Pesanan Saya"
        description="Riwayat transaksi dan status pesananmu."
        actions={<Button variant="secondary" leadingIcon={RiRefreshLine} onClick={load}>Refresh</Button>}
      />

      {orders?.length === 0 && (
        <div className="flex flex-col items-center gap-3 rounded-3xl border border-border-button-default bg-background-primary-default py-16 text-center">
          <p className="text-body-regular text-text-secondary">Kamu belum punya pesanan.</p>
          <Button onClick={() => navigate("/menu")}>Lihat Menu</Button>
        </div>
      )}

      <div className="flex flex-col gap-4">
        {orders?.map((o) => (
          <article key={o.id} className="rounded-3xl border border-border-button-default bg-background-primary-default p-5 shadow-xs">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div className="flex items-center gap-3">
                <span className="text-headline-semibold text-text-primary">Pesanan #{o.id}</span>
                <OrderStatusChip status={o.status} />
              </div>
              <span className="text-body-2-regular text-text-tertiary">{tanggal(o.created_at)}</span>
            </div>
            <ul className="mt-4 flex flex-col gap-2 border-y border-separator-border py-3">
              {o.items.map((i) => (
                <li key={i.id} className="flex justify-between text-body-regular">
                  <span className="text-text-secondary">{i.qty}× {i.nama_menu}</span>
                  <span className="text-text-primary tabular-nums">{rupiah(i.subtotal)}</span>
                </li>
              ))}
            </ul>
            {o.catatan && <p className="mt-3 text-body-2-regular text-text-secondary">Catatan: {o.catatan}</p>}
            <div className="mt-3 flex flex-wrap items-center justify-between gap-2">
              <span className="text-body-2-regular text-text-tertiary">{o.metode_bayar}</span>
              <div className="flex items-center gap-3">
                {o.status === "Pending" && (
                  <Button variant="ghost" size="small" onClick={() => setCancelId(o.id)}>Batalkan</Button>
                )}
                <span className="text-headline-semibold text-text-primary">{rupiah(o.total_harga)}</span>
              </div>
            </div>
          </article>
        ))}
      </div>

      <AlertDialog
        isOpen={cancelId !== null}
        onOpenChange={(open) => !open && setCancelId(null)}
        title={`Batalkan pesanan #${cancelId}?`}
        description="Pesanan yang dibatalkan tidak bisa diproses lagi."
        confirmLabel="Ya, batalkan"
        cancelLabel="Kembali"
        onConfirm={cancel}
      />
    </>
  );
}
