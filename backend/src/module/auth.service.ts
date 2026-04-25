import { HttpError } from '../common/httperror.js';
import { supabaseAdminClient, supabaseClient } from '../config/supabase.js';

export async function loginWithPassword(email: string, password: string) {
  const { data, error } = await supabaseClient.auth.signInWithPassword({
    email,
    password,
  });

  if (error || !data.session || !data.user) {
    throw new HttpError(401, error?.message ?? 'Invalid email or password');
  }

  const { data: profile, error: profileError } = await supabaseAdminClient
    .from('taikhoan')
    .select('userid, role, hovaten, email, sdt, macs, hinhanh, is_delete')
    .eq('userid', data.user.id)
    .single();

  if (profileError || !profile) {
    throw new HttpError(403, 'Profile not found');
  }
  if (profile.is_delete) {
    throw new HttpError(403, 'Account has been deactivated');
  }

  return {
    accessToken: data.session.access_token,
    refreshToken: data.session.refresh_token,
    expiresIn: data.session.expires_in,
    profile,
  };
}

export async function getProfileByUserId(userId: string) {
  const { data, error } = await supabaseAdminClient
    .from('taikhoan')
    .select('userid, role, hovaten, email, sdt, macs, hinhanh, is_delete')
    .eq('userid', userId)
    .single();

  if (error || !data) {
    throw new HttpError(404, 'Profile not found');
  }
  if (data.is_delete) {
    throw new HttpError(403, 'Account has been deactivated');
  }
  return data;
}
