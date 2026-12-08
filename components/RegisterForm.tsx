"use client";

import { useState, type FormEvent } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { CheckCircle2, Feather, Loader2 } from "lucide-react";
import { createClient } from "@/lib/supabase/client";
import { sanitizeNextPath } from "@/lib/utils";

interface RegisterFormProps {
  nextPath?: string | null;
}

export function RegisterForm({ nextPath }: RegisterFormProps) {
  const router = useRouter();
  const [adSoyad, setAdSoyad] = useState("");
  const [mahlas, setMahlas] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [emailConfirmationNotice, setEmailConfirmationNotice] = useState(false);
  const [loading, setLoading] = useState(false);

  const safeNext = sanitizeNextPath(nextPath);

  const handleSubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setError(null);
    setEmailConfirmationNotice(false);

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
        if (signUpError.message.toLowerCase().includes("already registered")) {
          setError("Bu e-posta adresi ile daha önce kayıt olunmuş.");
        } else {
          setError(`Kayıt oluşturulamadı: ${signUpError.message}`);
        }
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

      // E-posta doğrulaması aktifse kullanıcıyı bilgilendir
      setEmailConfirmationNotice(true);
      setLoading(false);
    } catch {
      setError("Kayıt sırasında bir bağlantı hatası oluştu.");
      setLoading(false);
    }
  };

  if (emailConfirmationNotice) {
    return (
      <div className="rounded-xl border border-[#D4A359]/45 bg-[#D4A359]/10 p-6 text-center">
        <CheckCircle2 className="mx-auto h-7 w-7 text-[#D4A359]" />
        <h2 className="mt-3 text-lg font-medium text-[#EDE7DB]">
          Kaydınız Alındı
        </h2>
        <p className="mt-2 text-sm leading-relaxed text-[#EDE7DB]/85">
          E-posta adresinize bir doğrulama bağlantısı gönderildi. Bağlantıyı
          onayladıktan sonra giriş yapıp şiirlerinizi gönderebilirsiniz.
        </p>
        <Link
          href={safeNext ? `/giris?next=${encodeURIComponent(safeNext)}` : "/giris"}
          className="mt-5 inline-block rounded-lg bg-[#D4A359] px-5 py-2.5 font-mono text-xs font-medium tracking-wider text-[#0B0D10] uppercase"
        >
          Giriş Sayfasına Git
        </Link>
      </div>
    );
  }

  return (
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
          href={safeNext ? `/giris?next=${encodeURIComponent(safeNext)}` : "/giris"}
          className="text-[#D4A359] transition-colors hover:text-[#EDE7DB]"
        >
          Giriş Yap
        </Link>
      </p>
    </form>
  );
}
