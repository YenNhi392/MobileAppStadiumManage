import { Request, Response } from 'express';
import { asyncHandler } from '../../common/asynchandler.js';
import { HttpError } from '../../common/httperror.js';
import { getProfileByUserId, loginWithPassword } from '../../service/auth.service.js';

export const loginController = asyncHandler(async (req: Request, res: Response) => {
  const { email, password } = req.body as {
    email?: string;
    password?: string;
  };

  if (!email || !password) {
    throw new HttpError(400, 'email and password are required');
  }

  const result = await loginWithPassword(email, password);
  res.status(200).json(result);
});

export const meController = asyncHandler(async (req: Request, res: Response) => {
  const userId = req.authUser?.userId;
  if (!userId) {
    throw new HttpError(401, 'Unauthorized');
  }
  const profile = await getProfileByUserId(userId);
  res.status(200).json({ profile });
});
