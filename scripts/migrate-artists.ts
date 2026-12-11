/**
 * Migra os nomes de SiteSettings.featuredArtists para a tabela FeaturedArtist
 * (ordem 1, 2, 3…, todos visíveis). Só age se a tabela estiver vazia: pode rodar
 * quantas vezes quiser sem duplicar nada.
 *
 *   npx tsx --env-file=.env scripts/migrate-artists.ts
 */
import { prisma } from "../src/lib/prisma";

async function main() {
  const existing = await prisma.featuredArtist.count();
  if (existing > 0) {
    console.log(`Nada a fazer: a tabela FeaturedArtist já tem ${existing} artista(s).`);
    return;
  }

  const settings = await prisma.siteSettings.findUnique({
    where: { id: "default" },
    select: { featuredArtists: true },
  });

  const seen = new Set<string>();
  const names = (settings?.featuredArtists ?? [])
    .map((name) => name.trim())
    .filter((name) => {
      const key = name.toLocaleLowerCase("pt-BR");
      if (!name || seen.has(key)) return false;
      seen.add(key);
      return true;
    });

  if (names.length === 0) {
    console.log("Nenhum artista em SiteSettings.featuredArtists para migrar.");
    return;
  }

  await prisma.featuredArtist.createMany({
    data: names.map((name, index) => ({ name, displayOrder: index + 1, active: true })),
  });
  console.log(`${names.length} artista(s) migrado(s): ${names.join(", ")}.`);
}

main()
  .catch((error: unknown) => {
    console.error("Falha na migração:", error instanceof Error ? error.message : error);
    process.exitCode = 1;
  })
  .finally(() => prisma.$disconnect());
