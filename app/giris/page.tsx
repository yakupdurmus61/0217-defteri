import { Suspense } from "react";
import type { Metadata } from "next";
import { redirect } from "next/navigation";
import { LoginForm } from "@/components/LoginForm";
import { createClient } from "@/lib/supabase/server";

export const metadata: Metadata = {
  title: "Giriş Yap",
  description: "02.17 Defteri şair ve okur giriş ekranı.",
};

interface GirisPageProps {
  searchParams: Promise<{ next?: string }>;
}

async function GirisContent({ searchParams }: GirisPageProps) {
  const [supabase, resolvedParams] = await Promise.all([
    createClient(),
    searchParams,
  ]);

  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (user) {
    const { data: profil } = await supabase
      .from("profiller")
      .select("rol")
      .eq("id", user.id)
      .maybeSingle();

    redirect(profil?.rol === "admin" ? "/yonetim" : "/siir-gonder");
  }

  return (
    <div className="mx-auto flex min-h-[70vh] max-w-md flex-col justify-center px-6 py-16">
      <div className="rounded-2xl border border-[#1F242D] bg-[#13161C] p-8 sm:p-10">
        <div className="mb-8 text-center">
          <p className="font-mono text-[11px] tracking-[0.26em] text-[#D4A359] uppercase">
            02.17 &middot; Defter Girişi
          </p>
          <h1 className="mt-3 text-2xl font-medium tracking-tight text-[#EDE7DB]">
            Giriş Yap
          </h1>
          <p className="mt-2 text-sm italic text-[#8E929B]">
            Şiir göndermek veya atölyeye katkıda bulunmak için oturum açın.
          </p>
        </div>

        <LoginForm nextPath={resolvedParams.next} />
      </div>
    </div>
  );
}

function GirisFallback() {
  return (
    <div className="mx-auto flex min-h-[70vh] max-w-md flex-col justify-center px-6 py-16">
      <div className="h-96 rounded-2xl border border-[#1F242D] bg-[#13161C]/70" />
    </div>
  );
}

export default function GirisPage({ searchParams }: GirisPageProps) {
  return (
    <Suspense fallback={<GirisFallback />}>
      <GirisContent searchParams={searchParams} />
    </Suspense>
  );
}
