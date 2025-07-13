import { NextRequest, NextResponse } from "next/server";
import { S3Client, PutObjectCommand } from "@aws-sdk/client-s3";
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
    "[s3-upload] S3_BUCKET_NAME not found. Defaulting to 'stinsgprofile'."
  );
}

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
    const key = `profiles/${uuidv4()}.${ext}`;

    // Convert file to buffer
    const buffer = Buffer.from(await file.arrayBuffer());

    const command = new PutObjectCommand({
      Bucket: BUCKET,
      Key: key,
      Body: buffer,
      ContentType: file.type,
      // Try without ACL first, then the bucket should handle public access via bucket policy
    });

    await s3.send(command);

    const publicUrl = `https://${BUCKET}.s3.${process.env.REGION ||
      process.env.AWS_REGION}.amazonaws.com/${key}`;

    console.log("Successfully uploaded file to S3:", key);
    return NextResponse.json({ publicUrl, key });
  } catch (error) {
    console.error("Error uploading to S3:", error);
    return NextResponse.json(
      { error: "Failed to upload image" },
      { status: 500 }
    );
  }
}
