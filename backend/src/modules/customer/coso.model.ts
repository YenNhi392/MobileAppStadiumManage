import supabase from "../../config/supabase.config";
import { supabaseAdminClient } from '../../config/supabase.js';

export const getDanhSachCoSoCustomer = async () => {
  return await supabase
    .from("coso")
    .select("macs, tencs, diachi, hinhanh")
    .eq("trangthai", "Hoạt động")
    .eq("is_delete", 0);
};

/**
 * Tìm kiếm cơ sở theo:
 * - q: tên hoặc địa chỉ (ILIKE)
 * - tinh: lọc theo tỉnh/thành
 * - loaithethao: maloaithethao (lọc qua bảng san)
 * Kèm giá thấp nhất từ khunggio
 */
export const searchCoSo = async (params: {
  q?: string;
  tinh?: string;
  loaithethao?: string;
}) => {
  // Lấy danh sách macs theo loại thể thao nếu có filter
  let macsFilter: string[] | null = null;

  if (params.loaithethao) {
    const { data: sanList } = await supabaseAdminClient
      .from('san')
      .select('macs')
      .eq('maloaithethao', params.loaithethao)
      .eq('is_delete', 0);

    macsFilter = (sanList ?? []).map((s: any) => s.macs);
    if (!macsFilter.length) return { data: [], error: null };
  }

  let query = supabaseAdminClient
    .from('coso')
    .select('macs, tencs, diachi, hinhanh, tinh, GioMC, GioDC')
    .eq('trangthai', 'Hoạt động')
    .eq('is_delete', 0);

  if (params.q) {
    query = query.or(`tencs.ilike.%${params.q}%,diachi.ilike.%${params.q}%,diachict.ilike.%${params.q}%`);
  }
  if (params.tinh) {
    query = query.eq('tinh', params.tinh);
  }
  if (macsFilter) {
    query = query.in('macs', macsFilter);
  }

  const { data, error } = await query;
  if (error) return { data: null, error };

  // Lấy giá thấp nhất cho từng cơ sở
  const result = await Promise.all(
    (data ?? []).map(async (cs: any) => {
      const { data: kgData } = await supabaseAdminClient
        .from('khunggio')
        .select('giathue, san!inner(macs)')
        .eq('san.macs', cs.macs)
        .eq('is_delete', 0)
        .order('giathue', { ascending: true })
        .limit(1);

      const giaThapNhat = kgData?.[0]?.giathue ?? null;
      return { ...cs, giaThapNhat };
    }),
  );

  return { data: result, error: null };
};

