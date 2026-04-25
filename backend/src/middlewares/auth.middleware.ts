import { NextFunction, Request, Response } from 'express';
import { supabaseClient } from '../config/supabase.js';
import { HttpError } from '../common/httperror.js';

export interface AuthUser {
  userId: string;
  email?: string;
}

declare global {
  namespace Express {
    interface Request {
      authUser?: AuthUser;
    }
  }
}

function getBearerToken(req: Request): string | null {
  const authHeader = req.headers.authorization;
  if (!authHeader?.startsWith('Bearer ')) {
    return null;
  }
  return authHeader.replace('Bearer ', '').trim();
}

export async function requireAuth(req: Request, _res: Response, next: NextFunction) {
  const token = getBearerToken(req);
  if (!token) {
    next(new HttpError(401, 'Missing bearer token'));
    return;
  }

  const { data, error } = await supabaseClient.auth.getUser(token);
  if (error || !data.user) {
    next(new HttpError(401, 'Invalid access token'));
    return;
  }

  req.authUser = {
    userId: data.user.id,
    email: data.user.email,
  };
  next();
}
