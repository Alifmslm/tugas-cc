import { Navigate, Outlet, useLocation } from "react-router-dom";
import type { ReactNode } from "react";
import { AppHeader } from "@/components/app/app-header";
import { CartDrawer } from "@/components/app/cart-drawer";
import { Spinner } from "@/components/ui/spinner";
import { useAuth } from "@/context/auth";
import { useCart } from "@/context/cart";
import type { Role } from "@/lib/api";

/** Halaman yang tampil full-bleed (punya latar/komposisi sendiri). */
const FULL_BLEED = ["/", "/login", "/register"];

export function AppLayout() {
  const { user } = useAuth();
  const { isOpen, setOpen } = useCart();
  const isBuyer = user?.role === "buyer";
  const fullBleed = FULL_BLEED.includes(useLocation().pathname);

  return (
    <div className="p5-page-bg min-h-screen text-p5-black">
      <AppHeader onCartClick={isBuyer ? () => setOpen(true) : undefined} />
      <main className={fullBleed ? undefined : "mx-auto max-w-6xl px-4 pb-16 pt-10"}>
        <Outlet />
      </main>
      {isBuyer && <CartDrawer open={isOpen} onClose={() => setOpen(false)} />}
    </div>
  );
}

export function FullPageSpinner() {
  return (
    <div className="flex min-h-[60vh] items-center justify-center">
      <Spinner />
    </div>
  );
}

/** Proteksi route berdasarkan role. */
export function RequireRole({ role }: { role: Role }) {
  const { user, loading } = useAuth();
  const location = useLocation();
  if (loading) return <FullPageSpinner />;
  if (!user) return <Navigate to="/login" replace state={{ from: location.pathname }} />;
  if (user.role !== role) return <Navigate to={user.role === "admin" ? "/admin" : "/menu"} replace />;
  return <Outlet />;
}

export function PageTitle({ title, description, actions }: { title: string; description?: string; actions?: ReactNode }) {
  return (
    <div className="mb-10 flex flex-wrap items-end justify-between gap-6">
      <div className="flex flex-col gap-4">
        <h1 className="p5-title">{title}</h1>
        {description && <p className="font-mono text-sm uppercase tracking-wider text-p5-black/70">{description}</p>}
      </div>
      {actions && <div className="flex flex-wrap gap-4">{actions}</div>}
    </div>
  );
}

/** Kotak kosong ("belum ada data"). */
export function EmptyState({ children, action }: { children: ReactNode; action?: ReactNode }) {
  return (
    <div className="p5-halftone flex flex-col items-center gap-5 border-[3px] border-dashed border-p5-black/40 bg-p5-white/60 px-6 py-16 text-center">
      <p className="font-display text-2xl uppercase tracking-wide text-p5-black/70">{children}</p>
      {action}
    </div>
  );
}
