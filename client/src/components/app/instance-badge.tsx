import { useEffect, useState } from "react";
import { RiServerLine } from "@remixicon/react";
import { api } from "@/lib/api";
import type { InstanceInfo } from "@/lib/api";

/** Menampilkan instance server yang melayani request — bukti Load Balancer bekerja.
 *  Klik untuk request ulang: di belakang Load Balancer angkanya akan berganti 1 ↔ 2. */
export function InstanceBadge() {
  const [info, setInfo] = useState<InstanceInfo | null>(null);
  const [bump, setBump] = useState(0);

  const load = () =>
    api.get<InstanceInfo>("/info").then((i) => {
      setInfo(i);
      setBump((b) => b + 1);
    }).catch(() => setInfo(null));
  useEffect(() => { load(); }, []);

  return (
    <button
      type="button"
      onClick={load}
      title={info ? `Hostname: ${info.hostname} (klik untuk cek ulang)` : "Server tidak terjangkau"}
      aria-label={`Instance ${info?.instance ?? "tidak diketahui"}, klik untuk cek ulang`}
      className="flex -skew-x-12 cursor-pointer items-center border-2 border-p5-black bg-p5-cyan px-2.5 py-1 text-p5-black shadow-[3px_3px_0_var(--p5-white)] outline-none transition-transform hover:-translate-y-0.5 focus-visible:outline-dashed focus-visible:outline-2 focus-visible:outline-p5-yellow active:translate-y-0.5"
    >
      <span className="flex skew-x-12 items-center gap-1.5 font-mono text-xs font-bold uppercase">
        <RiServerLine aria-hidden className="size-4" />
        <span className="hidden sm:inline">Instance</span>
        <span key={bump} className="inline-block animate-[p5-pop_0.35s_ease-out] font-display text-base leading-none">#{info?.instance ?? "?"}</span>
      </span>
    </button>
  );
}
