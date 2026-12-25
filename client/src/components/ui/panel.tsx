import type { HTMLAttributes } from "react";
import { cx } from "@/utils/cx";

/** Kartu/panel dasar: putih, border hitam tebal, bayangan keras. */
export function Panel({ className, ...props }: HTMLAttributes<HTMLDivElement>) {
  return <div className={cx("border-[3px] border-p5-black bg-p5-white shadow-hard", className)} {...props} />;
}

/** Bentuk "loading" bertekstur. */
export function Skeleton({ className }: { className?: string }) {
  return <div aria-hidden className={cx("p5-skeleton", className)} />;
}
