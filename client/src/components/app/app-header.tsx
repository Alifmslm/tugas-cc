import { Link, NavLink, useNavigate } from "react-router-dom";
import { RiLogoutBoxRLine, RiRestaurantLine, RiShoppingBag3Line } from "@remixicon/react";
import { Button } from "@/components/base/buttons/button";
import { Avatar } from "@/components/base/avatar/avatar";
import { Counter } from "@/components/base/badges/counter";
import { ThemeToggle } from "@/components/application/theme/theme-toggle";
import { InstanceBadge } from "@/components/app/instance-badge";
import { useAuth } from "@/context/auth";
import { useCart } from "@/context/cart";
import { cx } from "@/utils/cx";

const NAV = {
  admin: [
    { to: "/admin", label: "Dashboard", end: true },
    { to: "/admin/menu", label: "Kelola Menu" },
    { to: "/admin/pesanan", label: "Pesanan Masuk" },
  ],
  buyer: [
    { to: "/menu", label: "Menu", end: true },
    { to: "/pesanan", label: "Pesanan Saya" },
  ],
};

export function AppHeader({ onCartClick }: { onCartClick?: () => void }) {
  const { user, logout } = useAuth();
  const { count } = useCart();
  const navigate = useNavigate();

  const handleLogout = async () => {
    await logout();
    navigate("/");
  };

  return (
    <header className="sticky top-0 z-40 border-b border-separator-border bg-background-full/85 backdrop-blur">
      <div className="mx-auto flex h-16 max-w-6xl items-center gap-3 px-4">
        <Link to="/" className="flex items-center gap-2 text-text-primary">
          <span className="flex size-8 items-center justify-center rounded-xl bg-accent-500 text-white">
            <RiRestaurantLine aria-hidden className="size-5" />
          </span>
          <span className="hidden text-headline-semibold sm:inline">Warung Awan</span>
        </Link>

        {user && (
          <nav className="hidden items-center gap-1 md:flex">
            {NAV[user.role].map((n) => (
              <NavLink
                key={n.to}
                to={n.to}
                end={n.end}
                className={({ isActive }) =>
                  cx(
                    "rounded-lg px-3 py-1.5 text-body-medium outline-none transition-colors focus-visible:ring-2 focus-visible:ring-border-focus-ring",
                    isActive ? "bg-background-secondary-default text-text-primary" : "text-text-secondary hover:text-text-primary",
                  )
                }
              >
                {n.label}
              </NavLink>
            ))}
          </nav>
        )}

        <div className="ms-auto flex items-center gap-2">
          <InstanceBadge />
          <span className="hidden sm:block"><ThemeToggle appearance="segmented" size="small" /></span>
          {user?.role === "buyer" && onCartClick && (
            <Button variant="secondary" size="small" leadingIcon={RiShoppingBag3Line} onClick={onCartClick}>
              Keranjang {count > 0 && <Counter>{count}</Counter>}
            </Button>
          )}
          {user ? (
            <>
              <div className="hidden items-center gap-2 sm:flex">
                <Avatar size="md" initials={user.nama.slice(0, 1).toUpperCase()} color={user.role === "admin" ? "blue" : "lime"} />
                <div className="flex flex-col">
                  <span className="text-body-2-medium text-text-primary">{user.nama}</span>
                  <span className="text-caption-1-regular text-text-tertiary capitalize">{user.role}</span>
                </div>
              </div>
              <Button variant="ghost" size="small" iconOnly leadingIcon={RiLogoutBoxRLine} aria-label="Logout" onClick={handleLogout} />
            </>
          ) : (
            <>
              <Button variant="ghost" size="small" onClick={() => navigate("/login")}>Masuk</Button>
              <Button size="small" onClick={() => navigate("/register")}>Daftar</Button>
            </>
          )}
        </div>
      </div>

      {user && (
        <nav className="flex gap-1 overflow-x-auto px-4 pb-2 md:hidden">
          {NAV[user.role].map((n) => (
            <NavLink
              key={n.to}
              to={n.to}
              end={n.end}
              className={({ isActive }) =>
                cx("shrink-0 rounded-lg px-3 py-1.5 text-body-medium", isActive ? "bg-background-secondary-default text-text-primary" : "text-text-secondary")
              }
            >
              {n.label}
            </NavLink>
          ))}
        </nav>
      )}
    </header>
  );
}
