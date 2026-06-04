import { HttpError } from '../../common/httperror.js';
import { supabaseAdminClient as supabaseClient } from '../../config/supabase.js';
import { createHash } from 'crypto';
import { sendOtpMail } from '../../mail/mail.service.js';

const ACCOUNT_TABLE = 'taikhoan';
const OTP_TABLE = 'email_otps';
const CUSTOMER_ROLE = 'customer';
const OTP_EXPIRES_MINUTES = 5;
const OTP_MAX_ATTEMPTS = 5;
const OTP_COOLDOWN_SECONDS = 60;
const OTP_VERIFIED_TTL_MINUTES = 10;
const OTP_PURPOSES = ['register', 'reset_password'] as const;
export type OtpPurpose = (typeof OTP_PURPOSES)[number];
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

function hashOtp(rawOtp: string) {
  return createHash('sha256').update(rawOtp).digest('hex');
}

async function generateUserId(prefix = 'TK') {
  const { data, error } = await supabaseClient
    .from(ACCOUNT_TABLE)
    .select('userid');
  if (error) throw new HttpError(400, error.message);
  const nextNumber = (data ?? []).length + 1;
  return `${prefix}${String(nextNumber).padStart(4, '0')}`;
}

function generateOtpCode() {
  return Math.floor(100000 + Math.random() * 900000).toString();
}

function normalizeOtpPurpose(purpose: string): OtpPurpose {
  const normalized = purpose.trim().toLowerCase() as OtpPurpose;
  if (!OTP_PURPOSES.includes(normalized)) {
    throw new HttpError(400, 'purpose không hợp lệ.');
  }
  return normalized;
}

