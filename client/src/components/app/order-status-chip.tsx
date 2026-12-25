import { Tag } from "@/components/ui/tag";
import type { TagColor } from "@/components/ui/tag";
import type { OrderStatus } from "@/lib/api";

const COLOR: Record<OrderStatus, TagColor> = {
  Pending: "yellow",
  Diproses: "cyan",
  Selesai: "lime",
  Dibatalkan: "red",
};

export function OrderStatusChip({ status }: { status: OrderStatus }) {
  return <Tag color={COLOR[status]}>{status}</Tag>;
}
