import { useSyncExternalStore } from "react";
import type { ReactNode } from "react";
import { RiCheckboxCircleFill, RiCloseLine, RiErrorWarningFill, RiInformationFill } from "@remixicon/react";

type Status = "success" | "error" | "info";
interface ToastItem { id: number; title: ReactNode; description?: ReactNode; status: Status }

let items: ToastItem[] = [];
let nextId = 1;
const listeners = new Set<() => void>();
const emit = () => listeners.forEach((l) => l());

function dismiss(id: number) {
  items = items.filter((t) => t.id !== id);
  emit();
}

/** Tampilkan notifikasi dari mana saja: `toast("Tersimpan", { status: "success" })`. */
export function toast(title: ReactNode, opts: { description?: ReactNode; status?: Status; duration?: number } = {}) {
  const id = nextId++;
  items = [...items.slice(-3), { id, title, description: opts.description, status: opts.status ?? "info" }];
  emit();
  window.setTimeout(() => dismiss(id), opts.duration ?? 3500);
  return id;
}

const STYLE: Record<Status, { accent: string; Icon: typeof RiInformationFill; color: string }> = {
  success: { accent: "var(--p5-lime)", Icon: RiCheckboxCircleFill, color: "text-p5-lime" },
  error: { accent: "var(--p5-red)", Icon: RiErrorWarningFill, color: "text-p5-red" },
  info: { accent: "var(--p5-cyan)", Icon: RiInformationFill, color: "text-p5-cyan" },
};

export function Toaster() {
  const list = useSyncExternalStore(
    (l) => {
      listeners.add(l);
      return () => listeners.delete(l);
    },
    () => items,
  );

  return (
    <div className="pointer-events-none fixed bottom-5 right-5 z-[100] flex flex-col items-end gap-3" role="region" aria-label="Notifikasi" aria-live="polite">
      {list.map((t) => {
        const { accent, Icon, color } = STYLE[t.status];
        return (
          <div key={t.id} className="p5-toast" style={{ "--toast-accent": accent } as React.CSSProperties}>
            <Icon aria-hidden className={`mt-0.5 size-5 shrink-0 ${color}`} />
            <div className="flex min-w-0 flex-1 flex-col gap-0.5">
              <span className="font-display text-lg uppercase leading-tight tracking-wide">{t.title}</span>
              {t.description && <span className="text-sm text-p5-white/75">{t.description}</span>}
            </div>
            <button type="button" aria-label="Tutup notifikasi" onClick={() => dismiss(t.id)} className="shrink-0 cursor-pointer text-p5-white/60 hover:text-p5-yellow">
              <RiCloseLine aria-hidden className="size-5" />
            </button>
          </div>
        );
      })}
    </div>
  );
}
