import { Router } from 'express';
import { requireAuth } from '../../middlewares/auth.middleware.js';
import * as profileController from '../../controllers/customer/profile.controller.js';
import multer from 'multer';

const router = Router();
const upload = multer({ storage: multer.memoryStorage() });

// GET /customer/profile — lấy thông tin cá nhân
router.get('/', requireAuth, profileController.getProfile);

// PUT /customer/profile — cập nhật thông tin cá nhân (họ tên, username, sdt)
router.put('/', requireAuth, profileController.updateProfile);

// PUT /customer/profile/change-password — đổi mật khẩu
router.put('/change-password', requireAuth, profileController.changePassword);

// POST /customer/profile/upload-image — upload ảnh profile
router.post('/upload-image', requireAuth, upload.single('image'), profileController.uploadProfileImage);

export default router;
