import { useState } from "react";
import { RiRestaurant2Line } from "@remixicon/react";
import { cx } from "@/utils/cx";

/** Gambar menu dengan fallback (tekstur halftone + ikon) bila URL kosong / gagal dimuat. */
export function MenuImage({ src, alt, className }: { src: string | null; alt: string; className?: string }) {
  const [failed, setFailed] = useState(false);
  if (!src || failed) {
    return (
      <div className={cx("p5-halftone flex items-center justify-center bg-p5-yellow", className)} role="img" aria-label={alt}>
        <RiRestaurant2Line aria-hidden className="size-1/3 max-h-12 max-w-12 text-p5-black" />
      </div>
    );
  }
  return <img src={src} alt={alt} loading="lazy" onError={() => setFailed(true)} className={cx("object-cover", className)} />;
}
