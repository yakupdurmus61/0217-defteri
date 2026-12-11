"use client";

import { Suspense, useEffect, useState } from "react";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { Feather, LogOut, Menu, Shield, User, X } from "lucide-react";
import { createClient } from "@/lib/supabase/client";
import type { ProfilRol } from "@/lib/types";

const NAV_LINKS = [
  { href: "/", label: "Ana Sayfa" },
  { href: "/benim-siirlerim", label: "Şiirlerim" },
  { href: "/amator-siirler", label: "Dizelerde Yeni Kaybolanlar" },
  { href: "/ilham", label: "İlham Çağrısı" },
  { href: "/manifesto", label: "Manifesto" },
];

interface AuthSnapshot {
  loaded: boolean;
  userId: string | null;
  rol: ProfilRol | null;
  mahlas: string | null;
}

function HeaderInteractive() {
  const pathname = usePathname();
  const router = useRouter();
  const [mobileOpen, setMobileOpen] = useState(false);
  const [auth, setAuth] = useState<AuthSnapshot>({
    loaded: false,
    userId: null,
    rol: null,
    mahlas: null,
  });

  useEffect(() => {
    const supabase = createClient();
    let active = true;

    const loadAuth = async () => {
      const {
        data: { user },
      } = await supabase.auth.getUser();

      if (!active) return;

      if (!user) {
        setAuth({ loaded: true, userId: null, rol: null, mahlas: null });
        return;
      }

      const { data: profil } = await supabase
        .from("profiller")
        .select("rol, mahlas, ad_soyad")
        .eq("id", user.id)
        .maybeSingle();

      if (!active) return;

      setAuth({
        loaded: true,
        userId: user.id,
        rol: (profil?.rol as ProfilRol | undefined) ?? "sair",
        mahlas: profil?.mahlas || profil?.ad_soyad || user.email || null,
      });
    };

    loadAuth();

    const {
      data: { subscription },
    } = supabase.auth.onAuthStateChange(() => {
      loadAuth();
    });

    return () => {
      active = false;
      subscription.unsubscribe();
    };
  }, [pathname]);

  const handleSignOut = async () => {
    const supabase = createClient();
    await supabase.auth.signOut();
    setMobileOpen(false);
    setAuth({ loaded: true, userId: null, rol: null, mahlas: null });
    router.push("/");
    router.refresh();
  };

  const isActivePath = (href: string) =>
    href === "/" ? pathname === "/" : pathname.startsWith(href);

  return (
    <>
      <div className="mx-auto flex max-w-7xl items-center justify-between gap-4 px-6 py-3.5 lg:px-10">
        {/* Brand */}
        <Link
          href="/"
          onClick={() => setMobileOpen(false)}
          className="group flex shrink-0 items-center gap-2.5 text-[#EDE7DB] transition-colors hover:text-[#D4A359]"
        >
          <span
            className="h-1.5 w-1.5 rounded-full bg-[#D4A359] shadow-[0_0_8px_rgba(212,163,89,0.75)] transition-transform group-hover:scale-125"
            aria-hidden="true"
          />
          <span className="font-mono text-xs tracking-[0.22em] text-[#D4A359]">
            02.17
          </span>
          <span className="text-sm font-medium tracking-wide text-[#EDE7DB]/90 group-hover:text-[#EDE7DB]">
            Defteri
          </span>
        </Link>

        {/* Desktop Nav */}
        <nav
          className="hidden items-center gap-6 lg:flex"
          aria-label="Ana menü"
        >
          {NAV_LINKS.map((item) => (
            <Link
              key={item.href}
              href={item.href}
              className={`font-mono text-[11px] tracking-[0.14em] uppercase transition-colors ${
                isActivePath(item.href)
                  ? "text-[#D4A359]"
                  : "text-[#8E929B] hover:text-[#EDE7DB]"
              }`}
            >
              {item.label}
            </Link>
          ))}
        </nav>

        {/* Desktop Right Auth Actions */}
        <div className="hidden items-center gap-3 lg:flex">
          {!auth.loaded ? (
            <div className="h-8 w-36 rounded-lg bg-[#13161C]/70" />
          ) : auth.userId ? (
            <>
              <Link
                href="/siir-gonder"
                className={`inline-flex items-center gap-1.5 rounded-lg border px-3 py-1.5 font-mono text-[11px] tracking-wider transition-colors ${
                  isActivePath("/siir-gonder")
                    ? "border-[#D4A359] bg-[#D4A359]/15 text-[#D4A359]"
                    : "border-[#1F242D] bg-[#13161C] text-[#EDE7DB] hover:border-[#D4A359]/60 hover:text-[#D4A359]"
                }`}
              >
                <Feather className="h-3.5 w-3.5" />
                <span>Şiir Gönder</span>
              </Link>

              <Link
                href="/profil"
                className={`inline-flex items-center gap-1.5 rounded-lg border px-3 py-1.5 font-mono text-[11px] tracking-wider transition-colors ${
                  isActivePath("/profil")
                    ? "border-[#D4A359] bg-[#D4A359]/15 text-[#D4A359]"
                    : "border-[#1F242D] bg-[#13161C] text-[#EDE7DB] hover:border-[#D4A359]/60 hover:text-[#D4A359]"
                }`}
              >
                <User className="h-3.5 w-3.5 text-[#D4A359]" />
                <span>Şair Köşem</span>
              </Link>

              {auth.rol === "admin" && (
                <Link
                  href="/yonetim"
                  className={`inline-flex items-center gap-1.5 rounded-lg border px-3 py-1.5 font-mono text-[11px] tracking-wider transition-colors ${
                    isActivePath("/yonetim")
                      ? "border-[#D4A359] bg-[#D4A359] text-[#0B0D10] font-medium"
                      : "border-[#D4A359]/50 bg-[#D4A359]/10 text-[#D4A359] hover:border-[#D4A359] hover:bg-[#D4A359]/20"
                  }`}
                >
                  <Shield className="h-3.5 w-3.5" />
                  <span>Yönetim Paneli</span>
                </Link>
              )}

              <button
                type="button"
                onClick={handleSignOut}
                title={`${auth.mahlas ?? "Hesap"} — Çıkış Yap`}
                className="inline-flex cursor-pointer items-center gap-1 rounded-lg border border-[#1F242D] px-2.5 py-1.5 font-mono text-[11px] text-[#8E929B] transition-colors hover:border-[#8E929B]/50 hover:text-[#EDE7DB]"
              >
                <LogOut className="h-3.5 w-3.5" />
                <span className="sr-only">Çıkış Yap</span>
              </button>
            </>
          ) : (
            <>
              <Link
                href="/giris"
                className={`font-mono text-[11px] tracking-[0.14em] uppercase transition-colors ${
                  isActivePath("/giris")
                    ? "text-[#D4A359]"
                    : "text-[#8E929B] hover:text-[#EDE7DB]"
                }`}
              >
                Giriş Yap
              </Link>
              <Link
                href="/kayit"
                className="rounded-lg border border-[#D4A359]/60 bg-[#D4A359]/10 px-3.5 py-1.5 font-mono text-[11px] tracking-[0.14em] text-[#D4A359] uppercase transition-colors hover:border-[#D4A359] hover:bg-[#D4A359] hover:text-[#0B0D10]"
              >
                Kayıt Ol
              </Link>
            </>
          )}
        </div>

        {/* Mobile menu button */}
        <button
          type="button"
          onClick={() => setMobileOpen((prev) => !prev)}
          aria-expanded={mobileOpen}
          aria-label="Menüyü aç veya kapat"
          className="inline-flex cursor-pointer items-center justify-center rounded-lg border border-[#1F242D] p-2 text-[#8E929B] transition-colors hover:text-[#EDE7DB] lg:hidden"
        >
          {mobileOpen ? (
            <X className="h-4 w-4" />
          ) : (
            <Menu className="h-4 w-4" />
          )}
        </button>
      </div>

      {/* Mobile Dropdown */}
      {mobileOpen && (
        <div className="border-t border-[#1F242D] bg-[#0B0D10] px-5 py-5 lg:hidden">
          <nav className="flex flex-col gap-3" aria-label="Mobil menü">
            {NAV_LINKS.map((item) => (
              <Link
                key={item.href}
                href={item.href}
                onClick={() => setMobileOpen(false)}
                className={`rounded-lg px-3 py-2 font-mono text-xs tracking-[0.14em] uppercase transition-colors ${
                  isActivePath(item.href)
                    ? "bg-[#13161C] text-[#D4A359]"
                    : "text-[#8E929B] hover:bg-[#13161C]/60 hover:text-[#EDE7DB]"
                }`}
              >
                {item.label}
              </Link>
            ))}
          </nav>

          <div className="mt-4 flex flex-col gap-2.5 border-t border-[#1F242D] pt-4">
            {auth.userId ? (
              <>
                <Link
                  href="/siir-gonder"
                  onClick={() => setMobileOpen(false)}
                  className="inline-flex items-center justify-center gap-2 rounded-lg border border-[#1F242D] bg-[#13161C] px-4 py-2.5 font-mono text-xs tracking-wider text-[#EDE7DB]"
                >
                  <Feather className="h-3.5 w-3.5 text-[#D4A359]" />
                  <span>Şiir Gönder</span>
                </Link>
                <Link
                  href="/profil"
                  onClick={() => setMobileOpen(false)}
                  className="inline-flex items-center justify-center gap-2 rounded-lg border border-[#1F242D] bg-[#13161C] px-4 py-2.5 font-mono text-xs tracking-wider text-[#EDE7DB]"
                >
                  <User className="h-3.5 w-3.5 text-[#D4A359]" />
                  <span>Şair Köşem</span>
                </Link>
                {auth.rol === "admin" && (
                  <Link
                    href="/yonetim"
                    onClick={() => setMobileOpen(false)}
                    className="inline-flex items-center justify-center gap-2 rounded-lg border border-[#D4A359]/60 bg-[#D4A359]/12 px-4 py-2.5 font-mono text-xs tracking-wider text-[#D4A359]"
                  >
                    <Shield className="h-3.5 w-3.5" />
                    <span>Yönetim Paneli</span>
                  </Link>
                )}
                <button
                  type="button"
                  onClick={handleSignOut}
                  className="inline-flex cursor-pointer items-center justify-center gap-2 rounded-lg border border-[#1F242D] px-4 py-2 font-mono text-xs text-[#8E929B]"
                >
                  <LogOut className="h-3.5 w-3.5" />
                  <span>Çıkış Yap ({auth.mahlas ?? "Hesap"})</span>
                </button>
              </>
            ) : (
              <div className="grid grid-cols-2 gap-2.5">
                <Link
                  href="/giris"
                  onClick={() => setMobileOpen(false)}
                  className="rounded-lg border border-[#1F242D] bg-[#13161C] px-4 py-2.5 text-center font-mono text-xs tracking-wider text-[#EDE7DB]"
                >
                  Giriş Yap
                </Link>
                <Link
                  href="/kayit"
                  onClick={() => setMobileOpen(false)}
                  className="rounded-lg border border-[#D4A359]/70 bg-[#D4A359]/15 px-4 py-2.5 text-center font-mono text-xs tracking-wider text-[#D4A359]"
                >
                  Kayıt Ol
                </Link>
              </div>
            )}
          </div>
        </div>
      )}
    </>
  );
}

