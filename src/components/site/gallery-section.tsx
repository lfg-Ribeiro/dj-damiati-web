import { Gallery } from "@/components/site/gallery";
import { SectionHeading } from "@/components/site/section-heading";
import { site } from "@/components/site/styles";
import type { PublicMedia } from "@/lib/public-data";

export function GallerySection({ items }: { items: PublicMedia[] }) {
  return (
    <section id="midia" aria-labelledby="midia-title" className="border-t border-line bg-surface/30 py-24 sm:py-32">
      <div className={site.container}>
        <SectionHeading id="midia-title" eyebrow="Fotos & vídeos" title="A pista em movimento" description="Registros de shows recentes. Toque para ampliar ou assistir." />
        <Gallery items={items} />
      </div>
    </section>
  );
}
