import type { ButtonHTMLAttributes, ReactNode } from "react";
import type { RemixiconComponentType } from "@remixicon/react";
import { cx } from "@/utils/cx";

export type ButtonVariant = "ink" | "red" | "white" | "yellow" | "ghost" | "black";
export type ButtonSize = "sm" | "md" | "lg";
type Icon = RemixiconComponentType;

export interface ButtonProps extends ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: ButtonVariant;
  size?: ButtonSize;
  /** Remix Icon component reference, mis. `icon={RiAddLine}`. */
  icon?: Icon;
  trailingIcon?: Icon;
  /** Tombol ikon saja — wajib beri `aria-label`. */
  iconOnly?: boolean;
  block?: boolean;
  children?: ReactNode;
}

const ICON_SIZE: Record<ButtonSize, string> = { sm: "size-4", md: "size-5", lg: "size-6" };

/** Tombol miring ala Persona 5. `ink` = hitam dengan bayangan merah (untuk latar terang). */
export function Button({
  variant = "ink",
  size = "md",
  icon: Icon,
  trailingIcon: Trailing,
  iconOnly,
  block,
  className,
  children,
  type = "button",
  ...props
}: ButtonProps) {
  return (
    <button
      type={type}
      className={cx(
        "p5-btn",
        `p5-btn-${variant}`,
        size !== "md" && `p5-btn-${size}`,
        iconOnly && "p5-btn-icon",
        block && "p5-btn-block",
        className,
      )}
      {...props}
    >
      <span className="flex items-center justify-center gap-2">
        {Icon && <Icon aria-hidden className={ICON_SIZE[size]} />}
        {!iconOnly && children}
        {!iconOnly && Trailing && <Trailing aria-hidden className={ICON_SIZE[size]} />}
      </span>
    </button>
  );
}
