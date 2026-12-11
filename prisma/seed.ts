import type { Prisma } from "@prisma/client";
import { hash } from "bcryptjs";
import { z } from "zod";

import { prisma } from "../src/lib/prisma";

const BCRYPT_ROUNDS = 12;

const adminEnvSchema = z.object({
  ADMIN_NAME: z.string({ error: "não definida" }).trim().min(1, "está vazia"),
  ADMIN_EMAIL: z
    .string({ error: "não definida" })
    .trim()
    .toLowerCase()
    .pipe(z.email("não é um e-mail válido")),
  ADMIN_PASSWORD: z
    .string({ error: "não definida" })
    .min(8, "precisa ter ao menos 8 caracteres")
    .refine((value) => Buffer.byteLength(value) <= 72, "passa de 72 bytes, o limite do bcrypt"),
});

const siteSettings: Prisma.SiteSettingsCreateInput = {
  id: "default",
  artistName: "DJ Damiati",
  tagline: "Open Format • Funk • Energia Máxima na Pista",
  bioShort:
    "DJ Open Format com forte presença no cenário universitário e repertório versátil para grandes eventos.",
  bioFull:
    "DJ Open Format pronto para entregar o melhor desempenho nos palcos, com repertório sempre atualizado para diversos públicos. Com forte atuação no cenário universitário — cervejadas, jogos e festas atléticas — já dividiu palco com grandes nomes como MC Pedrinho, MC Livinho, DJ Arana, MC Bin Laden, MC Rick, DJ Glen e Mu540. Versatilidade técnica para transformar desde festas universitárias até casamentos, eventos corporativos e pistas eletrônicas em experiências inesquecíveis.",
  whatsappNumber: "5545998558106",
  whatsappDefaultMessage:
    "Olá! Vim pelo site oficial do DJ Damiati e gostaria de consultar disponibilidade e orçamento para um evento.",
  instagramUrl: "https://instagram.com/dj.damiati",
  baseCity: "Foz do Iguaçu / Oeste do PR",
  featuredArtists: [
    "MC Pedrinho",
    "MC Livinho",
    "DJ Arana",
    "MC Bin Laden",
    "MC Rick",
    "DJ Glen",
    "Mu540",
    "Bruxo",
    "GPZL",
    "Jacaré",
    "Paiva",
  ],
  seoTitle: "DJ Damiati | Open Format e Funk em Foz do Iguaçu e Oeste do PR",
  seoDescription:
    "DJ Open Format para festas universitárias, casamentos, eventos corporativos e clubs em Foz do Iguaçu e região. Consulte disponibilidade pelo WhatsApp.",
};

const servicePackages: Prisma.ServicePackageCreateInput[] = [
  {
    title: "Festas Universitárias & Atléticas",
    slug: "festas-universitarias-atleticas",
    subtitle: "Cervejadas, jogos e festas de atlética",
    description:
      "Set de alta energia para o público universitário, com funk e hits do momento lidos em tempo real na pista.",
    musicalStyles: ["Funk", "Open Format", "Hip-Hop", "Sertanejo", "Eletrônico"],
    durationInfo: "Duração definida conforme o line-up e o horário do evento.",
    equipmentInfo: "Necessidades de som e cabine alinhadas com a produção.",
    customWhatsappMessage:
      "Olá! Vim pelo site do DJ Damiati e quero um orçamento para uma festa universitária.",
    displayOrder: 1,
  },
  {
    title: "Casamentos & Formaturas",
    slug: "casamentos-formaturas",
    subtitle: "A trilha certa para cada momento da festa",
    description:
      "Repertório montado com os anfitriões, da recepção à pista cheia, para agradar todas as idades.",
    musicalStyles: ["Open Format", "Pop", "Flashback", "Sertanejo", "Funk"],
    durationInfo: "Duração definida conforme o cronograma da festa.",
    equipmentInfo: "Estrutura de som e luz sob consulta, conforme o espaço.",
    customWhatsappMessage:
      "Olá! Vim pelo site do DJ Damiati e quero um orçamento para um casamento ou formatura.",
    displayOrder: 2,
  },
  {
    title: "Eventos Corporativos & Confraternizações",
    slug: "eventos-corporativos-confraternizacoes",
    subtitle: "Música na medida para a sua empresa",
    description:
      "Do ambiente de recepção à celebração da equipe, com repertório adequado ao público e à marca.",
    musicalStyles: ["Open Format", "Lounge", "Pop", "Flashback", "House"],
    durationInfo: "Duração definida conforme a programação do evento.",
    equipmentInfo: "Estrutura de som e luz sob consulta, conforme o espaço.",
    customWhatsappMessage:
      "Olá! Vim pelo site do DJ Damiati e quero um orçamento para um evento corporativo.",
    displayOrder: 3,
  },
  {
    title: "Clubs & Sets Eletrônicos",
    slug: "clubs-sets-eletronicos",
    subtitle: "Sets para clubs, festivais e pistas eletrônicas",
    description:
      "Construção de pista com transições precisas e seleção voltada ao público e à proposta da casa.",
    musicalStyles: ["House", "Tech House", "Funk", "Bass"],
    durationInfo: "Duração definida conforme o line-up da noite.",
    equipmentInfo: "Necessidades de som e cabine alinhadas com a casa.",
    customWhatsappMessage:
      "Olá! Vim pelo site do DJ Damiati e quero consultar uma data para club ou festival.",
    displayOrder: 4,
  },
];

