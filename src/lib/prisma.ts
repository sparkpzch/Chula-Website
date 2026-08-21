import { PrismaClient } from "@prisma/client";

const globalForPrisma = globalThis as unknown as {
  prisma: PrismaClient | undefined;
};

// Read into a local so Next.js inlines the literal at build time (see the `env`
// block in next.config.ts). Prisma otherwise reads process.env from inside
// node_modules, which Next.js cannot inline and which is empty at runtime on
// Amplify — passing the URL explicitly avoids depending on the runtime env.
const databaseUrl = process.env.DATABASE_URL;

export const prisma =
  globalForPrisma.prisma ??
  new PrismaClient({
    ...(databaseUrl ? { datasourceUrl: databaseUrl } : {}),
    log: process.env.NODE_ENV === "development" ? ["warn", "error"] : ["error"],
  });

if (process.env.NODE_ENV !== "production") globalForPrisma.prisma = prisma;
