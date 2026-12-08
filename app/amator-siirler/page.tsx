import { Suspense } from "react";
import type { Metadata } from "next";
import { PoemCollectionView } from "@/components/PoemCollectionView";
import { createClient } from "@/lib/supabase/server";
import type { Siir } from "@/lib/types";

export const metadata: Metadata = {
  title: "Dizelerde Yeni Kaybolanlar",
  description:
    "02.17 Defteri dizelerde yeni kaybolanların şiirleri ve açık edebiyat atölyesi.",
};

async function AmatorSiirlerContent() {
  const supabase = await createClient();

  const { data } = await supabase
    .from("siirler")
    .select("*")
    .eq("tur", "amator")
    .eq("durum", "yayinda")
    .order("created_at", { ascending: false });

  const siirler: Siir[] = (data as Siir[] | null) ?? [];

  return (
    <PoemCollectionView
      siirler={siirler}
      eyebrow="02.17 Atölyesi · Açık Sahne"
      title="Dizelerde Yeni Kaybolanlar"
      subtitle="Genç ve amatör kalemlerin mahlaslarıyla yayımladığı şiirler. Her şiirin altında okur katkıları ve atölye notları sizi bekliyor."
      showAuthor
      showInviteBanner
      emptyTitle="Dizelerde yeni kaybolanlar köşesinin ilk sayfası henüz boş."
      emptySubtitle="Yukarıdaki çağrıdan ilk şiirini gönderen sen olabilirsin."
    />
  );
}

function CollectionFallback() {
  return (
    <div className="mx-auto max-w-4xl px-6 pb-10 pt-14">
      <div className="mb-12 h-40 rounded-xl border border-[#1F242D] bg-[#13161C]/70" />
      <div className="space-y-5">
        {[0, 1, 2].map((i) => (
          <div
            key={i}
            className="h-44 rounded-xl border border-[#1F242D] bg-[#13161C]/70"
          />
        ))}
      </div>
    </div>
  );
}

export default function AmatorSiirlerPage() {
  return (
    <Suspense fallback={<CollectionFallback />}>
      <AmatorSiirlerContent />
    </Suspense>
  );
}
