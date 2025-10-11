import { NextRequest, NextResponse } from "next/server";

export async function POST(request: NextRequest) {
  try {
    // Since we're now using local uploads, we can simplify this endpoint
    // It can just redirect to use the local upload instead
    return NextResponse.json(
      {
        error: "Please use local upload endpoint",
        useLocalUpload: true,
      },
      { status: 400 }
    );
  } catch (error) {
    console.error("Error in presign endpoint:", error);
    return NextResponse.json(
      { error: "Failed to prepare upload" },
      { status: 500 }
    );
  }
}
