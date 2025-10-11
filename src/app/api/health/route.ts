import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";

// // Configure route for static export compatibility
// export const dynamic = "force-static";
// export const revalidate = false;

export async function GET() {
  try {
    await prisma.$queryRaw`SELECT 1`;
    return NextResponse.json({ status: "ok" });
  } catch (error) {
    return NextResponse.json(
      { status: "error", error: String(error) },
      { status: 500 }
    );
  }
}
