import type { Metadata } from "next";
import Link from "next/link";
import { ArrowLeft } from "lucide-react";

export const metadata: Metadata = {
  title: "Manifesto",
  description:
    "Neden 02.17? Gecenin en duru saatinde yazılan şiirlerin ve bu dijital defterin manifestosu.",
};

export default function ManifestoPage() {
  return (
    <div className="mx-auto max-w-3xl px-6 py-14 sm:py-20">
      <div className="mb-10">
        <Link
          href="/"
          className="inline-flex items-center gap-2 font-mono text-xs tracking-wider text-[#8E929B] transition-colors hover:text-[#EDE7DB]"
        >
          <ArrowLeft className="h-3.5 w-3.5" />
          <span>Deftere Dön</span>
        </Link>
      </div>

      <article className="rounded-2xl border border-[#1F242D] bg-[#13161C] px-7 py-10 sm:px-14 sm:py-16">
        <header className="border-b border-[#1F242D] pb-8">
          <p className="font-mono text-[11px] tracking-[0.26em] text-[#D4A359] uppercase">
            Manifesto &middot; 02.17
          </p>
          <h1 className="mt-4 text-3xl font-medium tracking-tight text-[#EDE7DB] sm:text-4xl">
            Neden 02.17?
          </h1>
          <p className="mt-3 text-base italic text-[#8E929B]">
            Gündüzün aceleciliği ile sabahın telaşı arasında unutulmuş bir
            aralık üzerine.
          </p>
        </header>

        <div className="mt-10 space-y-6 text-base leading-[1.95] text-[#EDE7DB]/90 sm:text-[17px]">
          <p>
            Gece yarısı henüz bitmemiş bir günün kalabalığını taşır; pencereler
            hâlâ açıktır, sokaklardan son ayak sesleri geçer, zihin gün içinde
            kuramadığı cümlelerin provasını yapar. Saat ikiyi biraz geçtiğinde
            ise başka bir eşik başlar. Şehir artık açıklama beklemez. Kimse
            acele etmez, hiçbir bildirim haklı çıkmaya çalışmaz.
          </p>

          <p>
            <span className="font-mono text-sm text-[#D4A359]">02.17</span>,
            tam olarak o eşiğin adıdır. Ne gece yarısı kadar dramatik, ne de
            sabahın beşi kadar yorgun. Masadaki küçük kehribar lambanın altında
            sadece kâğıt, mürekkep ve insanın kendine sakladığı cümleler kalır.
            İnsanın süslemeden, gösterişe kaçmadan, yalnızca gerçekten duymak
            istediği sesi dinlediği saattir.
          </p>

          <blockquote className="my-8 border-l-2 border-[#D4A359] py-1 pl-6 italic text-[#EDE7DB]">
            “Bazı dizeler gündüz ışığında fazla yüksek sesli kalır; ancak gece
            sustuğunda kendi ağırlığını bulur.”
          </blockquote>

          <p>
            Bu defter; beğeni sayaçlarının, gürültülü akışların ve hızla
            tüketilen satırların dışında durmak için kuruldu. Burada her şiir
            bir saat damgasıyla, bir tarihle ve bazen küçük bir mekân iziyle
            saklanır. Tıpkı yıllar sonra raftan indirilen bir defterin kenarına
            kurşun kalemle düşülmüş notlar gibi.
          </p>

          <p>
            Okurken acele etmeyin. İsterseniz sağ üstteki{" "}
            <span className="text-[#D4A359]">Odak Modu</span>nu açın, kenardaki
            her şeyi kapatın ve yalnızca dizelerle baş başa kalın. Çünkü şiir,
            en çok kendisine sessizlik açıldığında konuşur.
          </p>
        </div>

        <footer className="mt-12 flex flex-wrap items-center justify-between gap-4 border-t border-[#1F242D] pt-7">
          <span className="font-mono text-xs tracking-[0.18em] text-[#8E929B]">
            — 02.17 DEFTERİ
          </span>
          <Link
            href="/"
            className="font-mono text-xs tracking-wider text-[#D4A359] transition-colors hover:text-[#EDE7DB]"
          >
            Şiirlere Git &rarr;
          </Link>
        </footer>
      </article>
    </div>
  );
}
