import { useEffect, useState } from "react";
import { RiServerLine } from "@remixicon/react";
import { Button } from "@/components/base/buttons/button";
import { api } from "@/lib/api";
import type { InstanceInfo } from "@/lib/api";

/** Menampilkan instance server yang melayani request — bukti Load Balancer bekerja.
 *  Klik untuk request ulang: di belakang Load Balancer angkanya akan berganti 1 ↔ 2. */
export function InstanceBadge() {
  const [info, setInfo] = useState<InstanceInfo | null>(null);

  const load = () => api.get<InstanceInfo>("/info").then(setInfo).catch(() => setInfo(null));
  useEffect(() => { load(); }, []);

  return (
    <Button
      variant="secondary"
      size="small"
      leadingIcon={RiServerLine}
      onClick={load}
      title={info ? `Hostname: ${info.hostname} (klik untuk cek ulang)` : "Server tidak terjangkau"}
    >
      Instance {info?.instance ?? "?"}
    </Button>
  );
}
