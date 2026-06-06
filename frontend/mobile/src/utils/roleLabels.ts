export function getRoleDisplayName(role?: string | null) {
  switch (String(role ?? '').toLowerCase()) {
    case 'superadmin':
      return 'Admin';
    case 'admin':
      return 'Quản lý';
    case 'staff':
      return 'Nhân viên';
    case 'customer':
      return 'Khách hàng';
    default:
      return role || '';
  }
}
