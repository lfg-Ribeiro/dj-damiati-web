import { PrismaClient } from "@prisma/client";

const globalForPrisma = globalThis as unknown as { prisma?: PrismaClient };

export const prisma = globalForPrisma.prisma ?? new PrismaClient();

// Em desenvolvimento, o hot reload recriaria o client e esgotaria as conexões do banco.
if (process.env.NODE_ENV !== "production") {
  globalForPrisma.prisma = prisma;
}
