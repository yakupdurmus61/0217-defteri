import { Suspense } from "react";
import type { Metadata } from "next";
import { redirect } from "next/navigation";
import { SubmitPoemPanel } from "@/components/SubmitPoemPanel";
import { createClient } from "@/lib/supabase/server";
import type { IlhamCagrisi, Profil, Siir } from "@/lib/types";

export const metadata: Metadata = {
  title: "Şiir Gönder",
  description:
    "Dizelerde Yeni Kaybolanlar için 02.17 Defteri şiir gönderim ve takip odası.",
};

interface SiirGonderPageProps {
  searchParams: Promise<{ ilham?: string }>;
}

async function SiirGonderContent({ searchParams }: SiirGonderPageProps) {
  const [supabase, resolvedParams] = await Promise.all([
    createClient(),
    searchParams,
  ]);

  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) {
    const nextUrl = resolvedParams.ilham
      ? `/siir-gonder?ilham=${encodeURIComponent(resolvedParams.ilham)}`
      : "/siir-gonder";
    redirect(`/giris?next=${encodeURIComponent(nextUrl)}`);
  }

  const [profilRes, siirlerRes, ilhamRes] = await Promise.all([
    supabase.from("profiller").select("*").eq("id", user.id).maybeSingle(),
    supabase
      .from("siirler")
      .select("*")
      .eq("yazar_id", user.id)
      .order("created_at", { ascending: false }),
    supabase
      .from("ilham_cagrilari")
      .select("*")
      .order("aktif", { ascending: false })
      .order("created_at", { ascending: false }),
  ]);

  const meta = user.user_metadata ?? {};
  const profil: Profil = (profilRes.data as Profil | null) ?? {
    id: user.id,
    ad_soyad: (meta.ad_soyad as string | undefined) ?? user.email ?? "Şair",
    mahlas:
      (meta.mahlas as string | undefined) ??
      (meta.ad_soyad as string | undefined) ??
      user.email?.split("@")[0] ??
      "Şair",
    biyografi: null,
    rol: "sair",
  };

  const initialSiirler: Siir[] = (siirlerRes.data as Siir[] | null) ?? [];
  const ilhamlar: IlhamCagrisi[] =
    (ilhamRes.data as IlhamCagrisi[] | null) ?? [];

  const preselectedIlhamId =
    resolvedParams.ilham &&
    ilhamlar.some((item) => item.id === resolvedParams.ilham)
      ? resolvedParams.ilham
      : null;

  return (
    <SubmitPoemPanel
      profil={profil}
      initialSiirler={initialSiirler}
      ilhamlar={ilhamlar}
      preselectedIlhamId={preselectedIlhamId}
    />
  );
}

function SiirGonderFallback() {
  return (
    <div className="mx-auto max-w-4xl px-6 py-12">
      <div className="mb-8 h-24 rounded-xl border border-[#1F242D] bg-[#13161C]/70" />
      <div className="h-[460px] rounded-2xl border border-[#1F242D] bg-[#13161C]/70" />
    </div>
  );
}

export default function SiirGonderPage({ searchParams }: SiirGonderPageProps) {
  return (
    <Suspense fallback={<SiirGonderFallback />}>
      <SiirGonderContent searchParams={searchParams} />
    </Suspense>
  );
}
