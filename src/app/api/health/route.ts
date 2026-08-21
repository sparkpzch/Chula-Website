import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";

export const dynamic = "force-dynamic";

export async function GET() {
  const hasDatabaseUrl = Boolean(process.env.DATABASE_URL);
  const databaseUrlHost = process.env.DATABASE_URL
    ? process.env.DATABASE_URL.split("@")[1]?.split("/")[0]
    : null;

  try {
    await prisma.$queryRaw`SELECT 1`;
    return NextResponse.json({ status: "ok", hasDatabaseUrl, databaseUrlHost });
  } catch (error) {
    return NextResponse.json(
      {
        status: "error",
        hasDatabaseUrl,
        databaseUrlHost,
        message: error instanceof Error ? error.message : String(error),
      },
      { status: 500 }
    );
  }
}
