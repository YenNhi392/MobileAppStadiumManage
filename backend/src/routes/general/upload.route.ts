import { Router, Request, Response, NextFunction } from "express";
import multer from "multer";
import { uploadImageController } from "../../controllers/general/upload.controller.js";

const router = Router();

// Use memory storage so we get a Buffer to send directly to Supabase
const upload = multer({ storage: multer.memoryStorage(), limits: { fileSize: 20 * 1024 * 1024 } });

/**
 * POST /upload/:type
 * :type can be "coso", "san", or "dungcu"
 *
 * Body: multipart/form-data with field "image" containing the file
 * Response: { message: string, url: string }
 */
router.post(
  "/:type",
  // Gọi multer thủ công để bắt lỗi (size/parse) trả JSON thay vì reset kết nối
  // -> client sẽ nhận thông báo rõ ràng thay vì "Network Error".
  (req: Request, res: Response, next: NextFunction) => {
    upload.single("image")(req, res, (err: any) => {
      if (err) {
        const msg =
          err.code === "LIMIT_FILE_SIZE"
            ? "Ảnh quá lớn. Tối đa 20MB."
            : `Lỗi nhận file ảnh: ${err.message}`;
        return res.status(400).json({ message: msg });
      }
      next();
    });
  },
  uploadImageController,
);

export default router;
