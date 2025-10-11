import { NextRequest, NextResponse } from "next/server";
import { unlink } from "fs/promises";
import path from "path";

export async function POST(request: NextRequest) {
  try {
    const { url } = await request.json();
    if (!url) {
      return NextResponse.json({ error: "No url provided" }, { status: 400 });
    }

    // Extract filename from local URL (e.g., /picture/profiles/filename.jpg)
    const match = url.match(
      /\/picture\/profiles\/([a-zA-Z0-9\-_]+\.[a-zA-Z0-9]+)/
    );
    if (!match) {
      return NextResponse.json({ error: "Invalid file URL" }, { status: 400 });
    }

    const fileName = match[1];
    const filePath = path.join(
      process.cwd(),
      "public",
      "picture",
      "profiles",
      fileName
    );

    // Delete the file from local storage
    try {
      await unlink(filePath);
      console.log("Successfully deleted local file:", fileName);
      return NextResponse.json({ success: true });
    } catch {
      // File might not exist, but that's okay for deletion
      console.warn("File not found or already deleted:", fileName);
      return NextResponse.json({ success: true });
    }
  } catch (error) {
    console.error("Error deleting file:", error);
    return NextResponse.json(
      { error: "Failed to delete file" },
      { status: 500 }
    );
  }
}