function HeaderFallback() {
  return (
    <div className="mx-auto flex max-w-6xl items-center justify-between gap-4 px-5 py-3.5 sm:px-6">
      <Link href="/" className="flex items-center gap-2.5 text-[#EDE7DB]">
        <span className="h-1.5 w-1.5 rounded-full bg-[#D4A359]" />
        <span className="font-mono text-xs tracking-[0.22em] text-[#D4A359]">
          02.17
        </span>
        <span className="text-sm font-medium tracking-wide text-[#EDE7DB]/90">
          Defteri
        </span>
      </Link>
      <nav className="hidden items-center gap-6 lg:flex" aria-label="Ana menü">
        {NAV_LINKS.map((item) => (
          <Link
            key={item.href}
            href={item.href}
            className="font-mono text-[11px] tracking-[0.14em] text-[#8E929B] uppercase"
          >
            {item.label}
          </Link>
        ))}
      </nav>
      <div className="hidden h-8 w-36 rounded-lg bg-[#13161C]/50 lg:block" />
    </div>
  );
}

export function SiteHeader() {
  return (
    <header
      data-site-chrome="true"
      className="sticky top-0 z-30 border-b border-[#1F242D]/80 bg-[#0B0D10]/90 backdrop-blur-md"
    >
      <Suspense fallback={<HeaderFallback />}>
        <HeaderInteractive />
      </Suspense>
    </header>
  );
}
