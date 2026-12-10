import { Suspense } from "react";
import type { Metadata } from "next";
import { redirect } from "next/navigation";
import { AdminPoemEditor } from "@/components/AdminPoemEditor";
import { createClient } from "@/lib/supabase/server";
import type { IlhamCagrisi, Profil } from "@/lib/types";

export const metadata: Metadata = {
  title: "Yeni Şiir Ekle",
  description: "02.17 Defteri yeni şiir oluşturma sayfası.",
};

async function YeniSiirContent() {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) {
    redirect("/giris?next=/yonetim/siir/yeni");
  }

  const [profilRes, ilhamRes] = await Promise.all([
    supabase.from("profiller").select("*").eq("id", user.id).maybeSingle(),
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

  const ilhamlar = (ilhamRes.data as IlhamCagrisi[] | null) ?? [];

  return <AdminPoemEditor adminProfil={adminProfil} ilhamlar={ilhamlar} />;
}

function EditorFallback() {
  return (
    <div className="mx-auto max-w-4xl px-6 py-12">
      <div className="h-[600px] rounded-2xl border border-[#1F242D] bg-[#13161C]/70" />
    </div>
  );
}

export default function YeniSiirPage() {
  return (
    <Suspense fallback={<EditorFallback />}>
      <YeniSiirContent />
    </Suspense>
  );
}
