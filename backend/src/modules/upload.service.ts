import { supabaseAdminClient } from "../config/supabase.js";
import path from "path";

/**
 * Bucket names matching existing Supabase Storage buckets.
 */
export const BUCKETS = {
  COSO: "coso_image",
  SAN: "San_images",
  DUNGCU: "dungcu_images",
  PROFILE: "profile_images",
  CCCD: "cccd",
  HUHONG: "anh hu hong",
} as const;

export type BucketName = (typeof BUCKETS)[keyof typeof BUCKETS];

/**
 * Upload a file buffer to Supabase Storage and return its public URL.
 *
 * @param bucket   - The target bucket name
 * @param fileName - Original file name (used for extension)
 * @param buffer   - File contents
 * @param mimeType - MIME type of the file
 * @returns        - The public URL of the uploaded file
 */
export async function uploadImage(
  bucket: BucketName,
  fileName: string,
  buffer: Buffer,
  mimeType: string,
): Promise<string> {
  const ext = path.extname(fileName) || ".jpg";
  const uniqueName = `${Date.now()}_${Math.random().toString(36).slice(2, 8)}${ext}`;

  const { error } = await supabaseAdminClient.storage
    .from(bucket)
    .upload(uniqueName, buffer, {
      contentType: mimeType,
      upsert: false,
    });

  if (error) {
    throw new Error(`Upload failed: ${error.message}`);
  }

  const { data: publicUrlData } = supabaseAdminClient.storage
    .from(bucket)
    .getPublicUrl(uniqueName);

  return publicUrlData.publicUrl;
}
