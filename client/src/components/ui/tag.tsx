import type { ReactNode } from "react";
import { cx } from "@/utils/cx";

export type TagColor = "red" | "black" | "white" | "yellow" | "cyan" | "lime" | "pink";

const COLORS: Record<TagColor, string> = {
  red: "bg-p5-red text-p5-white",
  black: "bg-p5-black text-p5-white",
  white: "bg-p5-white text-p5-black",
  yellow: "bg-p5-yellow text-p5-black",
  cyan: "bg-p5-cyan text-p5-black",
  lime: "bg-p5-lime text-p5-black",
  pink: "bg-p5-pink text-p5-black",
};

/** Label kecil miring (status, kategori, counter). */
export function Tag({ color = "black", className, children }: { color?: TagColor; className?: string; children: ReactNode }) {
  return (
    <span className={cx("inline-flex -skew-x-12 items-center border-2 border-p5-black px-2 py-0.5 shadow-hard-sm", COLORS[color], className)}>
      <span className="inline-flex skew-x-12 items-center gap-1 font-mono text-[11px] font-bold uppercase tracking-wider">{children}</span>
    </span>
  );
}
