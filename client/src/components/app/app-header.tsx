import { Link, NavLink, useNavigate } from "react-router-dom";
import { RiLogoutBoxRLine, RiRestaurantLine, RiShoppingBag3Line } from "@remixicon/react";
import { Button } from "@/components/ui/button";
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

const navClass = ({ isActive }: { isActive: boolean }) =>
  cx(
    "inline-block shrink-0 -skew-x-12 border-2 px-3 py-1 font-display text-base uppercase tracking-wide outline-none transition-colors focus-visible:outline-dashed focus-visible:outline-2 focus-visible:outline-p5-yellow",
    isActive ? "border-p5-white bg-p5-red text-p5-white shadow-[3px_3px_0_var(--p5-white)]" : "border-transparent text-p5-white/75 hover:text-p5-yellow",
  );

export function AppHeader({ onCartClick }: { onCartClick?: () => void }) {
  const { user, logout } = useAuth();
  const { count } = useCart();
  const navigate = useNavigate();

  const handleLogout = async () => {
    await logout();
    navigate("/");
  };

  const links = user ? NAV[user.role] : [];

  return (
    <header className="p5-on-dark p5-halftone-light sticky top-0 z-40 border-b-4 border-p5-red bg-p5-black text-p5-white">
      <div className="mx-auto flex h-16 max-w-6xl items-center gap-4 px-4">
        <Link to="/" className="group flex shrink-0 items-center gap-2 outline-none focus-visible:outline-dashed focus-visible:outline-2 focus-visible:outline-p5-yellow">
          <span className="flex size-9 -skew-x-12 items-center justify-center border-2 border-p5-white bg-p5-red shadow-[3px_3px_0_var(--p5-white)] transition-transform group-hover:rotate-[-8deg]">
            <RiRestaurantLine aria-hidden className="size-5 skew-x-12" />
          </span>
          <span className="hidden font-display text-xl uppercase leading-none tracking-wide sm:inline">
            Warung <span className="text-p5-red">Awan</span>
          </span>
        </Link>

        {links.length > 0 && (
          <nav className="ms-2 hidden items-center gap-1 md:flex" aria-label="Navigasi utama">
            {links.map((n) => (
              <NavLink key={n.to} to={n.to} end={n.end} className={navClass}>
                <span className="inline-block skew-x-12">{n.label}</span>
              </NavLink>
            ))}
          </nav>
        )}

        <div className="ms-auto flex items-center gap-3">
          <InstanceBadge />
          {user?.role === "buyer" && onCartClick && (
            <Button variant="yellow" size="sm" icon={RiShoppingBag3Line} onClick={onCartClick} aria-label={`Keranjang, ${count} item`}>
              <span className="hidden sm:inline">Keranjang</span>
              {count > 0 && (
                <span className="flex size-5 items-center justify-center rounded-full border-2 border-p5-black bg-p5-red font-mono text-[10px] font-bold text-p5-white">{count}</span>
              )}
            </Button>
          )}
          {user ? (
            <>
              <div className="hidden items-center gap-2 lg:flex">
                <span className="flex size-9 items-center justify-center rounded-full border-2 border-p5-white bg-p5-red font-display text-lg">
                  {user.nama.slice(0, 1).toUpperCase()}
                </span>
                <div className="flex flex-col leading-tight">
                  <span className="text-sm font-semibold">{user.nama}</span>
                  <span className="font-mono text-[10px] uppercase tracking-widest text-p5-yellow">{user.role}</span>
                </div>
              </div>
              <Button variant="white" size="sm" iconOnly icon={RiLogoutBoxRLine} aria-label="Logout" title="Logout" onClick={handleLogout} />
            </>
          ) : (
            <>
              <Button variant="white" size="sm" onClick={() => navigate("/login")}>Masuk</Button>
              <Button variant="red" size="sm" onClick={() => navigate("/register")} className="hidden min-[400px]:inline-flex">Daftar</Button>
            </>
          )}
        </div>
      </div>

      {links.length > 0 && (
        <nav className="flex gap-2 overflow-x-auto px-4 pb-3 md:hidden" aria-label="Navigasi utama">
          {links.map((n) => (
            <NavLink key={n.to} to={n.to} end={n.end} className={navClass}>
              <span className="inline-block skew-x-12">{n.label}</span>
            </NavLink>
          ))}
        </nav>
      )}
    </header>
  );
}
