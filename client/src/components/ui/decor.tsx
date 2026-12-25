import { useEffect, useRef, useState } from "react";
import type { CSSProperties, ReactNode } from "react";
import { cx } from "@/utils/cx";

/* Persona 5 × 80's hiasan (ransom text, starburst, stiker, marquee, memphis shapes). Semua dekoratif:
 * bentuk & teks hiasan memakai aria-hidden, konten penting tetap teks biasa. */

/** Angka "acak" yang deterministik, jadi tampilan tidak berubah tiap render. */
const seeded = (i: number, salt = 1) => {
  const x = Math.sin(i * 12.9898 + salt * 78.233) * 43758.5453;
  return x - Math.floor(x);
};

const RANSOM_STYLES = [
  { background: "var(--p5-black)", color: "var(--p5-white)", fontFamily: "var(--p5-display)" },
  { background: "var(--p5-white)", color: "var(--p5-black)", fontFamily: "'Abril Fatface', serif" },
  { background: "var(--p5-red)", color: "var(--p5-white)", fontFamily: "'Archivo Black', sans-serif" },
  { background: "var(--p5-white)", color: "var(--p5-red)", fontFamily: "var(--p5-display)" },
  { background: "var(--p5-yellow)", color: "var(--p5-black)", fontFamily: "'Archivo Black', sans-serif" },
  { background: "var(--p5-black)", color: "var(--p5-yellow)", fontFamily: "'Abril Fatface', serif" },
];

/** Judul gaya "ransom note" ala calling card Persona 5: tiap huruf beda kotak, font, dan rotasi. */
export function RansomText({ text, className, delay = 0, salt = 1 }: { text: string; className?: string; delay?: number; salt?: number }) {
  // Kelompokkan per kata supaya baris hanya pindah di antara kata, bukan di tengah kata.
  let i = -1;
  return (
    <span className={cx("p5-ransom", className)} aria-label={text} role="text">
      {text.split(" ").map((word, w) => (
        <span key={w} className="p5-ransom-word" aria-hidden>
          {[...word].map((ch) => {
            i += 1;
            return (
              <span
                key={i}
                className="p5-ransom-letter"
                style={{
                  ...RANSOM_STYLES[Math.floor(seeded(i, salt) * RANSOM_STYLES.length)],
                  transform: `rotate(${(seeded(i, salt + 3) * 16 - 8).toFixed(1)}deg) translateY(${(seeded(i, salt + 5) * 0.16 - 0.08).toFixed(2)}em)`,
                  fontSize: `${(0.86 + seeded(i, salt + 7) * 0.28).toFixed(2)}em`,
                  animationDelay: `${delay + i * 45}ms`,
                }}
              >
                {ch}
              </span>
            );
          })}
        </span>
      ))}
    </span>
  );
}

/** Ledakan bintang (price tag komik). */
export function Starburst({
  children,
  className,
  fill = "var(--p5-yellow)",
  points = 14,
  style,
}: {
  children: ReactNode;
  className?: string;
  fill?: string;
  points?: number;
  style?: CSSProperties;
}) {
  const pts = Array.from({ length: points * 2 }, (_, i) => {
    const r = i % 2 ? 36 : 50;
    const a = (Math.PI * i) / points;
    return `${(50 + r * Math.sin(a)).toFixed(2)},${(50 - r * Math.cos(a)).toFixed(2)}`;
  }).join(" ");
  return (
    <div className={cx("pointer-events-none relative flex items-center justify-center text-center", className)} style={style}>
      <svg viewBox="-4 -4 108 108" className="absolute inset-0 size-full overflow-visible" aria-hidden>
        <polygon points={pts} fill="var(--p5-black)" transform="translate(4 4)" />
        <polygon points={pts} fill={fill} stroke="var(--p5-black)" strokeWidth="2.5" strokeLinejoin="round" />
      </svg>
      <span className="relative">{children}</span>
    </div>
  );
}

/** Bentuk bergerigi tidak beraturan (latar collage makanan). */
export function JaggedBlob({ className, fill, salt = 1, spikes = 22 }: { className?: string; fill: string; salt?: number; spikes?: number }) {
  const pts = Array.from({ length: spikes * 2 }, (_, i) => {
    const r = i % 2 ? 40 + seeded(i, salt) * 6 : 46 + seeded(i, salt + 1) * 4;
    const a = (Math.PI * i) / spikes;
    return `${(50 + r * Math.sin(a)).toFixed(2)},${(50 - r * Math.cos(a)).toFixed(2)}`;
  }).join(" ");
  return (
    <svg viewBox="0 0 100 100" className={className} aria-hidden preserveAspectRatio="none">
      <polygon points={pts} fill={fill} stroke="var(--p5-black)" strokeWidth="1.4" strokeLinejoin="round" />
    </svg>
  );
}

