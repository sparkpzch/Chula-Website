import { PrismaClient } from "@prisma/client";

const globalForPrisma = (globalThis as unknown) as {
  prisma: PrismaClient | undefined;
};

export const prisma =
  globalForPrisma.prisma ??
  new PrismaClient({
    datasources: {
      db: {
        url:
          process.env.DATABASE_URL ??
          "mysql://admin:stinSG2025@stin-counseling-db.c1i42ysoi7go.ap-southeast-1.rds.amazonaws.com:3306/mydatabase",
      },
    },
  });

if (process.env.NODE_ENV !== "production") globalForPrisma.prisma = prisma;
