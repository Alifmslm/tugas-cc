import { useState } from "react";
import { RiRestaurant2Line } from "@remixicon/react";
import { cx } from "@/utils/cx";

/** Gambar menu dengan fallback ikon bila URL kosong / gagal dimuat. */
export function MenuImage({ src, alt, className }: { src: string | null; alt: string; className?: string }) {
  const [failed, setFailed] = useState(false);
  if (!src || failed) {
    return (
      <div className={cx("flex items-center justify-center bg-background-tertiary-default", className)}>
        <RiRestaurant2Line aria-hidden className="size-10 text-foreground-icon-tertiary" />
      </div>
    );
  }
  return <img src={src} alt={alt} loading="lazy" onError={() => setFailed(true)} className={cx("object-cover", className)} />;
}
