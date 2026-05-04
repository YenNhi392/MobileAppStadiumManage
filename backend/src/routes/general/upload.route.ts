import { Router } from "express";
import multer from "multer";
import { uploadImageController } from "../../controllers/general/upload.controller.js";

const router = Router();

// Use memory storage so we get a Buffer to send directly to Supabase
const upload = multer({ storage: multer.memoryStorage() });

/**
 * POST /upload/:type
 * :type can be "coso", "san", or "dungcu"
 *
 * Body: multipart/form-data with field "image" containing the file
 * Response: { message: string, url: string }
 */
router.post("/:type", upload.single("image"), uploadImageController);

export default router;
