import { Suspense } from "react";
import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { PoemReader } from "@/components/PoemReader";
import type { WorkshopUser } from "@/components/PoemWorkshop";
import { createClient } from "@/lib/supabase/server";
import type {
  DizeNotu,
  IlhamCagrisi,
  ProfilRol,
  Siir,
  SiirKatki,
} from "@/lib/types";
import { getVersePreview } from "@/lib/utils";

interface PoemPageProps {
  params: Promise<{ slug: string }>;
}

async function getPoemContext(slug: string): Promise<{
  siir: Siir | null;
  currentUser: WorkshopUser | null;
}> {
  const supabase = await createClient();

  const [poemRes, authRes] = await Promise.all([
    supabase.from("siirler").select("*").eq("slug", slug).maybeSingle(),
    supabase.auth.getUser(),
  ]);

  const authUser = authRes.data.user;
  let currentUser: WorkshopUser | null = null;

  if (authUser) {
    const { data: profil } = await supabase
      .from("profiller")
      .select("mahlas, ad_soyad, rol")
      .eq("id", authUser.id)
      .maybeSingle();

    currentUser = {
      id: authUser.id,
      displayName:
        profil?.mahlas?.trim() ||
        profil?.ad_soyad?.trim() ||
        authUser.email?.split("@")[0] ||
        "Okur",
      rol: (profil?.rol as ProfilRol | undefined) ?? "sair",
    };
  }

  if (!poemRes.data) {
    return { siir: null, currentUser };
  }

  const siir = poemRes.data as Siir;

  if (siir.durum !== "yayinda") {
    const isAdmin = currentUser?.rol === "admin";
    const isOwner = Boolean(currentUser && siir.yazar_id === currentUser.id);
    if (!isAdmin && !isOwner) {
      return { siir: null, currentUser };
    }
  }

  return { siir, currentUser };
}

export async function generateMetadata({
  params,
}: PoemPageProps): Promise<Metadata> {
  const { slug } = await params;
  const { siir } = await getPoemContext(slug);

  if (!siir) {
    return {
      title: "Şiir Bulunamadı",
    };
  }

  const preview = getVersePreview(siir.icerik, 3).text.replace(/\n+/g, " / ");

  return {
    title: siir.baslik,
    description: preview,
    openGraph: {
      title: `${siir.baslik} — 02.17 Defteri`,
      description: preview,
      type: "article",
    },
  };
}

async function PoemContent({ params }: PoemPageProps) {
  const { slug } = await params;
  const { siir, currentUser } = await getPoemContext(slug);

  if (!siir) {
    notFound();
  }

  const supabase = await createClient();

  const [katkilarRes, dizeNotlariRes, ilhamRes] = await Promise.all([
    supabase
      .from("siir_katkilari")
      .select("*")
      .eq("siir_id", siir.id)
      .order("created_at", { ascending: false }),
    supabase
      .from("dize_notlari")
      .select("*")
      .eq("siir_id", siir.id)
      .order("created_at", { ascending: false }),
    siir.ilham_id
      ? supabase
          .from("ilham_cagrilari")
          .select("*")
          .eq("id", siir.ilham_id)
          .maybeSingle()
      : Promise.resolve({ data: null }),
  ]);

  const initialKatkilar: SiirKatki[] =
    (katkilarRes.data as SiirKatki[] | null) ?? [];
  const initialDizeNotlari: DizeNotu[] =
    (dizeNotlariRes.data as DizeNotu[] | null) ?? [];
  const linkedIlham = (ilhamRes.data as IlhamCagrisi | null) ?? null;

  if (siir.durum === "yayinda") {
    try {
      await supabase
        .from("siirler")
        .update({ okunma_sayisi: (siir.okunma_sayisi ?? 0) + 1 })
        .eq("id", siir.id);
    } catch {
      // RLS izin vermezse sayfayı etkilemeden devam et
    }
  }

  return (
    <PoemReader
      siir={siir}
      initialKatkilar={initialKatkilar}
      initialDizeNotlari={initialDizeNotlari}
      linkedIlham={linkedIlham}
      currentUser={currentUser}
    />
  );
}

function PoemFallback() {
  return (
    <div className="mx-auto max-w-4xl px-6 py-12 sm:py-16 lg:px-10">
      <div className="mx-auto max-w-3xl rounded-2xl border border-[#1F242D] bg-[#13161C] px-6 py-14 sm:px-14">
        <div className="mx-auto h-3 w-44 rounded bg-[#1F242D]/70" />
        <div className="mx-auto mt-5 h-9 w-64 rounded bg-[#1F242D]/70" />
        <div className="mx-auto mt-10 space-y-3">
          <div className="mx-auto h-4 w-72 max-w-full rounded bg-[#1F242D]/50" />
          <div className="mx-auto h-4 w-60 max-w-full rounded bg-[#1F242D]/50" />
          <div className="mx-auto h-4 w-64 max-w-full rounded bg-[#1F242D]/50" />
        </div>
      </div>
    </div>
  );
}

export default function PoemPage({ params }: PoemPageProps) {
  return (
    <Suspense fallback={<PoemFallback />}>
      <PoemContent params={params} />
    </Suspense>
  );
}
