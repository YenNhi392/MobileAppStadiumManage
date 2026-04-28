import { NextFunction, Request, Response } from 'express';
import { supabaseClient } from '../config/supabase.js';
import { HttpError } from '../common/httperror.js';

export interface AuthUser {
  userId: string;
  email?: string;
  role?: string;
}

declare global {
  namespace Express {
    interface Request {
      authUser?: AuthUser;
    }
  }
}

function getRequestUserId(req: Request): string | null {
  const fromHeader = req.headers['x-user-id'];
  if (typeof fromHeader === 'string' && fromHeader.trim()) {
    return fromHeader.trim();
  }
  const fromQuery = typeof req.query.userId === 'string' ? req.query.userId.trim() : '';
  return fromQuery || null;
}

export async function requireAuth(req: Request, _res: Response, next: NextFunction) {
  const userId = getRequestUserId(req);
  if (!userId) {
    next(new HttpError(401, 'Thiếu thông tin người dùng. Vui lòng gửi `x-user-id` hoặc `userId`.'));
    return;
  }

  const { data, error } = await supabaseClient
    .from('taikhoan')
    .select('userid, email, role, is_delete')
    .eq('userid', userId)
    .single();

  if (error || !data) {
    next(new HttpError(401, 'Người dùng không tồn tại.'));
    return;
  }
  if (data.is_delete) {
    next(new HttpError(403, 'Tài khoản đã bị vô hiệu hóa.'));
    return;
  }

  req.authUser = {
    userId: data.userid,
    email: data.email ?? undefined,
    role: data.role ?? undefined,
  };
  next();
}