/** Stiker makanan tanpa background. Klik untuk memunculkan balon komik. */
export function FoodSticker({
  src,
  name,
  price,
  className,
  rotate = 0,
  delay = 0,
  bubbleSide = "top",
}: {
  src: string;
  name: string;
  price: string;
  className?: string;
  rotate?: number;
  delay?: number;
  bubbleSide?: "top" | "bottom";
}) {
  const [open, setOpen] = useState(false);
  const timer = useRef<number | undefined>(undefined);
  useEffect(() => () => window.clearTimeout(timer.current), []);

  const toggle = () => {
    window.clearTimeout(timer.current);
    setOpen(true);
    timer.current = window.setTimeout(() => setOpen(false), 1800);
  };

  return (
    <button
      type="button"
      onClick={toggle}
      className={cx("p5-sticker", className)}
      style={{ "--r": `${rotate}deg`, animationDelay: `${delay}ms` } as CSSProperties}
      aria-label={`${name}, ${price}`}
    >
      <img src={src} alt="" draggable={false} />
      {open && (
        <span className={cx("p5-bubble p5-display text-base sm:text-lg", bubbleSide === "top" ? "-top-6 left-1/4" : "-bottom-10 left-1/4")}>
          {name} — <span className="text-[color:var(--p5-red)]">{price}</span>!
        </span>
      )}
    </button>
  );
}

/** Pita teks berjalan. */
export function Marquee({ items, className, reverse = false, separator = "★" }: { items: string[]; className?: string; reverse?: boolean; separator?: string }) {
  const row = (
    <div className="flex shrink-0 items-center">
      {items.map((t, i) => (
        <span key={i} className="flex items-center">
          <span className="px-5">{t}</span>
          <span aria-hidden>{separator}</span>
        </span>
      ))}
    </div>
  );
  return (
    <div className={cx("p5-marquee p5-display", reverse && "p5-marquee-reverse", className)} aria-hidden>
      <div className="p5-marquee-track">
        {row}
        {row}
      </div>
    </div>
  );
}

/* ---------- 80's memphis shapes ---------- */

export function Zigzag({ className, color = "var(--p5-yellow)" }: { className?: string; color?: string }) {
  return (
    <svg viewBox="0 0 120 24" className={className} aria-hidden fill="none">
      <polyline points="2,20 17,4 32,20 47,4 62,20 77,4 92,20 107,4 118,16" stroke="var(--p5-black)" strokeWidth="9" strokeLinejoin="round" strokeLinecap="round" />
      <polyline points="2,20 17,4 32,20 47,4 62,20 77,4 92,20 107,4 118,16" stroke={color} strokeWidth="5" strokeLinejoin="round" strokeLinecap="round" />
    </svg>
  );
}

export function Squiggle({ className, color = "var(--p5-cyan)" }: { className?: string; color?: string }) {
  return (
    <svg viewBox="0 0 100 40" className={className} aria-hidden fill="none">
      <path d="M4 20 C 16 0, 28 0, 36 20 S 56 40, 66 20 S 86 0, 96 20" stroke="var(--p5-black)" strokeWidth="10" strokeLinecap="round" />
      <path d="M4 20 C 16 0, 28 0, 36 20 S 56 40, 66 20 S 86 0, 96 20" stroke={color} strokeWidth="5.5" strokeLinecap="round" />
    </svg>
  );
}

export function Triangle({ className, color = "var(--p5-white)" }: { className?: string; color?: string }) {
  return (
    <svg viewBox="0 0 40 36" className={className} aria-hidden>
      <polygon points="20,3 37,33 3,33" fill={color} stroke="var(--p5-black)" strokeWidth="3.5" strokeLinejoin="round" />
    </svg>
  );
}

export function Sparkle({ className, color = "var(--p5-white)" }: { className?: string; color?: string }) {
  return (
    <svg viewBox="0 0 40 40" className={className} aria-hidden>
      <path d="M20 1 C 22 14, 26 18, 39 20 C 26 22, 22 26, 20 39 C 18 26, 14 22, 1 20 C 14 18, 18 14, 20 1 Z" fill={color} stroke="var(--p5-black)" strokeWidth="2.5" strokeLinejoin="round" />
    </svg>
  );
}
