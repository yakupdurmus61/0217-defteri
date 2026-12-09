import { Suspense } from "react";
import type { Metadata } from "next";
import { redirect } from "next/navigation";
import { AdminPoemEditor } from "@/components/AdminPoemEditor";
import { createClient } from "@/lib/supabase/server";
import type { Profil } from "@/lib/types";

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

  const { data: profilData } = await supabase
    .from("profiller")
    .select("*")
    .eq("id", user.id)
    .maybeSingle();

  const adminProfil = profilData as Profil | null;

  if (!adminProfil || adminProfil.rol !== "admin") {
    redirect("/siir-gonder");
  }

  return <AdminPoemEditor adminProfil={adminProfil} />;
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
