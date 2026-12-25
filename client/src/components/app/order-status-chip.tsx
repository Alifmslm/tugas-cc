import { Chip } from "@/components/base/badges/chip";
import type { ChipColor } from "@/components/base/badges/chip";
import type { OrderStatus } from "@/lib/api";

const COLOR: Record<OrderStatus, ChipColor> = {
  Pending: "yellow",
  Diproses: "blue",
  Selesai: "lime",
  Dibatalkan: "rose",
};

export function OrderStatusChip({ status }: { status: OrderStatus }) {
  return <Chip variant="caption" color={COLOR[status]}>{status}</Chip>;
}
