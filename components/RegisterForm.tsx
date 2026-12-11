"use client";

import { useCallback, useEffect, useState, type FormEvent } from "react";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import {
  CheckCircle2,
  Feather,
  Loader2,
  LogOut,
  UserPlus,
} from "lucide-react";
import { createClient } from "@/lib/supabase/client";
import { sanitizeNextPath } from "@/lib/utils";

interface RegisterFormProps {
  nextPath?: string | null;
  initialSessionEmail?: string | null;
}

function formatSignUpError(message: string): string {
  const lower = message.toLowerCase();
  if (
    lower.includes("already registered") ||
    lower.includes("already been registered")
  ) {
    return "Bu e-posta adresi ile daha önce kayıt olunmuş.";
  }
  if (lower.includes("password should be at least")) {
    return "Şifre en az 6 karakter olmalıdır.";
  }
  if (lower.includes("invalid email") || lower.includes("unable to validate email")) {
    return "Lütfen geçerli bir e-posta adresi girin.";
  }
  if (lower.includes("rate limit") || lower.includes("too many requests")) {
    return "Çok fazla deneme yapıldı. Lütfen biraz bekleyip tekrar deneyin.";
  }
  return `Kayıt oluşturulamadı: ${message}`;
}

export function RegisterForm({
  nextPath,
  initialSessionEmail = null,
}: RegisterFormProps) {
  const router = useRouter();
  const pathname = usePathname();

  const [adSoyad, setAdSoyad] = useState("");
  const [mahlas, setMahlas] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [registeredEmail, setRegisteredEmail] = useState<string | null>(null);
  const [activeSessionEmail, setActiveSessionEmail] = useState<string | null>(
    initialSessionEmail
  );
  const [loading, setLoading] = useState(false);
  const [signingOut, setSigningOut] = useState(false);

  const safeNext = sanitizeNextPath(nextPath);

  const resetFormState = useCallback(() => {
    setAdSoyad("");
    setMahlas("");
    setEmail("");
    setPassword("");
    setError(null);
    setRegisteredEmail(null);
    setLoading(false);
  }, []);

  // Sayfaya her dönüldüğünde formu temizle ve güncel oturum bilgisini eşitle
  useEffect(() => {
    const supabase = createClient();
    let active = true;

    const syncSession = async () => {
      const {
        data: { user },
      } = await supabase.auth.getUser();
      if (!active) return;
      setActiveSessionEmail(user?.email ?? null);
    };

    syncSession();

    const {
      data: { subscription },
    } = supabase.auth.onAuthStateChange((_event, session) => {
      if (!active) return;
      setActiveSessionEmail(session?.user?.email ?? null);
    });

    return () => {
      active = false;
      subscription.unsubscribe();
    };
  }, [pathname]);

  const handleSignOutAndReset = async () => {
    setSigningOut(true);
    setError(null);
    try {
      const supabase = createClient();
      await supabase.auth.signOut();
      setActiveSessionEmail(null);
      resetFormState();
      router.refresh();
    } catch {
      setError("Oturum kapatılırken bir hata oluştu.");
    } finally {
      setSigningOut(false);
    }
  };

  const handleSubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setError(null);
    setRegisteredEmail(null);

    const cleanedName = adSoyad.trim();
    const cleanedMahlas = mahlas.trim();
    const cleanedEmail = email.trim();

    if (!cleanedName || !cleanedMahlas) {
      setError("Lütfen ad soyad ve mahlas alanlarını doldurun.");
      return;
    }

    if (password.length < 6) {
      setError("Şifre en az 6 karakter olmalıdır.");
      return;
    }

    setLoading(true);

    try {
      const supabase = createClient();

      // Eğer tarayıcıda açık eski bir oturum varsa yeni kayıt öncesi temizle
      if (activeSessionEmail) {
        await supabase.auth.signOut();
        setActiveSessionEmail(null);
      }

      const { data, error: signUpError } = await supabase.auth.signUp({
        email: cleanedEmail,
        password,
        options: {
          data: {
            ad_soyad: cleanedName,
            mahlas: cleanedMahlas,
            rol: "sair",
          },
        },
      });

      if (signUpError) {
        setError(formatSignUpError(signUpError.message));
        setLoading(false);
        return;
      }

      if (data.user && data.session) {
        await supabase.from("profiller").upsert(
          {
            id: data.user.id,
            ad_soyad: cleanedName,
            mahlas: cleanedMahlas,
            rol: "sair",
          },
          { onConflict: "id" }
        );

        router.push(safeNext || "/siir-gonder");
        router.refresh();
        return;
      }

      // E-posta onayı gerekiyorsa (session dönmediyse) kısa bilgi + yeni kayıt butonu göster
      setRegisteredEmail(cleanedEmail);
      setAdSoyad("");
      setMahlas("");
      setEmail("");
      setPassword("");
      setLoading(false);
    } catch {
      setError("Kayıt sırasında bir bağlantı hatası oluştu.");
      setLoading(false);
    }
  };

  return (
    <div className="space-y-5">
      {/* Mevcut Oturum Uyarısı (Formu gizlemeden üstte gösterilir) */}
      {activeSessionEmail && (
        <div className="rounded-xl border border-[#D4A359]/45 bg-[#D4A359]/10 p-4">
          <p className="font-mono text-xs leading-relaxed text-[#EDE7DB]">
            Şu an{" "}
            <span className="font-medium text-[#D4A359]">
              {activeSessionEmail}
            </span>{" "}
            hesabıyla oturum açmış durumdasınız.
          </p>
          <button
            type="button"
            disabled={signingOut}
            onClick={handleSignOutAndReset}
            className="mt-3 inline-flex w-full cursor-pointer items-center justify-center gap-2 rounded-lg border border-[#D4A359]/60 bg-[#0B0D10] px-4 py-2 font-mono text-[11px] font-medium tracking-wider text-[#D4A359] uppercase transition-colors hover:border-[#D4A359] hover:bg-[#D4A359] hover:text-[#0B0D10] disabled:opacity-60"
          >
            {signingOut ? (
              <Loader2 className="h-3.5 w-3.5 animate-spin" />
            ) : (
              <LogOut className="h-3.5 w-3.5" />
            )}
            <span>Çıkış Yap ve Yeni Kayıt Oluştur</span>
          </button>
        </div>
      )}

      {/* E-posta Onayı Bilgilendirmesi + Yeni Kayıt Oluştur Butonu */}
      {registeredEmail ? (
        <div className="rounded-xl border border-[#D4A359]/45 bg-[#D4A359]/10 p-6 text-center">
          <CheckCircle2 className="mx-auto h-7 w-7 text-[#D4A359]" />
          <h2 className="mt-3 text-lg font-medium text-[#EDE7DB]">
            Kaydınız Oluşturuldu
          </h2>
          <p className="mt-2 text-sm leading-relaxed text-[#EDE7DB]/85">
            <span className="font-mono text-xs text-[#D4A359]">
              {registeredEmail}
            </span>{" "}
            adresine doğrulama bağlantısı gönderildi. E-postanızı onayladıktan
            sonra giriş yapabilirsiniz.
          </p>

          <div className="mt-5 flex flex-col gap-2.5">
            <button
              type="button"
              onClick={resetFormState}
              className="inline-flex w-full cursor-pointer items-center justify-center gap-2 rounded-lg bg-[#D4A359] px-5 py-2.5 font-mono text-xs font-medium tracking-wider text-[#0B0D10] uppercase transition-colors hover:bg-[#dfb16b]"
            >
              <UserPlus className="h-3.5 w-3.5" />
              <span>Yeni Bir Kayıt Oluştur</span>
            </button>

            <Link
              href={
                safeNext
                  ? `/giris?next=${encodeURIComponent(safeNext)}`
                  : "/giris"
              }
              className="inline-flex w-full items-center justify-center rounded-lg border border-[#1F242D] bg-[#0B0D10] px-5 py-2.5 font-mono text-xs tracking-wider text-[#EDE7DB] uppercase transition-colors hover:border-[#D4A359]/60 hover:text-[#D4A359]"
            >
              Giriş Sayfasına Git
            </Link>
          </div>
        </div>
      ) : (
        <form onSubmit={handleSubmit} className="space-y-5">
          <div>
            <label
              htmlFor="ad_soyad"
              className="mb-2 block font-mono text-[11px] tracking-[0.16em] text-[#8E929B] uppercase"
            >
              Ad Soyad *
            </label>
            <input
              id="ad_soyad"
              name="ad_soyad"
              type="text"
              required
              autoComplete="name"
              value={adSoyad}
              onChange={(e) => setAdSoyad(e.target.value)}
              placeholder="Örn. Deniz Yılmaz"
              className="w-full rounded-lg border border-[#1F242D] bg-[#0B0D10] px-4 py-3 text-sm text-[#EDE7DB] placeholder:text-[#8E929B]/50 transition-colors focus:border-[#D4A359]/70 focus:outline-none"
            />
          </div>

          <div>
            <label
              htmlFor="mahlas"
              className="mb-2 block font-mono text-[11px] tracking-[0.16em] text-[#8E929B] uppercase"
            >
              Mahlas (Görünen Şair Adı) *
            </label>
            <input
              id="mahlas"
              name="mahlas"
              type="text"
              required
              value={mahlas}
              onChange={(e) => setMahlas(e.target.value)}
              placeholder="Örn. Gece Yolcusu"
              className="w-full rounded-lg border border-[#1F242D] bg-[#0B0D10] px-4 py-3 text-sm text-[#EDE7DB] placeholder:text-[#8E929B]/50 transition-colors focus:border-[#D4A359]/70 focus:outline-none"
            />
            <p className="mt-1.5 font-mono text-[10px] text-[#8E929B]">
              Şiirlerinizde ve atölye katkılarınızda bu ad görünecektir.
            </p>
          </div>

          <div>
            <label
              htmlFor="email"
              className="mb-2 block font-mono text-[11px] tracking-[0.16em] text-[#8E929B] uppercase"
            >
              E-posta *
            </label>
            <input
              id="email"
              name="email"
              type="email"
              required
              autoComplete="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="sair@ornek.com"
              className="w-full rounded-lg border border-[#1F242D] bg-[#0B0D10] px-4 py-3 font-mono text-sm text-[#EDE7DB] placeholder:text-[#8E929B]/50 transition-colors focus:border-[#D4A359]/70 focus:outline-none"
            />
          </div>

          <div>
            <label
              htmlFor="password"
              className="mb-2 block font-mono text-[11px] tracking-[0.16em] text-[#8E929B] uppercase"
            >
              Şifre *
            </label>
            <input
              id="password"
              name="password"
              type="password"
              required
              minLength={6}
              autoComplete="new-password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              placeholder="En az 6 karakter"
              className="w-full rounded-lg border border-[#1F242D] bg-[#0B0D10] px-4 py-3 font-mono text-sm text-[#EDE7DB] placeholder:text-[#8E929B]/50 transition-colors focus:border-[#D4A359]/70 focus:outline-none"
            />
          </div>

          {error && (
            <div
              role="alert"
              className="rounded-lg border border-red-900/60 bg-red-950/35 px-4 py-3 font-mono text-xs text-red-300"
            >
              {error}
            </div>
          )}

          <button
            type="submit"
            disabled={loading}
            className="flex w-full cursor-pointer items-center justify-center gap-2 rounded-lg bg-[#D4A359] px-5 py-3 font-mono text-xs font-medium tracking-[0.16em] text-[#0B0D10] uppercase transition-colors hover:bg-[#dfb16b] disabled:cursor-not-allowed disabled:opacity-60"
          >
            {loading ? (
              <>
                <Loader2 className="h-4 w-4 animate-spin" />
                <span>Kaydediliyor</span>
              </>
            ) : (
              <>
                <Feather className="h-3.5 w-3.5" />
                <span>Atölyeye Katıl</span>
              </>
            )}
          </button>

          <p className="pt-2 text-center font-mono text-xs text-[#8E929B]">
            Zaten hesabınız var mı?{" "}
            <Link
              href={
                safeNext
                  ? `/giris?next=${encodeURIComponent(safeNext)}`
                  : "/giris"
              }
              className="text-[#D4A359] transition-colors hover:text-[#EDE7DB]"
            >
              Giriş Yap
            </Link>
          </p>
        </form>
      )}
    </div>
  );
}
