import { useEffect, useRef, useState } from "react";
import type { ReactNode } from "react";
import type { RemixiconComponentType } from "@remixicon/react";
import { RiAlarmWarningLine, RiCloseLine } from "@remixicon/react";
import { Button } from "@/components/ui/button";
import { cx } from "@/utils/cx";

type Icon = RemixiconComponentType;

/**
 * Modal / drawer di atas native <dialog>: browser yang mengurus focus trap,
 * tombol Escape, dan layer di atas halaman. Klik backdrop juga menutup.
 */
export function Dialog({
  open,
  onClose,
  title,
  description,
  icon: IconCmp,
  variant = "modal",
  dismissable = true,
  footer,
  className,
  children,
}: {
  open: boolean;
  onClose: () => void;
  title: ReactNode;
  description?: ReactNode;
  icon?: Icon;
  variant?: "modal" | "drawer";
  dismissable?: boolean;
  footer?: ReactNode;
  className?: string;
  children?: ReactNode;
}) {
  const ref = useRef<HTMLDialogElement>(null);

  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    if (open && !el.open) el.showModal();
    if (!open && el.open) el.close();
  }, [open]);

  return (
    <dialog
      ref={ref}
      className={cx("p5-dialog", variant === "drawer" && "p5-drawer", className)}
      aria-labelledby="dialog-title"
      onCancel={(e) => {
        e.preventDefault();
        if (dismissable) onClose();
      }}
      onClick={(e) => {
        if (dismissable && e.target === e.currentTarget) onClose();
      }}
    >
      {open && (
        <>
          <header className="p5-on-dark p5-halftone-light relative flex shrink-0 items-start gap-3 bg-p5-black px-5 py-4 text-p5-white">
            <div aria-hidden className="p5-slash absolute inset-y-0 right-14 w-16 opacity-80" />
            {IconCmp && (
              <span className="relative flex size-10 shrink-0 -skew-x-12 items-center justify-center border-2 border-p5-white bg-p5-red">
                <IconCmp aria-hidden className="size-5 skew-x-12" />
              </span>
            )}
            <div className="relative flex min-w-0 flex-1 flex-col gap-0.5">
              <h2 id="dialog-title" className="font-display text-2xl uppercase leading-tight tracking-wide">{title}</h2>
              {description && <p className="font-mono text-xs uppercase tracking-wider text-p5-white/70">{description}</p>}
            </div>
            {dismissable && (
              <Button variant="yellow" size="sm" iconOnly icon={RiCloseLine} aria-label="Tutup" onClick={onClose} className="relative shrink-0" />
            )}
          </header>
          <div className="min-h-0 flex-1 overflow-y-auto px-5 py-5">{children}</div>
          {footer && <footer className="flex shrink-0 flex-wrap justify-end gap-4 border-t-[3px] border-dashed border-p5-black/25 px-5 py-4">{footer}</footer>}
        </>
      )}
    </dialog>
  );
}

/** Dialog konfirmasi untuk aksi destruktif (hapus, batalkan). */
export function ConfirmDialog({
  open,
  onClose,
  title,
  description,
  confirmLabel = "Ya",
  cancelLabel = "Batal",
  onConfirm,
}: {
  open: boolean;
  onClose: () => void;
  title: ReactNode;
  description?: ReactNode;
  confirmLabel?: string;
  cancelLabel?: string;
  onConfirm: () => void | Promise<unknown>;
}) {
  const [pending, setPending] = useState(false);

  const confirm = async () => {
    setPending(true);
    try {
      await onConfirm();
      onClose();
    } finally {
      setPending(false);
    }
  };

  return (
    <Dialog
      open={open}
      onClose={onClose}
      dismissable={!pending}
      title={title}
      icon={RiAlarmWarningLine}
      className="w-[min(100%-2rem,26rem)]"
      footer={
        <>
          <Button variant="white" size="sm" onClick={onClose} disabled={pending} autoFocus>{cancelLabel}</Button>
          <Button variant="red" size="sm" onClick={confirm} disabled={pending}>{pending ? "Memproses…" : confirmLabel}</Button>
        </>
      }
    >
      {description && <p className="leading-relaxed">{description}</p>}
    </Dialog>
  );
}
