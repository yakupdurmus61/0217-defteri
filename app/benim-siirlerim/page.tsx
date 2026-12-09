import { Suspense } from "react";
import type { Metadata } from "next";
import { PoemCollectionView } from "@/components/PoemCollectionView";
import { createClient } from "@/lib/supabase/server";
import type { Siir } from "@/lib/types";

export const metadata: Metadata = {
  title: "Şiirlerim",
  description: "02.17 Defteri kurucusunun gece yarısı kaleme aldığı şiirler.",
};

async function BenimSiirlerimContent() {
  const supabase = await createClient();

  const { data } = await supabase
    .from("siirler")
    .select("*")
    .eq("tur", "benim")
    .eq("durum", "yayinda")
    .order("created_at", { ascending: false });

  const siirler: Siir[] = (data as Siir[] | null) ?? [];
  const featuredSiir = siirler.find((item) => item.one_cikan) ?? null;

  return (
    <PoemCollectionView
      siirler={siirler}
      featuredSiir={featuredSiir}
      eyebrow="02.17 Defteri · Kişisel Seçki"
      title="Şiirlerim"
      subtitle="Şehrin sustuğu, masadaki kehribar lambanın kâğıda eğildiği saatlerde düşülen kişisel dizeler."
      emptyTitle="Defterin bu bölümü henüz mürekkep bekliyor."
      emptySubtitle="İlk şiirler yayımlandığında burada listelenecek."
    />
  );
}

function CollectionFallback() {
  return (
    <div className="mx-auto max-w-7xl px-6 pb-14 pt-12 lg:px-10">
      <div className="mb-12 h-32 rounded-xl border border-[#1F242D] bg-[#13161C]/70" />
      <div className="grid grid-cols-1 gap-6 md:grid-cols-2 lg:grid-cols-3">
        {[0, 1, 2, 3, 4, 5].map((i) => (
          <div
            key={i}
            className="h-56 rounded-xl border border-[#1F242D] bg-[#13161C]/70"
          />
        ))}
      </div>
    </div>
  );
}

export default function BenimSiirlerimPage() {
  return (
    <Suspense fallback={<CollectionFallback />}>
      <BenimSiirlerimContent />
    </Suspense>
  );
}
