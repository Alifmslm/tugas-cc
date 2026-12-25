import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import { RiArrowRightLine, RiFileList3Line, RiMoneyDollarCircleLine, RiRestaurant2Line, RiUserLine } from "@remixicon/react";
import { StatCards } from "@/components/application/dashboard/stat-cards";
import { Button } from "@/components/base/buttons/button";
import { OrderStatusChip } from "@/components/app/order-status-chip";
import { PageTitle } from "@/components/app/layout";
import { useAuth } from "@/context/auth";
import { api, rupiah, tanggal } from "@/lib/api";
import type { Order, Stats } from "@/lib/api";

export function AdminDashboardPage() {
  const { user } = useAuth();
  const navigate = useNavigate();
  const [stats, setStats] = useState<Stats | null>(null);
  const [orders, setOrders] = useState<Order[]>([]);

  useEffect(() => {
    api.get<Stats>("/stats").then(setStats).catch(() => {});
    api.get<Order[]>("/orders").then((o) => setOrders(o.slice(0, 5))).catch(() => {});
  }, []);

  return (
    <>
      <PageTitle title={`Halo, ${user?.nama}`} description="Ringkasan aktivitas restoran hari ini." />

      {stats && (
        <StatCards
          stats={[
            { icon: RiRestaurant2Line, label: "Total Menu", value: String(stats.total_menu), delta: "item", deltaColor: "neutral" },
            { icon: RiFileList3Line, label: "Total Pesanan", value: String(stats.total_pesanan), delta: `${stats.pesanan_pending} pending`, deltaColor: stats.pesanan_pending ? "rose" : "lime" },
            { icon: RiMoneyDollarCircleLine, label: "Pendapatan (Selesai)", value: rupiah(stats.pendapatan), delta: "selesai", deltaColor: "lime" },
            { icon: RiUserLine, label: "Buyer Terdaftar", value: String(stats.total_buyer), delta: "akun", deltaColor: "neutral" },
          ]}
        />
      )}

      <section className="mt-8 rounded-3xl border border-border-button-default bg-background-primary-default p-5 shadow-xs">
        <div className="mb-4 flex items-center justify-between">
          <h2 className="text-headline-semibold text-text-primary">Pesanan terbaru</h2>
          <Button variant="ghost" size="small" trailingIcon={RiArrowRightLine} onClick={() => navigate("/admin/pesanan")}>Kelola</Button>
        </div>
        {orders.length === 0 ? (
          <p className="py-8 text-center text-body-regular text-text-tertiary">Belum ada pesanan.</p>
        ) : (
          <ul className="flex flex-col divide-y divide-separator-border">
            {orders.map((o) => (
              <li key={o.id} className="flex flex-wrap items-center justify-between gap-2 py-3">
                <div className="flex flex-col">
                  <span className="text-body-medium text-text-primary">#{o.id} · {o.nama_buyer}</span>
                  <span className="text-body-2-regular text-text-tertiary">{tanggal(o.created_at)} · {o.items.length} item</span>
                </div>
                <div className="flex items-center gap-3">
                  <OrderStatusChip status={o.status} />
                  <span className="w-28 text-end text-body-medium text-text-primary tabular-nums">{rupiah(o.total_harga)}</span>
                </div>
              </li>
            ))}
          </ul>
        )}
      </section>
    </>
  );
}
