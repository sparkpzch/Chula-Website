import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";

export const dynamic = "force-dynamic";

export async function GET() {
  const hasDatabaseUrl = Boolean(process.env.DATABASE_URL);
  const databaseUrlHost = process.env.DATABASE_URL
    ? process.env.DATABASE_URL.split("@")[1]?.split("/")[0]
    : null;
  // Key names only — never values — so nothing sensitive leaks through this
  // temporary diagnostic endpoint.
  const envKeys = Object.keys(process.env).sort();

  try {
    await prisma.$queryRaw`SELECT 1`;
    return NextResponse.json({ status: "ok", hasDatabaseUrl, databaseUrlHost, envKeys });
  } catch (error) {
    return NextResponse.json(
      {
        status: "error",
        hasDatabaseUrl,
        databaseUrlHost,
        message: error instanceof Error ? error.message : String(error),
        envKeys,
      },
      { status: 500 }
    );
  }
}
