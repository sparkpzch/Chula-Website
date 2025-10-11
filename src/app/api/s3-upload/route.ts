import { NextRequest, NextResponse } from "next/server";
import { v4 as uuidv4 } from "uuid";
import { writeFile } from "fs/promises";
import path from "path";

export async function POST(request: NextRequest) {
  try {
    const formData = await request.formData();
    const file = formData.get("file") as File;

    if (!file) {
      return NextResponse.json({ error: "No file provided" }, { status: 400 });
    }

    if (!file.type.startsWith("image/")) {
      return NextResponse.json({ error: "Invalid file type" }, { status: 400 });
    }

    const ext = file.type.split("/").pop();
    const fileName = `${uuidv4()}.${ext}`;

    // Convert file to buffer
    const buffer = Buffer.from(await file.arrayBuffer());

    // Define the path to save the file
    const uploadDir = path.join(process.cwd(), "public", "picture", "profiles");
    const filePath = path.join(uploadDir, fileName);

    // Write the file to the local directory
    await writeFile(filePath, buffer);

    // Return the public URL path
    const publicUrl = `/picture/profiles/${fileName}`;

    console.log("Successfully uploaded file locally:", fileName);
    return NextResponse.json({ publicUrl, key: `profiles/${fileName}` });
  } catch (error) {
    console.error("Error uploading file locally:", error);
    return NextResponse.json(
      { error: "Failed to upload image" },
      { status: 500 }
    );
  }
}
