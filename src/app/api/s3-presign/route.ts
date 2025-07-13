import { NextRequest, NextResponse } from "next/server";
import { S3Client, PutObjectCommand } from "@aws-sdk/client-s3";
import { getSignedUrl } from "@aws-sdk/s3-request-presigner";
import { v4 as uuidv4 } from "uuid";

const s3 = new S3Client({
  region: process.env.REGION || process.env.AWS_REGION,
  credentials: {
    accessKeyId: process.env.ACCESS_KEY_ID || process.env.AWS_ACCESS_KEY_ID!,
    secretAccessKey:
      process.env.SECRET_ACCESS_KEY || process.env.AWS_SECRET_ACCESS_KEY!,
  },
});
let BUCKET = process.env.S3_BUCKET_NAME || process.env.AWS_S3_BUCKET_NAME;
if (!BUCKET) {
  BUCKET = "stinsgprofile";
  console.warn(
    "[s3-presign] S3_BUCKET_NAME not found. Defaulting to 'stinsgprofile'."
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
        { error: "Server misconfiguration: S3_BUCKET_NAME is missing." },
        { status: 500 }
      );
    }

    // Test AWS credentials first
    try {
      const testCommand = new PutObjectCommand({
        Bucket: BUCKET,
        Key: `test-${Date.now()}.txt`,
        ContentType: "text/plain",
      });
      // Just generate the URL to test credentials, don't actually upload
      await getSignedUrl(s3, testCommand, { expiresIn: 60 });
    } catch (credError) {
      console.error("AWS credential test failed:", credError);
      return NextResponse.json(
        {
          error:
            "AWS configuration error. Please check credentials and permissions.",
        },
        { status: 500 }
      );
    }

    const command = new PutObjectCommand({
      Bucket: BUCKET,
      Key: key,
      ContentType: fileType,
    });

    const url = await getSignedUrl(s3, command, { expiresIn: 300 }); // 5 minutes
    const publicUrl = `https://${BUCKET}.s3.${process.env.REGION}.amazonaws.com/${key}`;

    console.log("Generated presigned URL for key:", key);
    return NextResponse.json({ url, key, publicUrl });
  } catch (error) {
    console.error("Error generating presigned url:", error);
    return NextResponse.json(
      { error: "Failed to generate presigned url" },
      { status: 500 }
    );
  }
}
