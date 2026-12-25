import { cx } from "@/utils/cx";

/** Spinner: bintang Persona 5 yang berputar. */
export function Spinner({ className, label = "Memuat" }: { className?: string; label?: string }) {
  return (
    <span role="status" aria-label={label} className={cx("inline-block size-12 animate-spin [animation-duration:1.2s]", className)}>
      <svg viewBox="0 0 40 40" className="size-full" aria-hidden>
        <path d="M20 1 L25 15 L39 20 L25 25 L20 39 L15 25 L1 20 L15 15 Z" fill="var(--p5-red)" stroke="var(--p5-black)" strokeWidth="2.5" strokeLinejoin="round" />
      </svg>
    </span>
  );
}
