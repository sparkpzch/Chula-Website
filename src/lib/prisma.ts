import { PrismaClient } from "@prisma/client";

// Ensure DATABASE_URL is set before Prisma validates the schema
if (!process.env.DATABASE_URL) {
  process.env.DATABASE_URL = "mysql://admin:stinSG2025@localhost:3306/mydatabase";
}

const globalForPrisma = (globalThis as unknown) as {
  prisma: PrismaClient | undefined;
};

export const prisma =
  globalForPrisma.prisma ??
  new PrismaClient({
    datasources: {
      db: {
        url: process.env.DATABASE_URL,
      },
    },
  });

if (process.env.NODE_ENV !== "production") globalForPrisma.prisma = prisma;
