import { NextRequest, NextResponse } from "next/server";
import { S3Client, DeleteObjectCommand } from "@aws-sdk/client-s3";

const s3 = new S3Client({
  region: process.env.AWS_REGION,
  credentials: {
    accessKeyId: process.env.AWS_ACCESS_KEY_ID!,
    secretAccessKey: process.env.AWS_SECRET_ACCESS_KEY!,
  },
});
const BUCKET = process.env.AWS_S3_BUCKET_NAME!;

export async function POST(request: NextRequest) {
  try {
    const { url } = await request.json();
    if (!url)
      return NextResponse.json({ error: "No url provided" }, { status: 400 });
    // Extract key from url
    const match = url.match(/\/profiles\/([a-zA-Z0-9\-]+\.[a-zA-Z0-9]+)/);
    if (!match)
      return NextResponse.json({ error: "Invalid S3 url" }, { status: 400 });
    const key = `profiles/${match[1]}`;
    await s3.send(new DeleteObjectCommand({ Bucket: BUCKET, Key: key }));
    return NextResponse.json({ success: true });
  } catch (error) {
    console.error("Error deleting file:", error);
    return NextResponse.json(
      { error: "Failed to delete file" },
      { status: 500 }
    );
  }
}
