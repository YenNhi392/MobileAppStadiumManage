import { HttpError } from "../../common/httperror.js";
import { supabaseClient } from "../../config/supabase.js";
import { createHash } from "crypto";

const TABLE_NAME = "taikhoan";
const ADMIN_ROLE = "Admin";
const SUPER_ADMIN_ROLE = "SuperAdmin";

function normalizeRole(value?: string | null) {
  return (value ?? "").trim().toLowerCase();
}

function hashPasswordSha256(rawPassword: string) {
  return createHash("sha256").update(rawPassword).digest("hex");
}

async function generateAdminId(prefix = "AC") {
  const { data, error } = await supabaseClient
    .from(TABLE_NAME)
    .select("userid, role");

  if (error) {
    throw new HttpError(400, error.message);
  }

  const nextNumber =
    (data ?? []).filter(
      (item) => normalizeRole(item.role) === normalizeRole(ADMIN_ROLE),
    ).length + 1;
  return `${prefix}${String(nextNumber).padStart(4, "0")}`;
}

export interface CreateAdminInput {
  username: string;
  email?: string;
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

type ManagedAccountRole = typeof ADMIN_ROLE | typeof SUPER_ADMIN_ROLE;

async function assertIsSuperAdmin(actorUserId: string) {
  const { data, error } = await supabaseClient
    .from(TABLE_NAME)
    .select("userid, role, is_delete")
    .eq("userid", actorUserId)
    .single();

  if (error || !data) {
    throw new HttpError(403, "You do not have permission");
  }
  if (data.is_delete) {
    throw new HttpError(403, "Account has been deactivated");
  }
  if (normalizeRole(data.role) !== normalizeRole(SUPER_ADMIN_ROLE)) {
    throw new HttpError(403, "SuperAdmin role required");
  }
}

export async function createAdminAccount(
  actorUserId: string,
  input: CreateAdminInput,
) {
  await assertIsSuperAdmin(actorUserId);

  const userId = await generateAdminId();

  const { data, error } = await supabaseClient
    .from(TABLE_NAME)
    .insert({
      userid: userId,
      hovaten: input.hovaten,
      username: input.username,
      email: input.email ?? null,
      sdt: input.sdt,
      passwordhash: hashPasswordSha256(input.password),
      role: ADMIN_ROLE,
      macs: input.macs,
      hinhanh: input.hinhanh ?? null,
    })
    .select("*")
    .single();

  if (error || !data) {
    throw new HttpError(400, error?.message ?? "Cannot create admin profile");
  }

  return data;
}

export async function searchAdminAccounts(
  actorUserId: string,
  search?: string,
) {
  await assertIsSuperAdmin(actorUserId);

  let query = supabaseClient
    .from(TABLE_NAME)
    .select("*")
    .order("hovaten", { ascending: true });

  const keyword = search?.trim();
  if (keyword) {
    query = query.or(
      `hovaten.ilike.%${keyword}%,email.ilike.%${keyword}%,sdt.ilike.%${keyword}%`,
    );
  }

  const { data, error } = await query;
  if (error) {
    throw new HttpError(400, error.message);
  }

  return (data ?? []).filter((item) => {
    const normalizedRole = normalizeRole(item.role);
    return (
      normalizedRole === normalizeRole(ADMIN_ROLE) ||
      normalizedRole === normalizeRole(SUPER_ADMIN_ROLE)
    );
  });
}

export async function getAdminManagementOverview(
  actorUserId: string,
  search?: string,
) {
  const items = await searchAdminAccounts(actorUserId, search);

  return {
    stats: {
      superadminCount: items.filter(
        (item) => normalizeRole(item.role) === normalizeRole(SUPER_ADMIN_ROLE),
      ).length,
      adminCount: items.filter(
        (item) => normalizeRole(item.role) === normalizeRole(ADMIN_ROLE),
      ).length,
    },
    items,
  };
}

export async function getAdminAccountById(actorUserId: string, userId: string) {
  await assertIsSuperAdmin(actorUserId);

  const { data, error } = await supabaseClient
    .from(TABLE_NAME)
    .select("*")
    .eq("userid", userId)
    .single();

  if (error || !data) {
    throw new HttpError(404, "Admin account not found");
  }
  const normalizedRole = normalizeRole(data.role);
  if (
    normalizedRole !== normalizeRole(ADMIN_ROLE) &&
    normalizedRole !== normalizeRole(SUPER_ADMIN_ROLE)
  ) {
    throw new HttpError(404, "Admin account not found");
  }

  // Bug #6: kèm tên cơ sở quản lý (coso.tencs) để frontend hiển thị
  let tencs: string | null = null;
  if (data.macs) {
    const { data: coso } = await supabaseClient
      .from("coso")
      .select("tencs")
      .eq("macs", data.macs)
      .maybeSingle();
    tencs = coso?.tencs ?? null;
  }

  return { ...data, tencs };
}

export async function updateAdminAccount(
  actorUserId: string,
  userId: string,
  input: UpdateAdminInput,
) {
  await assertIsSuperAdmin(actorUserId);

  const { data, error } = await supabaseClient
    .from(TABLE_NAME)
    .update({
      ...input,
    })
    .eq("userid", userId)
    .select("*")
    .single();

  if (error || !data) {
    throw new HttpError(400, error?.message ?? "Cannot update admin account");
  }
  if (normalizeRole(data.role) !== normalizeRole(ADMIN_ROLE)) {
    throw new HttpError(400, "Cannot update admin account");
  }
  return data;
}

export async function DeleteAdminAccount(actorUserId: string, userId: string) {
  await assertIsSuperAdmin(actorUserId);

  const { data, error } = await supabaseClient
    .from(TABLE_NAME)
    .delete()
    .eq("userid", userId)
    .select("userid")
    .single();

  if (error) {
    // Nếu là lỗi khóa ngoại (vi phạm ràng buộc)
    if (error.code === "23503") {
      throw new HttpError(
        400,
        "Không thể xóa tài khoản Admin này vì đang có dữ liệu liên kết!",
      );
    }
    // Nếu là các lỗi Database khác
    throw new HttpError(400, error.message ?? "Cannot delete admin account");
  }

  // Kiểm tra nếu không có lỗi nhưng không tìm thấy data (xóa không thành công)
  if (!data) {
    throw new HttpError(400, "Không tìm thấy tài khoản để xóa.");
  }

  return { success: true };
}
