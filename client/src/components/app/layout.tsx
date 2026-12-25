import { Navigate, Outlet, useLocation } from "react-router-dom";
import { AppHeader } from "@/components/app/app-header";
import { CartDrawer } from "@/components/app/cart-drawer";
import { Spinner } from "@/components/base/spinner/spinner";
import { useAuth } from "@/context/auth";
import { useCart } from "@/context/cart";
import type { Role } from "@/lib/api";

export function AppLayout() {
  const { user } = useAuth();
  const { isOpen, setOpen } = useCart();
  const isBuyer = user?.role === "buyer";
  // Landing page tampil full-bleed (tanpa container) untuk hero bergaya Persona 5
  const fullBleed = useLocation().pathname === "/";

  return (
    <div className="min-h-screen bg-background-full text-text-primary">
      <AppHeader onCartClick={isBuyer ? () => setOpen(true) : undefined} />
      <main className={fullBleed ? undefined : "mx-auto max-w-6xl px-4 py-8"}>
        <Outlet />
      </main>
      {isBuyer && <CartDrawer isOpen={isOpen} onOpenChange={setOpen} />}
    </div>
  );
}

export function FullPageSpinner() {
  return (
    <div className="flex min-h-screen items-center justify-center bg-background-full">
      <Spinner size="lg" />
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

export function PageTitle({ title, description, actions }: { title: string; description?: string; actions?: React.ReactNode }) {
  return (
    <div className="mb-6 flex flex-wrap items-end justify-between gap-4">
      <div className="flex flex-col gap-1">
        <h1 className="text-title-2-semibold text-text-primary">{title}</h1>
        {description && <p className="text-body-regular text-text-secondary">{description}</p>}
      </div>
      {actions}
    </div>
  );
}
