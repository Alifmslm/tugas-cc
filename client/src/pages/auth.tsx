import { useState } from "react";
import type { FormEvent, ReactNode } from "react";
import { Link, Navigate, useLocation, useNavigate } from "react-router-dom";
import { RiArrowRightLine, RiLockLine, RiUserLine } from "@remixicon/react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/field";
import { RansomText, Sparkle, Starburst, Triangle, Zigzag } from "@/components/ui/decor";
import { useAuth } from "@/context/auth";
import type { User } from "@/lib/api";

function homeFor(user: User) {
  return user.role === "admin" ? "/admin" : "/menu";
}

/** Latar merah + kartu ala "calling card" untuk halaman login & register. */
function AuthScene({ title, kicker, children, footer, sticker }: { title: string; kicker: string; children: ReactNode; footer: ReactNode; sticker: ReactNode }) {
  return (
    <section className="relative isolate flex min-h-[calc(100dvh-4rem)] items-center justify-center overflow-hidden bg-p5-red px-4 py-14">
      <div aria-hidden className="p5-halftone p5-halftone-fade absolute inset-0 -z-10" />
      <div aria-hidden className="p5-halftone-light absolute inset-0 -z-10 bg-p5-black" style={{ clipPath: "polygon(68% 0, 100% 0, 100% 100%, 48% 100%)" }} />
      <div aria-hidden className="p5-rays absolute -right-40 -top-40 -z-10 size-[36rem] opacity-60" />
      <Zigzag className="p5-wiggle absolute left-[6%] top-12 w-28" />
      <Triangle className="p5-wiggle absolute bottom-16 left-[10%] w-10" color="var(--p5-yellow)" />
      <Sparkle className="p5-blink absolute right-[8%] top-16 w-10" color="var(--p5-yellow)" />
      <Sparkle className="absolute bottom-20 right-[14%] w-7" />

      <div className="relative w-full max-w-md">
        <Starburst className="p5-wiggle absolute -right-6 -top-10 z-10 size-24" fill="var(--p5-yellow)">
          <span className="block rotate-[-8deg] font-display text-base uppercase leading-none text-p5-black">{sticker}</span>
        </Starburst>
        <div className="relative -rotate-1 border-4 border-p5-black bg-p5-white p-7 shadow-[14px_14px_0_var(--p5-black)]">
          <div aria-hidden className="p5-slash absolute inset-x-0 top-0 h-3 opacity-90" />
          <span className="font-mono text-xs uppercase tracking-[0.25em] text-p5-red">{kicker}</span>
          <h1 className="mb-6 mt-3">
            <RansomText text={title} className="text-5xl" salt={title.length} />
          </h1>
          {children}
          <p className="mt-6 border-t-[3px] border-dashed border-p5-black/25 pt-4 text-center text-sm">{footer}</p>
        </div>
      </div>
    </section>
  );
}

export function LoginPage() {
  const { user, login } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();
  const [username, setUsername] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);

  if (user) return <Navigate to={homeFor(user)} replace />;

  const submit = async (e: FormEvent) => {
    e.preventDefault();
    setBusy(true);
    setError("");
    try {
      const u = await login(username, password);
      const from = (location.state as { from?: string } | null)?.from;
      navigate(from && from.startsWith(u.role === "admin" ? "/admin" : "/") ? from : homeFor(u), { replace: true });
    } catch (err) {
      setError((err as Error).message);
    } finally {
      setBusy(false);
    }
  };

  return (
    <AuthScene
      title="MASUK"
      kicker="★ Calling card · Warung Awan ★"
      sticker={<>HALO<br />LAGI!</>}
      footer={<>Belum punya akun? <Link to="/register" className="font-semibold text-p5-red underline decoration-2 underline-offset-4">Daftar sebagai buyer</Link></>}
    >
      <form onSubmit={submit} className="flex flex-col gap-5">
        <Input label="Username" icon={RiUserLine} value={username} onChange={setUsername} required autoComplete="username" />
        <Input label="Password" type="password" icon={RiLockLine} value={password} onChange={setPassword} required autoComplete="current-password" />
        {error && <p role="alert" className="-skew-x-6 bg-p5-black px-3 py-2 font-mono text-xs font-bold uppercase text-p5-yellow">⚠ {error}</p>}
        <Button type="submit" variant="red" block disabled={busy} trailingIcon={RiArrowRightLine} className="mt-2">
          {busy ? "Memproses…" : "Masuk"}
        </Button>
        <p className="text-center font-mono text-[11px] uppercase tracking-wider text-p5-black/55">
          Demo: admin / admin123 · buyer / buyer123
        </p>
      </form>
    </AuthScene>
  );
}

export function RegisterPage() {
  const { user, register } = useAuth();
  const navigate = useNavigate();
  const [nama, setNama] = useState("");
  const [username, setUsername] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);

  if (user) return <Navigate to={homeFor(user)} replace />;

  const submit = async (e: FormEvent) => {
    e.preventDefault();
    setBusy(true);
    setError("");
    try {
      await register(nama, username, password);
      navigate("/menu", { replace: true });
    } catch (err) {
      setError((err as Error).message);
    } finally {
      setBusy(false);
    }
  };

  return (
    <AuthScene
      title="DAFTAR"
      kicker="★ Gabung jadi buyer ★"
      sticker={<>GRATIS<br />BRO!</>}
      footer={<>Sudah punya akun? <Link to="/login" className="font-semibold text-p5-red underline decoration-2 underline-offset-4">Masuk</Link></>}
    >
      <form onSubmit={submit} className="flex flex-col gap-5">
        <Input label="Nama lengkap" value={nama} onChange={setNama} required autoComplete="name" />
        <Input label="Username" icon={RiUserLine} value={username} onChange={setUsername} required autoComplete="username" />
        <Input label="Password" type="password" hint="Minimal 6 karakter" icon={RiLockLine} value={password} onChange={setPassword} required minLength={6} autoComplete="new-password" />
        {error && <p role="alert" className="-skew-x-6 bg-p5-black px-3 py-2 font-mono text-xs font-bold uppercase text-p5-yellow">⚠ {error}</p>}
        <Button type="submit" variant="red" block disabled={busy} trailingIcon={RiArrowRightLine} className="mt-2">
          {busy ? "Memproses…" : "Daftar"}
        </Button>
      </form>
    </AuthScene>
  );
}
