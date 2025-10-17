import { NextRequest, NextResponse } from "next/server";

// // Configure route for static export compatibility
// export const dynamic = "force-static";
// export const revalidate = false;

export async function GET() {
  return NextResponse.json({
    choices: [
      { id: 1, text: "Choice 1" },
      { id: 2, text: "Choice 2" },
      { id: 3, text: "Choice 3" },
    ],
  });
}

export async function POST(request: NextRequest) {
  const data = await request.json();
  return NextResponse.json({ success: true, received: data });
}