function normalizeRole(role?: string) {
  const raw = (role ?? '').trim().toLowerCase();
  if (raw === 'customer' || raw === 'admin' || raw === 'superadmin' || raw === 'staff') {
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

async function assertRecentVerifiedOtp(email: string, purpose: OtpPurpose) {
  const verifiedAfter = new Date(Date.now() - OTP_VERIFIED_TTL_MINUTES * 60 * 1000).toISOString();
  const { data, error } = await supabaseClient
    .from(OTP_TABLE)
    .select('id')
    .eq('email', email)
    .eq('purpose', purpose)
    .eq('is_used', true)
    .not('used_at', 'is', null)
    .gte('used_at', verifiedAfter)
    .order('used_at', { ascending: false })
    .limit(1)
    .maybeSingle();

  if (error) {
    throw new HttpError(400, mapSupabaseError(error.message));
  }
  if (!data) {
    throw new HttpError(400, 'Vui lòng xác thực OTP trước khi tiếp tục.');
  }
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

  await assertRecentVerifiedOtp(email, 'register');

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

  const userId = await generateUserId();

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

export async function sendEmailOtp(emailInput: string, purposeInput: string) {
  const email = emailInput.trim().toLowerCase();
  const purpose = normalizeOtpPurpose(purposeInput);

  if (!email) {
    throw new HttpError(400, 'Email là bắt buộc.');
  }

  const cooldownTime = new Date(Date.now() - OTP_COOLDOWN_SECONDS * 1000).toISOString();
  const { data: recentOtp, error: recentOtpError } = await supabaseClient
    .from(OTP_TABLE)
    .select('id')
    .eq('email', email)
    .eq('purpose', purpose)
    .gte('created_at', cooldownTime)
    .limit(1)
    .maybeSingle();

  if (recentOtpError) {
    throw new HttpError(400, mapSupabaseError(recentOtpError.message));
  }
  if (recentOtp) {
    throw new HttpError(429, `Vui lòng chờ ${OTP_COOLDOWN_SECONDS} giây trước khi gửi lại OTP.`);
  }

  const otpCode = generateOtpCode();
  const expiresAt = new Date(Date.now() + OTP_EXPIRES_MINUTES * 60 * 1000).toISOString();

  const { error: insertError } = await supabaseClient.from(OTP_TABLE).insert({
    email,
    purpose,
    otp_hash: hashOtp(otpCode),
    expires_at: expiresAt,
    attempt_count: 0,
    is_used: false,
  });

  if (insertError) {
    throw new HttpError(400, mapSupabaseError(insertError.message));
  }

  await sendOtpMail(email, otpCode, purpose);

  return {
    success: true,
    expiresInSeconds: OTP_EXPIRES_MINUTES * 60,
    cooldownSeconds: OTP_COOLDOWN_SECONDS,
  };
}

export async function verifyEmailOtp(emailInput: string, purposeInput: string, otpInput: string) {
  const email = emailInput.trim().toLowerCase();
  const purpose = normalizeOtpPurpose(purposeInput);
  const otp = otpInput.trim();

  if (!email || !otp) {
    throw new HttpError(400, 'Email và OTP là bắt buộc.');
  }

  const { data: latestOtp, error: latestOtpError } = await supabaseClient
    .from(OTP_TABLE)
    .select('id, otp_hash, expires_at, attempt_count, is_used')
    .eq('email', email)
    .eq('purpose', purpose)
    .eq('is_used', false)
    .order('created_at', { ascending: false })
    .limit(1)
    .maybeSingle();

  if (latestOtpError) {
    throw new HttpError(400, mapSupabaseError(latestOtpError.message));
  }
  if (!latestOtp) {
    throw new HttpError(404, 'Không tìm thấy OTP hợp lệ.');
  }

  if (latestOtp.attempt_count >= OTP_MAX_ATTEMPTS) {
    throw new HttpError(429, 'OTP đã bị khóa do nhập sai quá nhiều lần.');
  }

  if (new Date(latestOtp.expires_at).getTime() < Date.now()) {
    throw new HttpError(400, 'OTP đã hết hạn.');
  }

  const isCorrectOtp = hashOtp(otp) === latestOtp.otp_hash;
  if (!isCorrectOtp) {
    await supabaseClient
      .from(OTP_TABLE)
      .update({ attempt_count: (latestOtp.attempt_count ?? 0) + 1 })
      .eq('id', latestOtp.id);

    throw new HttpError(400, 'OTP không chính xác.');
  }

  const { error: updateError } = await supabaseClient
    .from(OTP_TABLE)
    .update({
      is_used: true,
      used_at: new Date().toISOString(),
    })
    .eq('id', latestOtp.id);

  if (updateError) {
    throw new HttpError(400, mapSupabaseError(updateError.message));
  }

  return { success: true, verified: true };
}

export async function resetPasswordByOtp(
  emailInput: string,
  newPasswordInput: string,
  confirmPasswordInput: string,
) {
  const email = emailInput.trim().toLowerCase();
  const newPassword = newPasswordInput.trim();
  const confirmPassword = confirmPasswordInput.trim();

  if (!email || !newPassword || !confirmPassword) {
    throw new HttpError(400, 'Email, mật khẩu mới và xác nhận mật khẩu là bắt buộc.');
  }
  if (newPassword.length < 6) {
    throw new HttpError(400, 'Mật khẩu mới phải có ít nhất 6 ký tự.');
  }
  if (newPassword !== confirmPassword) {
    throw new HttpError(400, 'Mật khẩu mới và xác nhận mật khẩu phải trùng khớp.');
  }

  await assertRecentVerifiedOtp(email, 'reset_password');

  const { data: account, error: accountError } = await supabaseClient
    .from(ACCOUNT_TABLE)
    .select('userid, is_delete')
    .eq('email', email)
    .maybeSingle();

  if (accountError) {
    throw new HttpError(400, mapSupabaseError(accountError.message));
  }
  if (!account) {
    throw new HttpError(404, 'Không tìm thấy tài khoản theo email này.');
  }
  if (account.is_delete) {
    throw new HttpError(403, 'Tài khoản đã bị vô hiệu hóa.');
  }

  const { error: updateError } = await supabaseClient
    .from(ACCOUNT_TABLE)
    .update({ passwordhash: hashPasswordSha256(newPassword) })
    .eq('userid', account.userid)
    .eq('is_delete', 0);

  if (updateError) {
    throw new HttpError(400, mapSupabaseError(updateError.message));
  }

  return { success: true };
}

export async function loginWithPassword(accountOrPhone: string, password: string) {
  const identifier = accountOrPhone.trim();
  const plainPassword = password ?? '';

  if (!identifier || !plainPassword) {
    throw new HttpError(400, 'Vui lòng nhập tên đăng nhập hoặc số điện thoại và mật khẩu.');
  }

  // Không dùng .single() vì nó ném "Cannot coerce... single JSON object" khi
  // kết quả 0 dòng (không có tài khoản) HOẶC >1 dòng (vd username trùng sđt account khác).
  const { data: matches, error: profileError } = await supabaseClient
    .from(ACCOUNT_TABLE)
    .select('userid, role, hovaten, email, sdt, username, passwordhash, macs, hinhanh, is_delete')
    .or(`username.eq.${identifier},sdt.eq.${identifier}`)
    .limit(2);

  if (profileError) {
    throw new HttpError(400, mapSupabaseError(profileError.message));
  }
  if (!matches || matches.length === 0) {
    throw new HttpError(404, 'Tên tài khoản hoặc số điện thoại không tồn tại');
  }
  // Nếu khớp nhiều dòng, ưu tiên tài khoản trùng đúng username; nếu không thì lấy cái đầu.
  const profile = matches.find((p) => p.username === identifier) ?? matches[0];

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
  input: { fullName?: string; username?: string; phone?: string; hinhanh?: string; email?: string },
) {
  const payload: Record<string, string> = {};

  const fullName = input.fullName?.trim();
  const username = input.username?.trim();
  const phone = input.phone?.trim();
  const hinhanh = input.hinhanh?.trim();
  const email = input.email?.trim()?.toLowerCase();

  if (fullName) payload.hovaten = fullName;
  if (username) payload.username = username;
  if (phone) payload.sdt = phone;
  if (email) payload.email = email;
  if (hinhanh !== undefined) payload.hinhanh = hinhanh;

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
