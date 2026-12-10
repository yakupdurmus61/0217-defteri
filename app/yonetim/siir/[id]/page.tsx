import { Suspense } from "react";
import type { Metadata } from "next";
import { notFound, redirect } from "next/navigation";
import { AdminPoemEditor } from "@/components/AdminPoemEditor";
import { createClient } from "@/lib/supabase/server";
import type { IlhamCagrisi, Profil, Siir } from "@/lib/types";

export const metadata: Metadata = {
  title: "Şiiri Düzenle",
  description: "02.17 Defteri şiir düzenleme sayfası.",
};

interface EditPoemPageProps {
  params: Promise<{ id: string }>;
}

async function EditPoemContent({ params }: EditPoemPageProps) {
  const [{ id }, supabase] = await Promise.all([params, createClient()]);

  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) {
    redirect(`/giris?next=${encodeURIComponent(`/yonetim/siir/${id}`)}`);
  }

  const [profilRes, poemRes, ilhamRes] = await Promise.all([
    supabase.from("profiller").select("*").eq("id", user.id).maybeSingle(),
    supabase.from("siirler").select("*").eq("id", id).maybeSingle(),
    supabase
      .from("ilham_cagrilari")
      .select("*")
      .order("aktif", { ascending: false })
      .order("created_at", { ascending: false }),
  ]);

  const adminProfil = profilRes.data as Profil | null;

  if (!adminProfil || adminProfil.rol !== "admin") {
    redirect("/siir-gonder");
  }

  const siir = poemRes.data as Siir | null;
  if (!siir) {
    notFound();
  }

  const ilhamlar = (ilhamRes.data as IlhamCagrisi[] | null) ?? [];

  return (
    <AdminPoemEditor
      adminProfil={adminProfil}
      initialSiir={siir}
      ilhamlar={ilhamlar}
    />
  );
}

function EditorFallback() {
  return (
    <div className="mx-auto max-w-4xl px-6 py-12">
      <div className="h-[600px] rounded-2xl border border-[#1F242D] bg-[#13161C]/70" />
    </div>
  );
}

export default function EditPoemPage({ params }: EditPoemPageProps) {
  return (
    <Suspense fallback={<EditorFallback />}>
      <EditPoemContent params={params} />
    </Suspense>
  );
}
