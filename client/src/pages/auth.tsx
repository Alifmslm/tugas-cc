import { useState } from "react";
import type { FormEvent } from "react";
import { Link, Navigate, useLocation, useNavigate } from "react-router-dom";
import { RiLockLine, RiRestaurantLine, RiUserLine } from "@remixicon/react";
import { Button } from "@/components/base/buttons/button";
import { Input } from "@/components/base/input/input";
import { useAuth } from "@/context/auth";
import type { User } from "@/lib/api";

function homeFor(user: User) {
  return user.role === "admin" ? "/admin" : "/menu";
}

function AuthCard({ title, description, children, footer }: { title: string; description: string; children: React.ReactNode; footer: React.ReactNode }) {
  return (
    <div className="mx-auto flex w-full max-w-sm flex-col gap-6 rounded-3xl border border-border-button-default bg-background-primary-default p-6 shadow-xs">
      <div className="flex flex-col items-center gap-3 text-center">
        <span className="flex size-11 items-center justify-center rounded-2xl bg-accent-500 text-white">
          <RiRestaurantLine aria-hidden className="size-6" />
        </span>
        <div className="flex flex-col gap-1">
          <h1 className="text-title-3-semibold text-text-primary">{title}</h1>
          <p className="text-body-regular text-text-secondary">{description}</p>
        </div>
      </div>
      {children}
      <p className="text-center text-body-2-regular text-text-secondary">{footer}</p>
    </div>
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
    <AuthCard
      title="Masuk ke Warung Awan"
      description="Login sebagai admin atau buyer."
      footer={<>Belum punya akun? <Link to="/register" className="text-text-primary underline underline-offset-2">Daftar sebagai buyer</Link></>}
    >
      <form onSubmit={submit} className="flex flex-col gap-4">
        <Input label="Username" leadingIcon={RiUserLine} value={username} onChange={setUsername} isRequired autoComplete="username" />
        <Input label="Password" type="password" leadingIcon={RiLockLine} value={password} onChange={setPassword} isRequired autoComplete="current-password" />
        {error && <p className="text-body-2-medium text-text-error-primary">{error}</p>}
        <Button type="submit" disabled={busy} className="w-full">{busy ? "Memproses…" : "Masuk"}</Button>
      </form>
    </AuthCard>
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
    <AuthCard
      title="Buat akun buyer"
      description="Daftar untuk mulai memesan menu."
      footer={<>Sudah punya akun? <Link to="/login" className="text-text-primary underline underline-offset-2">Masuk</Link></>}
    >
      <form onSubmit={submit} className="flex flex-col gap-4">
        <Input label="Nama lengkap" value={nama} onChange={setNama} isRequired autoComplete="name" />
        <Input label="Username" leadingIcon={RiUserLine} value={username} onChange={setUsername} isRequired autoComplete="username" />
        <Input label="Password" type="password" hint="Minimal 6 karakter" leadingIcon={RiLockLine} value={password} onChange={setPassword} isRequired minLength={6} autoComplete="new-password" />
        {error && <p className="text-body-2-medium text-text-error-primary">{error}</p>}
        <Button type="submit" disabled={busy} className="w-full">{busy ? "Memproses…" : "Daftar"}</Button>
      </form>
    </AuthCard>
  );
}
