import { useEffect, useRef, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { RiArrowRightLine, RiShuffleLine, RiShoppingBag3Line } from "@remixicon/react";
import { MenuImage } from "@/components/app/menu-image";
import { FoodSticker, JaggedBlob, Marquee, RansomText, Sparkle, Squiggle, Starburst, Triangle, Zigzag } from "@/components/landing/p5";
import { useAuth } from "@/context/auth";
import { useCart } from "@/context/cart";
import { api, rupiah } from "@/lib/api";
import type { Anggota, InstanceInfo, MenuItem } from "@/lib/api";
import { cx } from "@/utils/cx";
import "@/styles/landing.css";

const CODENAMES = ["SAMBAL", "KERUPUK", "RENDANG", "CILOK", "SEBLAK", "TEMPE"];
const shortPrice = (n: number) => `${Math.round(n / 1000)}K`;

export function LandingPage() {
  const { user } = useAuth();
  const navigate = useNavigate();
  const [menu, setMenu] = useState<MenuItem[]>([]);
  const [anggota, setAnggota] = useState<Anggota[]>([]);
  const [info, setInfo] = useState<InstanceInfo | null>(null);

  useEffect(() => {
    api.get<MenuItem[]>("/menu").then(setMenu).catch(() => {});
    api.get<Anggota[]>("/anggota").then(setAnggota).catch(() => {});
    api.get<InstanceInfo>("/info").then(setInfo).catch(() => {});
  }, []);

  const startTarget = user ? (user.role === "admin" ? "/admin" : "/menu") : "/register";
  const menuTarget = user?.role === "buyer" ? "/menu" : user ? "/admin/menu" : "/login";
  const preview = [...menu].sort((a, b) => Number(!!b.image_url) - Number(!!a.image_url)).slice(0, 4);
  const prices = menu.map((m) => m.harga).filter((h) => h > 0);
  const cheapest = prices.length ? Math.min(...prices) : 6000;

  return (
    <div className="p5">
      {/* ============================== HERO ============================== */}
      <section className="relative isolate overflow-hidden bg-[color:var(--p5-red)] text-[color:var(--p5-white)]">
        {/* background layers */}
        <div aria-hidden className="p5-halftone p5-halftone-fade absolute inset-0 -z-10" />
        <div
          aria-hidden
          className="p5-halftone-light absolute inset-0 -z-10 hidden bg-[color:var(--p5-black)] lg:block"
          style={{ clipPath: "polygon(62% 0, 100% 0, 100% 100%, 44% 100%)" }}
        />
        <div
          aria-hidden
          className="absolute inset-0 -z-10 hidden bg-[color:var(--p5-white)] lg:block"
          style={{ clipPath: "polygon(60.6% 0, 61.6% 0, 43.6% 100%, 42.6% 100%)" }}
        />
        <div aria-hidden className="absolute inset-x-0 bottom-0 -z-10 h-44 overflow-hidden opacity-40">
          <div className="p5-grid absolute -inset-x-1/2 top-0 h-[200%]" />
        </div>

        {/* memphis confetti */}
        <Zigzag className="p5-wiggle absolute left-[3%] top-10 w-28" />
        <Squiggle className="absolute bottom-24 left-[40%] hidden w-24 lg:block" />
        <Triangle className="p5-wiggle absolute left-[46%] top-16 hidden w-10 lg:block" color="var(--p5-yellow)" />
        <Triangle className="absolute bottom-10 left-[6%] w-8 rotate-12" />
        <Sparkle className="p5-blink absolute right-[4%] top-8 w-9" color="var(--p5-yellow)" />
        <Sparkle className="absolute left-[38%] top-[45%] hidden w-6 lg:block" />

        <div className="mx-auto grid max-w-6xl items-center gap-10 px-4 pb-20 pt-12 lg:grid-cols-[1.05fr_1fr] lg:pb-24 lg:pt-16">
          {/* copy */}
          <div className="relative z-10 flex flex-col items-start gap-6">
            <span className="p5-skew-box bg-[color:var(--p5-white)] px-3 py-1 text-[color:var(--p5-black)] shadow-[4px_4px_0_var(--p5-black)]">
              <span className="p5-mono text-xs uppercase tracking-widest sm:text-sm">★ Warung Awan · Est. 2026 ★</span>
            </span>

            <h1 className="flex flex-col gap-2">
              <RansomText text="TAKE YOUR" className="text-[9vw] sm:text-6xl lg:text-[3.6rem]" />
              <RansomText text="HUNGER!" className="text-[11.5vw] sm:text-7xl lg:text-[5.25rem]" delay={420} salt={4} />
            </h1>

            <p className="p5-skew-box max-w-md bg-[color:var(--p5-black)] px-4 py-3 shadow-[6px_6px_0_var(--p5-white)]">
              <span className="text-base leading-relaxed sm:text-lg">
                Makanan rumahan, dipesan dari <b className="text-[color:var(--p5-yellow)]">awan</b>. Pilih menu, checkout, lalu bayar di kasir. Simpel.
              </span>
            </p>

            <div className="flex flex-wrap gap-4 pt-2">
              <button type="button" className="p5-btn p5-btn-black" onClick={() => navigate(startTarget)}>
                <span className="flex items-center gap-2">
                  {user ? "Buka Aplikasi" : "Mulai Pesan"} <RiArrowRightLine aria-hidden className="size-5" />
                </span>
              </button>
              {!user && (
                <button type="button" className="p5-btn p5-btn-white" onClick={() => navigate("/login")}>
                  <span>Masuk</span>
                </button>
              )}
            </div>

            <ul className="p5-mono flex flex-wrap gap-x-5 gap-y-1 text-xs uppercase tracking-wider text-[color:var(--p5-white)]/90 sm:text-sm">
              <li>★ Bayar di tempat</li>
              <li>★ {menu.length || "10"}+ menu</li>
              <li>★ Mulai {shortPrice(cheapest)}</li>
            </ul>
          </div>

          {/* food collage */}
          <div className="relative mx-auto aspect-square w-full max-w-[540px]">
            <div aria-hidden className="p5-rays absolute -inset-[12%]" />
            <JaggedBlob className="absolute inset-[6%] size-[88%] rotate-6 drop-shadow-[10px_10px_0_var(--p5-black)]" fill="var(--p5-yellow)" salt={2} />
            <JaggedBlob className="absolute inset-[14%] size-[72%] -rotate-3" fill="var(--p5-white)" salt={5} spikes={18} />

            <FoodSticker src="/hero/mie.webp" name="Mie Ayam" price="25K" className="left-[17%] top-[22%] z-20 w-[62%]" rotate={-6} />
            <FoodSticker src="/hero/nasgor.webp" name="Nasi Goreng" price="28K" className="-right-[4%] -top-[2%] z-10 w-[46%]" rotate={12} delay={700} bubbleSide="bottom" />
            <FoodSticker src="/hero/kopi.webp" name="Es Kopi Susu" price="18K" className="left-[1%] top-[6%] z-10 w-[17%]" rotate={-10} delay={1400} bubbleSide="bottom" />
            <FoodSticker src="/hero/esteh.webp" name="Es Teh" price="6K" className="-right-[1%] bottom-[2%] z-30 w-[30%]" rotate={8} delay={300} />
            <FoodSticker src="/hero/eskrim.webp" name="Es Krim" price="12K" className="bottom-[0%] left-[3%] z-30 w-[23%]" rotate={-8} delay={1000} />

            <Starburst className="p5-wiggle absolute right-[30%] top-[2%] z-30 size-20 sm:size-24" fill="var(--p5-yellow)">
              <span className="p5-display block rotate-[-10deg] text-sm leading-none text-[color:var(--p5-black)] sm:text-base">HOT!<br />🌶️</span>
            </Starburst>
            <Starburst className="absolute bottom-[26%] right-[22%] z-40 size-24 sm:size-28" fill="var(--p5-red)" points={16}>
              <span className="p5-display block rotate-[8deg] text-base leading-tight text-[color:var(--p5-white)] sm:text-lg">
                MULAI<br /><span className="text-2xl sm:text-3xl">{shortPrice(cheapest)}</span>
              </span>
            </Starburst>

            {info && (
              <span className="p5-skew-box absolute -bottom-2 left-[30%] z-40 rotate-[-4deg] border-[3px] border-[color:var(--p5-black)] bg-[color:var(--p5-cyan)] px-3 py-1 text-[color:var(--p5-black)] shadow-[5px_5px_0_var(--p5-black)]">
                <span className="p5-mono text-xs uppercase">Served by instance #{info.instance}</span>
              </span>
            )}
          </div>
        </div>
      </section>

      {/* ============================ MARQUEE ============================ */}
      <div className="relative z-10 -mt-8 mb-4">
        <Marquee
          className="-rotate-2 scale-105 border-y-4 border-[color:var(--p5-black)] bg-[color:var(--p5-black)] py-3 text-2xl text-[color:var(--p5-white)] sm:text-3xl"
          items={["Take your order", "Nasi goreng spesial", "Es kopi susu aren", "Mie ayam bakso", "No payment gateway, no problem", "Bayar di kasir"]}
        />
        <Marquee
          reverse
          separator="✦"
          className="-mt-2 rotate-1 scale-105 border-y-4 border-[color:var(--p5-black)] bg-[color:var(--p5-yellow)] py-2 text-xl text-[color:var(--p5-black)] sm:text-2xl"
          items={["Webserver", "Database server", "Load balancer", "Instance 1", "Instance 2", "Komputasi awan"]}
        />
      </div>

      {/* =========================== MENU FAVORIT ========================== */}
      <section className="mx-auto max-w-6xl px-4 py-20">
        <div className="mb-12 flex flex-wrap items-end justify-between gap-6">
          <div className="flex flex-col gap-4">
            <h2 className="p5-title">Menu Favorit</h2>
            <p className="p5-mono text-sm uppercase tracking-wider text-[color:var(--p5-black)]/70">Langsung dari dapur, pilihan para pelanggan setia.</p>
          </div>
          <button type="button" className="p5-btn p5-btn-red" onClick={() => navigate(menuTarget)}>
            <span className="flex items-center gap-2">Lihat semua <RiArrowRightLine aria-hidden className="size-5" /></span>
          </button>
        </div>

        <div className="grid grid-cols-2 gap-6 lg:grid-cols-4 lg:gap-8">
          {preview.map((m, i) => (
            <article key={m.id} className="p5-card relative" style={{ transform: `rotate(${i % 2 ? 2 : -2}deg)` }}>
              <div className="relative overflow-hidden border-b-[3px] border-[color:var(--p5-black)]">
                <MenuImage src={m.image_url} alt={m.nama} className="aspect-square w-full" />
                <div aria-hidden className="p5-halftone absolute inset-0 opacity-30 mix-blend-multiply" />
              </div>
              <span className="p5-skew-box absolute -left-3 top-3 bg-[color:var(--p5-red)] px-3 py-1 text-[color:var(--p5-white)] shadow-[3px_3px_0_var(--p5-black)]">
                <span className="p5-display text-lg">{rupiah(m.harga)}</span>
              </span>
              <div className="flex flex-col gap-1 p-4">
                <span className="p5-mono text-[11px] uppercase tracking-widest text-[color:var(--p5-red)]">{m.kategori}</span>
                <h3 className="p5-display text-xl leading-tight">{m.nama}</h3>
              </div>
            </article>
          ))}
        </div>
      </section>

      {/* ====================== GACHA + CALLING CARD ======================= */}
      <section className="relative overflow-hidden border-y-4 border-[color:var(--p5-black)] bg-[color:var(--p5-red)] py-20">
        <div aria-hidden className="p5-halftone absolute inset-0 opacity-60" />
        <Zigzag className="absolute right-[8%] top-8 w-24" color="var(--p5-cyan)" />
        <Sparkle className="p5-blink absolute bottom-10 left-[48%] w-8" color="var(--p5-yellow)" />
        <div className="relative mx-auto grid max-w-6xl items-center gap-14 px-4 lg:grid-cols-2">
          <GachaMenu menu={menu} />
          <CallingCard />
        </div>
      </section>

      {/* ============================ THE CREW ============================ */}
      <section className="p5-halftone-light relative overflow-hidden bg-[color:var(--p5-black)] pb-16 pt-20 text-[color:var(--p5-white)]">
        <Triangle className="p5-wiggle absolute left-[6%] top-12 w-10" color="var(--p5-red)" />
        <Squiggle className="absolute bottom-12 right-[5%] w-24" color="var(--p5-pink)" />
        <div className="mx-auto flex max-w-6xl flex-col items-center gap-12 px-4">
          <div className="flex flex-col items-center gap-4 text-center">
            <span className="p5-mono text-xs uppercase tracking-[0.3em] text-[color:var(--p5-yellow)]">Tugas Besar Komputasi Awan</span>
            <h2 className="p5-title !bg-[color:var(--p5-white)] !text-[color:var(--p5-black)]">Built by The Crew</h2>
          </div>

          <div className="grid w-full grid-cols-1 gap-8 sm:grid-cols-2 lg:grid-cols-4">
            {anggota.map((a, i) => (
              <article
                key={a.nim + i}
                className="group relative overflow-hidden border-[3px] border-[color:var(--p5-white)] bg-[color:var(--p5-black)] p-5 shadow-[8px_8px_0_var(--p5-red)] transition-transform duration-200 hover:-translate-y-2"
                style={{ transform: `skew(-6deg) rotate(${i % 2 ? 1.5 : -1.5}deg)` }}
              >
                <div aria-hidden className="p5-slash absolute -right-4 top-0 h-full w-16 opacity-90" />
                <div className="relative flex flex-col gap-4" style={{ transform: "skew(6deg)" }}>
                  <div className="flex items-center gap-3">
                    <span className="p5-display flex size-14 shrink-0 items-center justify-center rounded-full border-[3px] border-[color:var(--p5-white)] bg-[color:var(--p5-red)] text-3xl transition-transform group-hover:rotate-12">
                      {a.nama.slice(0, 1).toUpperCase()}
                    </span>
                    <div className="flex flex-col">
                      <span className="p5-mono text-[10px] uppercase tracking-widest text-[color:var(--p5-white)]/60">Codename</span>
                      <span className="p5-display text-2xl text-[color:var(--p5-yellow)]">{CODENAMES[i % CODENAMES.length]}</span>
                    </div>
                  </div>
                  <div className="flex flex-col gap-1 border-t-2 border-dashed border-[color:var(--p5-white)]/30 pt-3">
                    <span className="text-lg font-semibold leading-tight">{a.nama}</span>
                    <span className="p5-mono text-sm tracking-wider text-[color:var(--p5-white)]/70">NIM {a.nim}</span>
                  </div>
                </div>
              </article>
            ))}
          </div>

          <p className="p5-mono text-center text-xs uppercase tracking-wider text-[color:var(--p5-white)]/50">
            Webserver ✦ Database server ✦ Load balancer
            {info && <> — page served by instance #{info.instance} ({info.hostname})</>}
          </p>
        </div>
      </section>
    </div>
  );
}

/* ---------------------------------------------------------------- gacha */

function GachaMenu({ menu }: { menu: MenuItem[] }) {
  const { user } = useAuth();
  const { add, setOpen } = useCart();
  const navigate = useNavigate();
  const [index, setIndex] = useState(0);
  const [spinning, setSpinning] = useState(false);
  const [landed, setLanded] = useState(false);
  const timer = useRef<number | undefined>(undefined);
  useEffect(() => () => window.clearTimeout(timer.current), []);

  const current = menu[index];

  const spin = () => {
    if (!menu.length || spinning) return;
    setSpinning(true);
    setLanded(false);
    const total = 16 + Math.floor(Math.random() * menu.length);
    let step = 0;
    let i = index;
    const tick = () => {
      i = (i + 1) % menu.length;
      setIndex(i);
      step += 1;
      if (step < total) {
        timer.current = window.setTimeout(tick, 45 + step * step * 1.1); // melambat seperti mesin slot
      } else {
        setSpinning(false);
        setLanded(true);
      }
    };
    tick();
  };

  const order = () => {
    if (!current) return;
    if (user?.role === "buyer") {
      add(current);
      setOpen(true);
    } else {
      navigate(user ? "/admin/menu" : "/register");
    }
  };

  return (
    <div className="flex flex-col gap-6">
      <div className="flex flex-col gap-3">
        <h2 className="p5-title">Gacha Menu</h2>
        <p className="p5-mono max-w-sm text-sm uppercase tracking-wider text-[color:var(--p5-white)]">
          Bingung mau makan apa? Biar takdir yang pilih.
        </p>
      </div>

      <div className={cx("p5-halftone p5-gacha-screen relative flex items-center gap-5 p-6", spinning && "p5-spinning")} aria-live="polite">
        {current ? (
          <>
            <MenuImage
              src={current.image_url}
              alt={current.nama}
              className="size-28 shrink-0 rotate-[-4deg] border-[3px] border-[color:var(--p5-black)] shadow-[5px_5px_0_var(--p5-black)] sm:size-36"
            />
            <div className="flex min-w-0 flex-col gap-1">
              <span className="p5-mono text-xs uppercase tracking-widest text-[color:var(--p5-red)]">
                {spinning ? <span className="p5-blink">Spinning…</span> : landed ? "★ Takdirmu hari ini ★" : current.kategori}
              </span>
              <span className="p5-display p5-gacha-name text-3xl leading-none sm:text-4xl">{current.nama}</span>
              <span className="p5-display text-xl text-[color:var(--p5-red)]">{rupiah(current.harga)}</span>
            </div>
            {landed && (
              <Starburst className="absolute -right-5 -top-7 size-20 rotate-12" fill="var(--p5-red)">
                <span className="p5-display block text-sm leading-none text-[color:var(--p5-white)]">JACK<br />POT!</span>
              </Starburst>
            )}
          </>
        ) : (
          <span className="p5-display text-2xl">Loading…</span>
        )}
      </div>

      <div className="flex flex-wrap gap-4">
        <button type="button" className="p5-btn p5-btn-black" onClick={spin} disabled={spinning || !menu.length}>
          <span className="flex items-center gap-2"><RiShuffleLine aria-hidden className="size-5" /> {landed ? "Putar lagi" : "Putar!"}</span>
        </button>
        {landed && (
          <button type="button" className="p5-btn p5-btn-yellow" onClick={order}>
            <span className="flex items-center gap-2"><RiShoppingBag3Line aria-hidden className="size-5" /> Pesan ini</span>
          </button>
        )}
      </div>
    </div>
  );
}

/* --------------------------------------------------------- calling card */

function CallingCard() {
  return (
    <article className="relative mx-auto w-full max-w-md rotate-[3deg] border-4 border-[color:var(--p5-black)] bg-[color:var(--p5-white)] p-6 shadow-[14px_14px_0_var(--p5-black)] transition-transform duration-300 hover:rotate-0">
      <div aria-hidden className="p5-slash absolute inset-x-0 top-0 h-3 opacity-90" />
      <div className="flex items-center justify-between pt-2">
        <span className="p5-mono text-xs uppercase tracking-[0.25em] text-[color:var(--p5-red)]">Calling Card</span>
        <Sparkle className="w-7" color="var(--p5-red)" />
      </div>

      <div className="mt-4 flex flex-col gap-4">
        <p className="text-[color:var(--p5-black)]/80">Kepada kamu yang perutnya sedang keroncongan,</p>
        <RansomText text="KAMI CURI LAPARMU" className="text-[7.5vw] sm:text-4xl lg:text-[2.1rem]" salt={9} />
        <p className="leading-relaxed text-[color:var(--p5-black)]/80">
          Rasa laparmu sudah kami ketahui. Hari ini juga, kami akan mencurinya dengan nasi goreng spesial, mie ayam bakso, dan segelas es kopi susu aren.
        </p>
        <div className="flex items-end justify-between gap-4 border-t-2 border-dashed border-[color:var(--p5-black)]/30 pt-4">
          <span className="p5-display text-lg leading-tight">
            — The Phantom Chefs<br />
            <span className="text-[color:var(--p5-red)]">of Warung Awan</span>
          </span>
          <Link to="/register" className="p5-btn p5-btn-red !px-4 !py-2 !text-base">
            <span>Terima</span>
          </Link>
        </div>
      </div>
    </article>
  );
}
