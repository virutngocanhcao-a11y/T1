import { DeleteObjectCommand, S3Client } from "@aws-sdk/client-s3";

export const r2Configured = Boolean(
  process.env.R2_ACCOUNT_ID && process.env.R2_ACCESS_KEY_ID && process.env.R2_SECRET_ACCESS_KEY && process.env.R2_BUCKET_NAME
);

export const r2Client = r2Configured
  ? new S3Client({
      region: "auto",
      endpoint: `https://${process.env.R2_ACCOUNT_ID}.r2.cloudflarestorage.com`,
      credentials: {
        accessKeyId: process.env.R2_ACCESS_KEY_ID!,
        secretAccessKey: process.env.R2_SECRET_ACCESS_KEY!,
      },
    })
  : null;

// Best-effort delete of an image we uploaded to R2; ignores URLs from elsewhere.
export async function deleteR2Image(url: string) {
  if (!r2Configured || !r2Client || !process.env.R2_PUBLIC_URL) return;
  const prefix = `${process.env.R2_PUBLIC_URL}/`;
  if (!url.startsWith(prefix)) return;
  const key = url.slice(prefix.length);
  try {
    await r2Client.send(new DeleteObjectCommand({ Bucket: process.env.R2_BUCKET_NAME, Key: key }));
  } catch (err) {
    console.error("Failed to delete R2 object", key, err);
  }
}
