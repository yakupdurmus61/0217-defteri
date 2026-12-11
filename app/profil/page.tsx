import { Suspense } from "react";
import type { Metadata } from "next";
import { redirect } from "next/navigation";
import {
  PoetProfilePanel,
  type DizeNotuWithPoem,
  type JoinedPoemRef,
  type SiirKatkiWithPoem,
} from "@/components/PoetProfilePanel";
import { createClient } from "@/lib/supabase/server";
import type { Profil, Siir, SiirDurum } from "@/lib/types";

export const metadata: Metadata = {
  title: "Şair Köşem",
  description:
    "02.17 Defteri kişisel şair profiliniz, gönderdiğiniz şiirler, dize notlarınız ve atölye katkılarınız.",
};

interface ProfilPageProps {
  searchParams: Promise<{ durum?: string }>;
}

function normalizeJoinedPoem(raw: unknown): JoinedPoemRef | null {
  if (!raw) return null;
  if (Array.isArray(raw)) {
    return (raw[0] as JoinedPoemRef | undefined) ?? null;
  }
  return raw as JoinedPoemRef;
}

async function ProfilContent({ searchParams }: ProfilPageProps) {
  const [supabase, resolvedParams] = await Promise.all([
    createClient(),
    searchParams,
  ]);

  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) {
    redirect("/giris?next=/profil");
  }

  const [profilRes, siirlerRes, dizeNotlariRes, katkilarRes] =
    await Promise.all([
      supabase.from("profiller").select("*").eq("id", user.id).maybeSingle(),
      supabase
        .from("siirler")
        .select("*")
        .eq("yazar_id", user.id)
        .order("created_at", { ascending: false }),
      supabase
        .from("dize_notlari")
        .select("*, siirler(baslik, slug, yazar_adi, icerik)")
        .eq("kullanici_id", user.id)
        .order("created_at", { ascending: false }),
      supabase
        .from("siir_katkilari")
        .select("*, siirler(baslik, slug, yazar_adi)")
        .eq("kullanici_id", user.id)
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
    created_at: user.created_at,
  };

  const initialSiirler: Siir[] = (siirlerRes.data as Siir[] | null) ?? [];

  const initialDizeNotlari: DizeNotuWithPoem[] = (
    (dizeNotlariRes.data as Array<Record<string, unknown>> | null) ?? []
  ).map((row) => ({
    id: String(row.id),
    siir_id: String(row.siir_id),
    dize_no: Number(row.dize_no),
    secili_dize: (row.secili_dize as string | null | undefined) ?? null,
    kullanici_id: String(row.kullanici_id),
    yazar_gorunen_ad: String(row.yazar_gorunen_ad),
    not_turu: String(row.not_turu),
    yorum: String(row.yorum),
    created_at: String(row.created_at),
    siir: normalizeJoinedPoem(row.siirler),
  }));

  const initialKatkilar: SiirKatkiWithPoem[] = (
    (katkilarRes.data as Array<Record<string, unknown>> | null) ?? []
  ).map((row) => ({
    id: String(row.id),
    siir_id: String(row.siir_id),
    kullanici_id: String(row.kullanici_id),
    yazar_gorunen_ad: String(row.yazar_gorunen_ad),
    katki_turu: row.katki_turu as SiirKatkiWithPoem["katki_turu"],
    devam_dizeleri: (row.devam_dizeleri as string | null | undefined) ?? null,
    begeni_notu: (row.begeni_notu as string | null | undefined) ?? null,
    eksik_notu: (row.eksik_notu as string | null | undefined) ?? null,
    created_at: String(row.created_at),
    siir: normalizeJoinedPoem(row.siirler),
  }));

  const validFilters: Array<"tumu" | SiirDurum> = [
    "tumu",
    "yayinda",
    "onay_bekliyor",
    "taslak",
  ];
  const initialStatusFilter = validFilters.includes(
    resolvedParams.durum as "tumu" | SiirDurum
  )
    ? (resolvedParams.durum as "tumu" | SiirDurum)
    : "tumu";

  return (
    <PoetProfilePanel
      initialProfil={profil}
      userEmail={user.email ?? ""}
      initialSiirler={initialSiirler}
      initialDizeNotlari={initialDizeNotlari}
      initialKatkilar={initialKatkilar}
      initialStatusFilter={initialStatusFilter}
    />
  );
}

function ProfilFallback() {
  return (
    <div className="mx-auto max-w-7xl px-6 py-12 lg:px-10">
      <div className="mb-9 h-20 rounded-xl border border-[#1F242D] bg-[#13161C]/70" />
      <div className="grid grid-cols-1 gap-8 lg:grid-cols-12">
        <div className="h-[460px] rounded-2xl border border-[#1F242D] bg-[#13161C]/70 lg:col-span-4" />
        <div className="space-y-4 lg:col-span-8">
          <div className="h-14 rounded-xl border border-[#1F242D] bg-[#13161C]/70" />
          <div className="grid grid-cols-1 gap-5 md:grid-cols-2">
            <div className="h-48 rounded-xl border border-[#1F242D] bg-[#13161C]/70" />
            <div className="h-48 rounded-xl border border-[#1F242D] bg-[#13161C]/70" />
          </div>
        </div>
      </div>
    </div>
  );
}

export default function ProfilPage({ searchParams }: ProfilPageProps) {
  return (
    <Suspense fallback={<ProfilFallback />}>
      <ProfilContent searchParams={searchParams} />
    </Suspense>
  );
}
