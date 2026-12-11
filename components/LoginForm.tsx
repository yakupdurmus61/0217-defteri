"use client";

import { useState, type FormEvent } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { Loader2, Lock } from "lucide-react";
import { createClient } from "@/lib/supabase/client";
import { sanitizeNextPath } from "@/lib/utils";

interface LoginFormProps {
  nextPath?: string | null;
}

function formatSignInError(message: string): string {
  const lower = message.toLowerCase();

  if (lower.includes("email not confirmed")) {
    return "E-posta adresiniz henüz onaylanmamış. Lütfen gelen kutunuzu kontrol edin veya yöneticiden hesabınızı onaylamasını isteyin.";
  }

  if (lower.includes("invalid login credentials")) {
    return "E-posta adresi veya şifre hatalı. Lütfen tekrar deneyin.";
  }

  if (lower.includes("too many requests") || lower.includes("rate limit")) {
    return "Çok fazla giriş denemesi yapıldı. Lütfen birkaç dakika bekleyip tekrar deneyin.";
  }

  if (lower.includes("invalid email")) {
    return "Lütfen geçerli bir e-posta adresi girin.";
  }

  if (lower.includes("user banned") || lower.includes("disabled")) {
    return "Bu hesap şu anda devre dışı bırakılmış görünüyor. Lütfen yöneticiyle iletişime geçin.";
  }

  return `Giriş yapılamadı: ${message}`;
}

export function LoginForm({ nextPath }: LoginFormProps) {
  const router = useRouter();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

  const safeNext = sanitizeNextPath(nextPath);

  const handleSubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setError(null);
    setLoading(true);

    try {
      const supabase = createClient();
      const { data, error: signInError } =
        await supabase.auth.signInWithPassword({
          email: email.trim(),
          password,
        });

      if (signInError || !data.user) {
        setError(
          signInError?.message
            ? formatSignInError(signInError.message)
            : "Giriş işlemi tamamlanamadı. Lütfen tekrar deneyin."
        );
        setLoading(false);
        return;
      }

      if (safeNext) {
        if (safeNext.startsWith("/yonetim")) {
          const { data: profil } = await supabase
            .from("profiller")
            .select("rol")
            .eq("id", data.user.id)
            .maybeSingle();

          router.push(profil?.rol === "admin" ? safeNext : "/");
        } else {
          router.push(safeNext);
        }
      } else {
        router.push("/");
      }

      router.refresh();
    } catch {
      setError("Giriş sırasında bir bağlantı hatası oluştu.");
      setLoading(false);
    }
  };

  return (
    <form onSubmit={handleSubmit} className="space-y-5">
      <div>
        <label
          htmlFor="email"
          className="mb-2 block font-mono text-[11px] tracking-[0.16em] text-[#8E929B] uppercase"
        >
          E-posta
        </label>
        <input
          id="email"
          name="email"
          type="email"
          required
          autoComplete="email"
          value={email}
          onChange={(e) => setEmail(e.target.value)}
          placeholder="sair@0217defteri.com"
          className="w-full rounded-lg border border-[#1F242D] bg-[#0B0D10] px-4 py-3 font-mono text-sm text-[#EDE7DB] placeholder:text-[#8E929B]/50 transition-colors focus:border-[#D4A359]/70 focus:outline-none"
        />
      </div>

      <div>
        <label
          htmlFor="password"
          className="mb-2 block font-mono text-[11px] tracking-[0.16em] text-[#8E929B] uppercase"
        >
          Şifre
        </label>
        <input
          id="password"
          name="password"
          type="password"
          required
          autoComplete="current-password"
          value={password}
          onChange={(e) => setPassword(e.target.value)}
          placeholder="••••••••"
          className="w-full rounded-lg border border-[#1F242D] bg-[#0B0D10] px-4 py-3 font-mono text-sm text-[#EDE7DB] placeholder:text-[#8E929B]/50 transition-colors focus:border-[#D4A359]/70 focus:outline-none"
        />
      </div>

      {error && (
        <div
          role="alert"
          className="rounded-lg border border-red-900/60 bg-red-950/35 px-4 py-3 font-mono text-xs leading-relaxed text-red-300"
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
            <span>Giriş Yapılıyor</span>
          </>
        ) : (
          <>
            <Lock className="h-3.5 w-3.5" />
            <span>Giriş Yap</span>
          </>
        )}
      </button>

      <p className="pt-2 text-center font-mono text-xs text-[#8E929B]">
        Henüz hesabınız yok mu?{" "}
        <Link
          href={safeNext ? `/kayit?next=${encodeURIComponent(safeNext)}` : "/kayit"}
          className="text-[#D4A359] transition-colors hover:text-[#EDE7DB]"
        >
          Kayıt Ol
        </Link>
      </p>
    </form>
  );
}
