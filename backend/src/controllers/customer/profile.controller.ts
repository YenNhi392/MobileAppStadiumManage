import { Request, Response } from 'express';
import * as authService from '../../modules/auth/auth.service.js';
import { uploadImage, BUCKETS } from '../../modules/upload.service.js';

export const getProfile = async (req: Request, res: Response) => {
  try {
    const userId = req.authUser?.userId;
    if (!userId) {
      return res.status(401).json({ message: 'Chưa xác thực người dùng.' });
    }
    const profile = await authService.getProfileByUserId(userId);
    return res.status(200).json(profile);
  } catch (error: any) {
    return res.status(error.statusCode ?? 500).json({ message: error.message });
  }
};

export const updateProfile = async (req: Request, res: Response) => {
  try {
    const userId = req.authUser?.userId;
    if (!userId) {
      return res.status(401).json({ message: 'Chưa xác thực người dùng.' });
    }
    const { fullName, username, phone, email } = req.body;
    const updated = await authService.updateProfileByUserId(userId, { fullName, username, phone, email });
    return res.status(200).json(updated);
  } catch (error: any) {
    return res.status(error.statusCode ?? 500).json({ message: error.message });
  }
};

export const changePassword = async (req: Request, res: Response) => {
  try {
    const userId = req.authUser?.userId;
    if (!userId) {
      return res.status(401).json({ message: 'Chưa xác thực người dùng.' });
    }
    const { oldPassword, newPassword } = req.body;
    if (!oldPassword || !newPassword) {
      return res.status(400).json({ message: 'Vui lòng cung cấp mật khẩu cũ và mật khẩu mới.' });
    }
    const result = await authService.changePasswordByUserId(userId, oldPassword, newPassword);
    return res.status(200).json(result);
  } catch (error: any) {
    return res.status(error.statusCode ?? 500).json({ message: error.message });
  }
};

export const uploadProfileImage = async (req: Request, res: Response) => {
  try {
    const userId = req.authUser?.userId;
    if (!userId) {
      return res.status(401).json({ message: 'Chưa xác thực người dùng.' });
    }
    const file = req.file;
    if (!file) {
      return res.status(400).json({ message: 'Không tìm thấy file ảnh.' });
    }
    // Validate mime type
    const allowedMimeTypes = ['image/jpeg', 'image/png', 'image/webp', 'image/gif'];
    if (!allowedMimeTypes.includes(file.mimetype)) {
      return res.status(400).json({
        message: `Định dạng file không hỗ trợ: ${file.mimetype}. Chỉ chấp nhận: JPEG, PNG, WebP, GIF.`,
      });
    }
    // Max 5MB
    const MAX_SIZE = 5 * 1024 * 1024;
    if (file.size > MAX_SIZE) {
      return res.status(400).json({ message: 'File quá lớn. Tối đa 5MB.' });
    }
    const imageUrl = await uploadImage(BUCKETS.PROFILE, file.originalname, file.buffer, file.mimetype);
    // Update user profile with new image URL
    await authService.updateProfileByUserId(userId, { hinhanh: imageUrl });
    return res.status(200).json({ url: imageUrl });
  } catch (error: any) {
    return res.status(error.statusCode ?? 500).json({ message: error.message });
  }
};
