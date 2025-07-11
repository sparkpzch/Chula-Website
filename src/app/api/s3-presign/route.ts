import { NextRequest, NextResponse } from "next/server";
import { S3Client, PutObjectCommand } from "@aws-sdk/client-s3";
import { getSignedUrl } from "@aws-sdk/s3-request-presigner";
import { v4 as uuidv4 } from "uuid";

const s3 = new S3Client({
  region: process.env.AWS_REGION,
  credentials: {
    accessKeyId: process.env.AWS_ACCESS_KEY_ID!,
    secretAccessKey: process.env.AWS_SECRET_ACCESS_KEY!,
  },
});
const BUCKET = process.env.AWS_S3_BUCKET_NAME;

if (!BUCKET) {
  console.error(
    "[s3-presign] AWS_S3_BUCKET_NAME is undefined. Check your environment variables."
  );
}

export async function POST(request: NextRequest) {
  try {
    const { fileType } = await request.json();
    if (!fileType || !fileType.startsWith("image/")) {
      return NextResponse.json({ error: "Invalid file type" }, { status: 400 });
    }
    const ext = fileType.split("/").pop();
    const key = `profiles/${uuidv4()}.${ext}`;
    if (!BUCKET) {
      return NextResponse.json(
        { error: "Server misconfiguration: AWS_S3_BUCKET_NAME is missing." },
        { status: 500 }
      );
    }
    const command = new PutObjectCommand({
      Bucket: BUCKET,
      Key: key,
      ContentType: fileType,
      ACL: "public-read",
    });
    const url = await getSignedUrl(s3, command, { expiresIn: 60 });
    const publicUrl = `https://${BUCKET}.s3.${process.env.AWS_REGION}.amazonaws.com/${key}`;
    return NextResponse.json({ url, key, publicUrl });
  } catch (error) {
    console.error("Error generating presigned url:", error);
    return NextResponse.json(
      { error: "Failed to generate presigned url" },
      { status: 500 }
    );
  }
}
