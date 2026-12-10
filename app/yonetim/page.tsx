import { Suspense } from "react";
import type { Metadata } from "next";
import { redirect } from "next/navigation";
import { AdminPanel } from "@/components/AdminPanel";
import { createClient } from "@/lib/supabase/server";
import type { IlhamCagrisi, Profil, Siir, UstaSiir } from "@/lib/types";

export const metadata: Metadata = {
  title: "Yönetim Paneli",
  description:
    "02.17 Defteri yönetici paneli: kişisel şiirler, onaylar, usta seçkileri ve ilham çağrıları.",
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

  const [siirlerRes, ustaRes, ilhamRes] = await Promise.all([
    supabase
      .from("siirler")
      .select("*")
      .order("created_at", { ascending: false }),
    supabase
      .from("usta_siirler")
      .select("*")
      .order("sira_no", { ascending: true, nullsFirst: false })
      .order("created_at", { ascending: true }),
    supabase
      .from("ilham_cagrilari")
      .select("*")
      .order("aktif", { ascending: false })
      .order("created_at", { ascending: false }),
  ]);

  const initialSiirler: Siir[] = (siirlerRes.data as Siir[] | null) ?? [];
  const initialUstaSiirler: UstaSiir[] =
    (ustaRes.data as UstaSiir[] | null) ?? [];
  const initialIlhamlar: IlhamCagrisi[] =
    (ilhamRes.data as IlhamCagrisi[] | null) ?? [];

  return (
    <AdminPanel
      adminProfil={adminProfil}
      userEmail={user.email ?? ""}
      initialSiirler={initialSiirler}
      initialUstaSiirler={initialUstaSiirler}
      initialIlhamlar={initialIlhamlar}
    />
  );
}

function YonetimFallback() {
  return (
    <div className="mx-auto max-w-7xl px-6 py-12 lg:px-10">
      <div className="grid grid-cols-1 gap-8 lg:grid-cols-12">
        <div className="h-[420px] rounded-2xl border border-[#1F242D] bg-[#13161C]/70 lg:col-span-3" />
        <div className="grid grid-cols-1 gap-5 md:grid-cols-2 lg:col-span-9">
          {[0, 1, 2, 3].map((i) => (
            <div
              key={i}
              className="h-44 rounded-xl border border-[#1F242D] bg-[#13161C]/70"
            />
          ))}
        </div>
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
