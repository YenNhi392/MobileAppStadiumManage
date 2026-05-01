import { HttpError } from '../../common/httperror.js';
import { supabaseClient } from '../../config/supabase.js';
import { createHash, randomBytes } from 'crypto';

const ACCOUNT_TABLE = 'taikhoan';
const CUSTOMER_ROLE = 'customer';

export interface RegisterInput {
  fullName: string;
  username: string;
  phone: string;
  email: string;
  password: string;
  confirmPassword: string;
}

function hashPasswordSha256(rawPassword: string) {
  return createHash('sha256').update(rawPassword).digest('hex');
}

function generateUserId(prefix = 'TK') {
  const randomPart = randomBytes(6).toString('hex').toUpperCase();
  return `${prefix}${randomPart}`;
}

function normalizeRole(role?: string) {
  const raw = (role ?? '').trim().toLowerCase();
  if (raw === 'customer' || raw === 'admin' || raw === 'superadmin') {
    return raw;
  }
  throw new HttpError(403, 'Role tài khoản không hợp lệ');
}

function mapSupabaseError(message?: string) {
  const normalized = (message ?? '').trim().toLowerCase();

  if (!normalized) {
    return 'Đã xảy ra lỗi từ Supabase.';
  }
  if (normalized.includes('user already registered')) {
    return 'Email này đã được đăng ký.';
  }
  if (normalized.includes('invalid login credentials')) {
    return 'Tên đăng nhập, số điện thoại hoặc mật khẩu không đúng.';
  }
  if (normalized.includes('email not confirmed')) {
    return 'Email chưa được xác thực.';
  }

  return message ?? 'Đã xảy ra lỗi từ Supabase.';
}

export async function registerWithPassword(input: RegisterInput) {
  const fullName = input.fullName.trim();
  const username = input.username.trim();
  const phone = input.phone.trim();
  const email = input.email.trim().toLowerCase();

  if (!fullName || !username || !phone || !email || !input.password || !input.confirmPassword) {
    throw new HttpError(400, 'Vui lòng nhập đầy đủ họ tên, tên đăng nhập, số điện thoại, email và mật khẩu.');
  }

  if (input.password !== input.confirmPassword) {
    throw new HttpError(400, 'Mật khẩu và xác nhận mật khẩu phải trùng khớp.');
  }

  const { data: existedProfile, error: existedProfileError } = await supabaseClient
    .from(ACCOUNT_TABLE)
    .select('userid')
    .or(`email.eq.${email},sdt.eq.${phone},username.eq.${username}`)
    .maybeSingle();

  if (existedProfileError) {
    throw new HttpError(400, mapSupabaseError(existedProfileError.message));
  }
  if (existedProfile) {
    throw new HttpError(409, 'Email, số điện thoại hoặc tên đăng nhập đã tồn tại.');
  }

  const userId = generateUserId();

  const { data: createdProfile, error: createdProfileError } = await supabaseClient
    .from(ACCOUNT_TABLE)
    .insert({
      userid: userId,
      hovaten: fullName,
      username,
      sdt: phone,
      email,
      passwordhash: hashPasswordSha256(input.password),
      role: CUSTOMER_ROLE,
      is_delete: 0,
    })
    .select('userid, hovaten, username, sdt, email, role, is_delete')
    .single();

  if (createdProfileError || !createdProfile) {
    throw new HttpError(
      400,
      mapSupabaseError(createdProfileError?.message) ?? 'Không thể tạo hồ sơ tài khoản',
    );
  }

  return createdProfile;
}

export async function loginWithPassword(accountOrPhone: string, password: string) {
  const identifier = accountOrPhone.trim();
  const plainPassword = password ?? '';

  if (!identifier || !plainPassword) {
    throw new HttpError(400, 'Vui lòng nhập tên đăng nhập hoặc số điện thoại và mật khẩu.');
  }

  const { data: profile, error: profileError } = await supabaseClient
    .from(ACCOUNT_TABLE)
    .select('userid, role, hovaten, email, sdt, username, passwordhash, macs, hinhanh, is_delete')
    .or(`username.eq.${identifier},sdt.eq.${identifier}`)
    .single();

  if (profileError || !profile) {
    throw new HttpError(404, mapSupabaseError(profileError?.message) ?? 'Tên tài khoản hoặc số điện thoại không tồn tại');
  }

  if (profile.is_delete) {
    throw new HttpError(403, 'Account has been deactivated');
  }
  if (!profile.passwordhash) {
    throw new HttpError(401, 'Tài khoản chưa được thiết lập mật khẩu');
  }

  const inputPasswordHash = hashPasswordSha256(plainPassword);
  if (inputPasswordHash !== profile.passwordhash) {
    throw new HttpError(401, 'Sai mật khẩu');
  }

  const role = normalizeRole(profile.role);

  const { passwordhash, ...safeProfile } = profile;

  return {
    role,
    profile: {
      ...safeProfile,
      role,
    },
  };
}

export async function getProfileByUserId(userId: string) {
  const { data, error } = await supabaseClient
    .from(ACCOUNT_TABLE)
    .select('userid, role, hovaten, email, sdt, username, macs, hinhanh, is_delete')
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

export async function updateProfileByUserId(
  userId: string,
  input: { fullName?: string; username?: string; phone?: string },
) {
  const payload: Record<string, string> = {};

  const fullName = input.fullName?.trim();
  const username = input.username?.trim();
  const phone = input.phone?.trim();

  if (fullName) payload.hovaten = fullName;
  if (username) payload.username = username;
  if (phone) payload.sdt = phone;

  if (!Object.keys(payload).length) {
    throw new HttpError(400, 'Không có thông tin để cập nhật.');
  }

  const { data, error } = await supabaseClient
    .from(ACCOUNT_TABLE)
    .update(payload)
    .eq('userid', userId)
    .eq('is_delete', 0)
    .select('userid, role, hovaten, email, sdt, username, macs, hinhanh, is_delete')
    .single();

  if (error || !data) {
    throw new HttpError(400, error?.message ?? 'Không thể cập nhật thông tin tài khoản.');
  }

  return data;
}

export async function changePasswordByUserId(userId: string, oldPassword: string, newPassword: string) {
  const currentPassword = oldPassword?.trim() ?? '';
  const nextPassword = newPassword?.trim() ?? '';

  if (!currentPassword || !nextPassword) {
    throw new HttpError(400, 'Vui lòng nhập mật khẩu hiện tại và mật khẩu mới.');
  }
  if (nextPassword.length < 6) {
    throw new HttpError(400, 'Mật khẩu mới phải có ít nhất 6 ký tự.');
  }

  const { data, error } = await supabaseClient
    .from(ACCOUNT_TABLE)
    .select('passwordhash, is_delete')
    .eq('userid', userId)
    .single();

  if (error || !data) {
    throw new HttpError(404, 'Không tìm thấy tài khoản.');
  }
  if (data.is_delete) {
    throw new HttpError(403, 'Account has been deactivated');
  }

  if (hashPasswordSha256(currentPassword) !== data.passwordhash) {
    throw new HttpError(401, 'Mật khẩu hiện tại không đúng.');
  }

  const { error: updateError } = await supabaseClient
    .from(ACCOUNT_TABLE)
    .update({ passwordhash: hashPasswordSha256(nextPassword) })
    .eq('userid', userId)
    .eq('is_delete', 0);

  if (updateError) {
    throw new HttpError(400, updateError.message);
  }

  return { success: true };
}
