import { Request, Response } from 'express';
import { asyncHandler } from '../../common/asynchandler.js';
import { HttpError } from '../../common/httperror.js';
import {
  changePasswordByUserId,
  getProfileByUserId,
  loginWithPassword,
  registerWithPassword,
  resetPasswordByOtp,
  sendEmailOtp,
  updateProfileByUserId,
  verifyEmailOtp,
} from '../../modules/auth/auth.service.js';

export const registerController = asyncHandler(async (req: Request, res: Response) => {
  const { fullName, username, phone, email, password, confirmPassword } = req.body as {
    fullName?: string;
    username?: string;
    phone?: string;
    email?: string;
    password?: string;
    confirmPassword?: string;
  };

  if (!fullName || !username || !phone || !email || !password || !confirmPassword) {
    throw new HttpError(
      400,
      'fullName, username, phone, email, password, confirmPassword are required',
    );
  }

  const result = await registerWithPassword({
    fullName,
    username,
    phone,
    email,
    password,
    confirmPassword,
  });

  res.status(201).json({ account: result });
});

export const loginController = asyncHandler(async (req: Request, res: Response) => {
  const { accountOrPhone, password } = req.body as {
    accountOrPhone?: string;
    password?: string;
  };

  if (!accountOrPhone || !password) {
    throw new HttpError(400, 'accountOrPhone and password are required');
  }

  const result = await loginWithPassword(accountOrPhone, password);
  res.status(200).json(result);
});

export const meController = asyncHandler(async (req: Request, res: Response) => {
  const userId = req.authUser?.userId;
  if (!userId) {
    throw new HttpError(401, 'Chưa xác định được người dùng hiện tại.');
  }
  const profile = await getProfileByUserId(userId);
  res.status(200).json({ profile });
});

export const updateMeController = asyncHandler(async (req: Request, res: Response) => {
  const userId = req.authUser?.userId;
  if (!userId) {
    throw new HttpError(401, 'Chưa xác định được người dùng hiện tại.');
  }

  const { fullName, username, phone } = req.body as {
    fullName?: string;
    username?: string;
    phone?: string;
  };

  const profile = await updateProfileByUserId(userId, {
    fullName,
    username,
    phone,
  });
  res.status(200).json({ profile });
});

export const changeMyPasswordController = asyncHandler(async (req: Request, res: Response) => {
  const userId = req.authUser?.userId;
  if (!userId) {
    throw new HttpError(401, 'Chưa xác định được người dùng hiện tại.');
  }

  const { oldPassword, newPassword } = req.body as {
    oldPassword?: string;
    newPassword?: string;
  };

  const result = await changePasswordByUserId(userId, oldPassword ?? '', newPassword ?? '');
  res.status(200).json(result);
});

export const sendOtpController = asyncHandler(async (req: Request, res: Response) => {
  const { email, purpose } = req.body as { email?: string; purpose?: string };
  const result = await sendEmailOtp(email ?? '', purpose ?? '');
  res.status(200).json(result);
});

export const verifyOtpController = asyncHandler(async (req: Request, res: Response) => {
  const { email, purpose, otp } = req.body as { email?: string; purpose?: string; otp?: string };
  const result = await verifyEmailOtp(email ?? '', purpose ?? '', otp ?? '');
  res.status(200).json(result);
});

export const resetPasswordByOtpController = asyncHandler(async (req: Request, res: Response) => {
  const { email, newPassword, confirmPassword } = req.body as {
    email?: string;
    newPassword?: string;
    confirmPassword?: string;
  };
  const result = await resetPasswordByOtp(email ?? '', newPassword ?? '', confirmPassword ?? '');
  res.status(200).json(result);
});
