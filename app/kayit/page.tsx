import { Suspense } from "react";
import type { Metadata } from "next";
import { redirect } from "next/navigation";
import { RegisterForm } from "@/components/RegisterForm";
import { createClient } from "@/lib/supabase/server";

export const metadata: Metadata = {
  title: "Kayıt Ol",
  description:
    "02.17 Defteri amatör şair ve şiir atölyesine mahlasınızla kayıt olun.",
};

interface KayitPageProps {
  searchParams: Promise<{ next?: string }>;
}

async function KayitContent({ searchParams }: KayitPageProps) {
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
    <div className="mx-auto flex min-h-[72vh] max-w-md flex-col justify-center px-6 py-14">
      <div className="rounded-2xl border border-[#1F242D] bg-[#13161C] p-8 sm:p-10">
        <div className="mb-8 text-center">
          <p className="font-mono text-[11px] tracking-[0.26em] text-[#D4A359] uppercase">
            02.17 &middot; Şiir Atölyesi
          </p>
          <h1 className="mt-3 text-2xl font-medium tracking-tight text-[#EDE7DB]">
            Kayıt Ol
          </h1>
          <p className="mt-2 text-sm italic text-[#8E929B]">
            Mahlasınızla katılın; kendi şiirlerinizi gönderin ve atölye
            sohbetlerine dize ekleyin.
          </p>
        </div>

        <RegisterForm nextPath={resolvedParams.next} />
      </div>
    </div>
  );
}

function KayitFallback() {
  return (
    <div className="mx-auto flex min-h-[72vh] max-w-md flex-col justify-center px-6 py-14">
      <div className="h-[460px] rounded-2xl border border-[#1F242D] bg-[#13161C]/70" />
    </div>
  );
}

export default function KayitPage({ searchParams }: KayitPageProps) {
  return (
    <Suspense fallback={<KayitFallback />}>
      <KayitContent searchParams={searchParams} />
    </Suspense>
  );
}
