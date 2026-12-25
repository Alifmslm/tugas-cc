import { twMerge } from "tailwind-merge";

/** Gabungkan className (tailwind-merge: class terakhir menang saat bentrok). */
export function cx(...classes: Array<string | false | null | undefined>) {
  return twMerge(classes.filter(Boolean).join(" "));
}
