import { Request, Response } from "express";
import { uploadImage, BUCKETS, BucketName } from "../../modules/upload.service.js";

const VALID_BUCKETS: Record<string, BucketName> = {
  coso: BUCKETS.COSO,
  san: BUCKETS.SAN,
  dungcu: BUCKETS.DUNGCU,
  profile: BUCKETS.PROFILE,
  cccd: BUCKETS.CCCD,
  huhong: BUCKETS.HUHONG,
};

/**
 * POST /upload/:type
 * :type = "coso" | "san" | "dungcu"
 *
 * Expects multipart/form-data with a single file field named "image".
 * Returns JSON { url: string }.
 */
export const uploadImageController = async (req: Request, res: Response) => {
  try {
    const type = req.params.type as string;
    const bucket = VALID_BUCKETS[type];

    console.log(`[Upload] Received request: type=${type}, bucket=${bucket}`);

    if (!bucket) {
      res.status(400).json({
        message: `Loại không hợp lệ: "${type}". Chỉ chấp nhận: coso, san, dungcu, profile, cccd, huhong.`,
      });
      return;
    }

    const file = req.file;
    if (!file) {
      console.log('[Upload] No file found in request');
      res.status(400).json({ message: "Không tìm thấy file ảnh. Vui lòng gửi file trong field 'image'." });
      return;
    }

    console.log(`[Upload] File received: name=${file.originalname}, size=${file.size}, mime=${file.mimetype}`);

    // Validate mime type
    const allowedMimeTypes = ["image/jpeg", "image/png", "image/webp", "image/gif"];
    if (!allowedMimeTypes.includes(file.mimetype)) {
      res.status(400).json({
        message: `Định dạng file không hỗ trợ: ${file.mimetype}. Chỉ chấp nhận: JPEG, PNG, WebP, GIF.`,
      });
      return;
    }

    // Max 20MB
    const MAX_SIZE = 20 * 1024 * 1024;
    if (file.size > MAX_SIZE) {
      res.status(400).json({ message: "File quá lớn. Tối đa 20MB." });
      return;
    }

    const url = await uploadImage(bucket, file.originalname, file.buffer, file.mimetype);

    console.log(`[Upload] Success! URL: ${url}`);

    res.status(200).json({
      message: "Upload ảnh thành công!",
      url,
    });
  } catch (error: any) {
    console.error("[Upload] Error:", error?.message || error);
    res.status(500).json({ message: "Lỗi khi upload ảnh", error: error.message });
  }
};
