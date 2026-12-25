import { useEffect, useState } from "react";
import type { ComponentType } from "react";
import { useNavigate } from "react-router-dom";
import { RiArrowRightLine, RiFileList3Line, RiMoneyDollarCircleLine, RiRestaurant2Line, RiUserLine } from "@remixicon/react";
import { Button } from "@/components/ui/button";
import { Panel } from "@/components/ui/panel";
import { OrderStatusChip } from "@/components/app/order-status-chip";
import { EmptyState, PageTitle } from "@/components/app/layout";
import { useAuth } from "@/context/auth";
import { api, rupiah, tanggal } from "@/lib/api";
import type { Order, Stats } from "@/lib/api";
import { cx } from "@/utils/cx";

type Tone = "red" | "black" | "yellow" | "cyan";
const TONE: Record<Tone, string> = {
  red: "bg-p5-red text-p5-white",
  black: "bg-p5-black text-p5-white p5-halftone-light",
  yellow: "bg-p5-yellow text-p5-black p5-halftone",
  cyan: "bg-p5-cyan text-p5-black",
};

function StatCard({ icon: Icon, label, value, note, tone, tilt }: { icon: ComponentType<{ className?: string }>; label: string; value: string; note: string; tone: Tone; tilt: number }) {
  return (
    <div className={cx("relative overflow-hidden border-[3px] border-p5-black p-5 shadow-hard transition-transform hover:-translate-y-1", TONE[tone])} style={{ transform: `rotate(${tilt}deg)` }}>
      <Icon aria-hidden className="absolute -bottom-3 -right-3 size-24 opacity-20" />
      <span className="font-mono text-xs font-bold uppercase tracking-widest opacity-80">{label}</span>
      <p className="mt-2 font-display text-4xl leading-none">{value}</p>
      <p className="mt-3 inline-block -skew-x-12 border-2 border-p5-black bg-p5-white px-2 py-0.5 font-mono text-[11px] font-bold uppercase text-p5-black">
        <span className="inline-block skew-x-12">{note}</span>
      </p>
    </div>
  );
}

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
      <PageTitle title={`Halo, ${user?.nama}`} description="Ringkasan aktivitas restoran." />

      {stats && (
        <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-4">
          <StatCard icon={RiRestaurant2Line} label="Total menu" value={String(stats.total_menu)} note="item di database" tone="red" tilt={-1.5} />
          <StatCard icon={RiFileList3Line} label="Total pesanan" value={String(stats.total_pesanan)} note={`${stats.pesanan_pending} pending`} tone="black" tilt={1} />
          <StatCard icon={RiMoneyDollarCircleLine} label="Pendapatan" value={rupiah(stats.pendapatan)} note="pesanan selesai" tone="yellow" tilt={-1} />
          <StatCard icon={RiUserLine} label="Buyer" value={String(stats.total_buyer)} note="akun terdaftar" tone="cyan" tilt={1.5} />
        </div>
      )}

      <Panel className="mt-12">
        <div className="p5-on-dark flex items-center justify-between gap-4 bg-p5-black px-5 py-3 text-p5-white">
          <h2 className="font-display text-2xl uppercase tracking-wide">Pesanan terbaru</h2>
          <Button variant="yellow" size="sm" trailingIcon={RiArrowRightLine} onClick={() => navigate("/admin/pesanan")}>Kelola</Button>
        </div>
        {orders.length === 0 ? (
          <div className="p-5"><EmptyState>Belum ada pesanan</EmptyState></div>
        ) : (
          <ul className="divide-y-2 divide-p5-black/10">
            {orders.map((o) => (
              <li key={o.id} className="flex flex-wrap items-center justify-between gap-3 px-5 py-4 transition-colors hover:bg-p5-yellow/30">
                <div className="flex items-center gap-4">
                  <span className="font-display text-2xl text-p5-red">#{o.id}</span>
                  <div className="flex flex-col">
                    <span className="font-semibold">{o.nama_buyer}</span>
                    <span className="font-mono text-xs uppercase text-p5-black/60">{tanggal(o.created_at)} · {o.items.length} item</span>
                  </div>
                </div>
                <div className="flex items-center gap-4">
                  <OrderStatusChip status={o.status} />
                  <span className="w-28 text-end font-display text-xl">{rupiah(o.total_harga)}</span>
                </div>
              </li>
            ))}
          </ul>
        )}
      </Panel>
    </>
  );
}
