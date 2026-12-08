import { Suspense } from "react";
import type { Metadata } from "next";
import { PoemCollectionView } from "@/components/PoemCollectionView";
import { createClient } from "@/lib/supabase/server";
import type { Siir } from "@/lib/types";

export const metadata: Metadata = {
  title: "Benim Şiirlerim",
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
      title="Benim Şiirlerim"
      subtitle="Şehrin sustuğu, masadaki kehribar lambanın kâğıda eğildiği saatlerde düşülen kişisel dizeler."
      emptyTitle="Defterin bu bölümü henüz mürekkep bekliyor."
      emptySubtitle="İlk şiirler yayımlandığında burada listelenecek."
    />
  );
}

function CollectionFallback() {
  return (
    <div className="mx-auto max-w-4xl px-6 pb-10 pt-14">
      <div className="mb-12 h-36 rounded-xl border border-[#1F242D] bg-[#13161C]/70" />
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

export default function BenimSiirlerimPage() {
  return (
    <Suspense fallback={<CollectionFallback />}>
      <BenimSiirlerimContent />
    </Suspense>
  );
}
