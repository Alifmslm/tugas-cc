import { createContext, useContext, useEffect, useMemo, useState } from "react";
import type { ReactNode } from "react";
import type { MenuItem } from "@/lib/api";

export interface CartLine { menu: MenuItem; qty: number }

interface CartValue {
  lines: CartLine[];
  count: number;
  total: number;
  add: (menu: MenuItem) => void;
  setQty: (id: number, qty: number) => void;
  remove: (id: number) => void;
  clear: () => void;
  isOpen: boolean;
  setOpen: (open: boolean) => void;
}

const CartContext = createContext<CartValue | null>(null);
const KEY = "restoran:cart";

// Keranjang disimpan di localStorage browser (tidak bergantung instance server)
export function CartProvider({ children }: { children: ReactNode }) {
  const [lines, setLines] = useState<CartLine[]>(() => {
    try { return JSON.parse(localStorage.getItem(KEY) || "[]"); } catch { return []; }
  });

  const [isOpen, setOpen] = useState(false);

  useEffect(() => { localStorage.setItem(KEY, JSON.stringify(lines)); }, [lines]);

  const value = useMemo<CartValue>(() => ({
    lines,
    count: lines.reduce((s, l) => s + l.qty, 0),
    total: lines.reduce((s, l) => s + l.qty * l.menu.harga, 0),
    add: (menu) => setLines((ls) => {
      const found = ls.find((l) => l.menu.id === menu.id);
      return found ? ls.map((l) => (l.menu.id === menu.id ? { ...l, qty: Math.min(99, l.qty + 1) } : l)) : [...ls, { menu, qty: 1 }];
    }),
    setQty: (id, qty) => setLines((ls) => ls.map((l) => (l.menu.id === id ? { ...l, qty } : l))),
    remove: (id) => setLines((ls) => ls.filter((l) => l.menu.id !== id)),
    clear: () => setLines([]),
    isOpen,
    setOpen,
  }), [lines, isOpen]);

  return <CartContext.Provider value={value}>{children}</CartContext.Provider>;
}

export function useCart() {
  const ctx = useContext(CartContext);
  if (!ctx) throw new Error("useCart must be used inside CartProvider");
  return ctx;
}
