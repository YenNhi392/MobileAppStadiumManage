import { HttpError } from '../common/httperror.js';
import { supabaseAdminClient } from '../config/supabase.js';

const TABLE_NAME = 'taikhoan';
const ADMIN_ROLE = 'Admin';
const SUPER_ADMIN_ROLE = 'SuperAdmin';

export interface CreateAdminInput {
  email: string;
  password: string;
  hovaten: string;
  sdt: string;
  macs: string;
  hinhanh?: string;
}

export interface UpdateAdminInput {
  hovaten?: string;
  sdt?: string;
  macs?: string;
  hinhanh?: string;
}

async function assertIsSuperAdmin(actorUserId: string) {
  const { data, error } = await supabaseAdminClient
    .from(TABLE_NAME)
    .select('userid, role, is_delete')
    .eq('userid', actorUserId)
    .single();

  if (error || !data) {
    throw new HttpError(403, 'You do not have permission');
  }
  if (data.is_delete) {
    throw new HttpError(403, 'Account has been deactivated');
  }
  if (data.role !== SUPER_ADMIN_ROLE) {
    throw new HttpError(403, 'SuperAdmin role required');
  }
}

export async function createAdminAccount(actorUserId: string, input: CreateAdminInput) {
  await assertIsSuperAdmin(actorUserId);

  const created = await supabaseAdminClient.auth.admin.createUser({
    email: input.email,
    password: input.password,
    email_confirm: true,
    user_metadata: {
      role: ADMIN_ROLE,
      macs: input.macs,
    },
  });

  if (created.error || !created.data.user) {
    throw new HttpError(400, created.error?.message ?? 'Cannot create auth user');
  }

  const userId = created.data.user.id;

  const { data, error } = await supabaseAdminClient
    .from(TABLE_NAME)
    .insert({
      userid: userId,
      hovaten: input.hovaten,
      email: input.email,
      sdt: input.sdt,
      role: ADMIN_ROLE,
      macs: input.macs,
      is_delete: false,
      hinhanh: input.hinhanh ?? null,
    })
    .select('*')
    .single();

  if (error || !data) {
    // rollback auth user if profile creation failed
    await supabaseAdminClient.auth.admin.deleteUser(userId);
    throw new HttpError(400, error?.message ?? 'Cannot create admin profile');
  }

  return data;
}

export async function searchAdminAccounts(actorUserId: string, search?: string) {
  await assertIsSuperAdmin(actorUserId);

  let query = supabaseAdminClient
    .from(TABLE_NAME)
    .select('*')
    .eq('role', ADMIN_ROLE)
    .eq('is_delete', false)
    .order('hovaten', { ascending: true });

  const keyword = search?.trim();
  if (keyword) {
    query = query.or(`hovaten.ilike.%${keyword}%,email.ilike.%${keyword}%,sdt.ilike.%${keyword}%`);
  }

  const { data, error } = await query;
  if (error) {
    throw new HttpError(400, error.message);
  }

  return data ?? [];
}

export async function getAdminAccountById(actorUserId: string, userId: string) {
  await assertIsSuperAdmin(actorUserId);

  const { data, error } = await supabaseAdminClient
    .from(TABLE_NAME)
    .select('*')
    .eq('userid', userId)
    .eq('role', ADMIN_ROLE)
    .single();

  if (error || !data) {
    throw new HttpError(404, 'Admin account not found');
  }
  return data;
}

export async function updateAdminAccount(
  actorUserId: string,
  userId: string,
  input: UpdateAdminInput,
) {
  await assertIsSuperAdmin(actorUserId);

  const { data, error } = await supabaseAdminClient
    .from(TABLE_NAME)
    .update({
      ...input,
    })
    .eq('userid', userId)
    .eq('role', ADMIN_ROLE)
    .eq('is_delete', false)
    .select('*')
    .single();

  if (error || !data) {
    throw new HttpError(400, error?.message ?? 'Cannot update admin account');
  }
  return data;
}

export async function softDeleteAdminAccount(actorUserId: string, userId: string) {
  await assertIsSuperAdmin(actorUserId);

  const { data, error } = await supabaseAdminClient
    .from(TABLE_NAME)
    .update({
      is_delete: true,
    })
    .eq('userid', userId)
    .eq('role', ADMIN_ROLE)
    .eq('is_delete', false)
    .select('userid')
    .single();

  if (error || !data) {
    throw new HttpError(400, error?.message ?? 'Cannot soft delete admin account');
  }

  return { success: true };
}
