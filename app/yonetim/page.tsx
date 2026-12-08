import { Suspense } from "react";
import type { Metadata } from "next";
import { redirect } from "next/navigation";
import { AdminPanel } from "@/components/AdminPanel";
import { createClient } from "@/lib/supabase/server";
import type { Profil, Siir, UstaSiir } from "@/lib/types";

export const metadata: Metadata = {
  title: "Yönetim Paneli",
  description:
    "02.17 Defteri yönetici paneli: kişisel şiirler, amatör şair onayları ve usta seçkileri.",
};

async function YonetimContent() {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) {
    redirect("/giris?next=/yonetim");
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

  const [siirlerRes, ustaRes] = await Promise.all([
    supabase
      .from("siirler")
      .select("*")
      .order("created_at", { ascending: false }),
    supabase
      .from("usta_siirler")
      .select("*")
      .order("sira_no", { ascending: true, nullsFirst: false })
      .order("created_at", { ascending: true }),
  ]);

  const initialSiirler: Siir[] = (siirlerRes.data as Siir[] | null) ?? [];
  const initialUstaSiirler: UstaSiir[] =
    (ustaRes.data as UstaSiir[] | null) ?? [];

  return (
    <AdminPanel
      adminProfil={adminProfil}
      userEmail={user.email ?? ""}
      initialSiirler={initialSiirler}
      initialUstaSiirler={initialUstaSiirler}
    />
  );
}

function YonetimFallback() {
  return (
    <div className="mx-auto max-w-6xl px-6 py-12">
      <div className="mb-8 h-24 rounded-xl border border-[#1F242D] bg-[#13161C]/70" />
      <div className="space-y-4">
        {[0, 1, 2].map((i) => (
          <div
            key={i}
            className="h-28 rounded-xl border border-[#1F242D] bg-[#13161C]/70"
          />
        ))}
      </div>
    </div>
  );
}

export default function YonetimPage() {
  return (
    <Suspense fallback={<YonetimFallback />}>
      <YonetimContent />
    </Suspense>
  );
}