/** Daqui a `days` dias, às 12:00 UTC (ver comentário em Event.eventDate no schema). */
function daysFromNow(days: number): Date {
  const date = new Date();
  date.setUTCDate(date.getUTCDate() + days);
  date.setUTCHours(12, 0, 0, 0);
  return date;
}

const events: (Prisma.EventCreateInput & { id: string })[] = [
  {
    id: "seed-event-universitario",
    title: "Cervejada Universitária (exemplo)",
    eventDate: daysFromNow(30),
    startTime: "16:00",
    city: "Foz do Iguaçu",
    state: "PR",
    category: "UNIVERSITARIO",
    visibility: "PUBLIC",
    featured: true,
  },
  {
    id: "seed-event-eletronico",
    title: "Noite Eletrônica (exemplo)",
    eventDate: daysFromNow(45),
    startTime: "23:00",
    city: "Cascavel",
    state: "PR",
    category: "ELETRONICO",
    visibility: "PUBLIC",
  },
  {
    id: "seed-event-privado",
    title: "Data reservada (exemplo)",
    eventDate: daysFromNow(60),
    city: "Foz do Iguaçu",
    state: "PR",
    category: "CASAMENTO",
    visibility: "PRIVATE_BLOCKED",
  },
];

async function seedAdmin() {
  const parsed = adminEnvSchema.safeParse(process.env);
  if (!parsed.success) {
    const problems = parsed.error.issues.map((issue) => `  ${issue.path.join(".")} ${issue.message}`);
    throw new Error(`Corrija o arquivo .env:\n${problems.join("\n")}`);
  }
  const { ADMIN_NAME, ADMIN_EMAIL, ADMIN_PASSWORD } = parsed.data;

  const existing = await prisma.user.findUnique({ where: { email: ADMIN_EMAIL } });
  if (existing) {
    console.log(`Usuário ${ADMIN_EMAIL} já existe; senha mantida.`);
    return;
  }

  await prisma.user.create({
    data: {
      name: ADMIN_NAME,
      email: ADMIN_EMAIL,
      passwordHash: await hash(ADMIN_PASSWORD, BCRYPT_ROUNDS),
      role: "ADMIN",
    },
  });
  console.log(`Usuário ADMIN criado: ${ADMIN_EMAIL}`);
}

// Os upserts usam `update: {}`: rodar o seed de novo nunca sobrescreve o que foi editado no painel.
async function main() {
  await seedAdmin();

  await prisma.siteSettings.upsert({
    where: { id: "default" },
    create: siteSettings,
    update: {},
  });

  for (const data of servicePackages) {
    await prisma.servicePackage.upsert({ where: { slug: data.slug }, create: data, update: {} });
  }

  if ((await prisma.featuredArtist.count()) === 0) {
    await prisma.featuredArtist.createMany({
      data: (siteSettings.featuredArtists as string[]).map((name, index) => ({ name, displayOrder: index + 1 })),
    });
  }

  for (const data of events) {
    await prisma.event.upsert({ where: { id: data.id }, create: data, update: {} });
  }

  console.log(
    `Seed concluído: configurações do site, artistas, ${servicePackages.length} pacotes e ${events.length} eventos.`,
  );
}

main()
  .catch((error: unknown) => {
    console.error(error instanceof Error ? error.message : error);
    process.exitCode = 1;
  })
  .finally(() => prisma.$disconnect());
