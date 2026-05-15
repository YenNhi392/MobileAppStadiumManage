import { supabaseAdminClient as supabase } from '../../config/supabase.js';

/**
 * Lấy danh sách loại dụng cụ có sẵn (Sẵn sàng) theo cơ sở,
 * gộp theo loaidungcu và đếm số lượng còn lại.
 */
export async function getDungCuAvailableByCoSo(macs: string) {
  // Lấy tất cả dụng cụ đang Sẵn sàng thuộc cơ sở
  const { data, error } = await supabase
    .from('dungcu')
    .select(`
      madc,
      dongiachothue,
      trangthai,
      hinhanh,
      maloaidc,
      loaidungcu (maloaidc, tenloaidc, maloaithethao, loaithethao (tenloaithethao))
    `)
    .eq('macs', macs)
    .eq('trangthai', 'Sẵn sàng')
    .eq('is_delete', 0);

  if (error) return { data: null, error };

  // Group theo maloaidc
  const grouped: Record<string, {
    maloaidc: string;
    tenloaidc: string;
    tenloaithethao: string;
    dongiachothue: number;
    soLuongSanSang: number;
    hinhanh: string | null;
  }> = {};

  for (const dc of (data ?? [])) {
    const loai = dc.loaidungcu as any;
    if (!loai) continue;
    const key = loai.maloaidc;

    if (!grouped[key]) {
      grouped[key] = {
        maloaidc: loai.maloaidc,
        tenloaidc: loai.tenloaidc ?? '',
        tenloaithethao: loai.loaithethao?.tenloaithethao ?? '',
        dongiachothue: dc.dongiachothue ?? 0,
        soLuongSanSang: 0,
        hinhanh: dc.hinhanh ?? null,
      };
    }
    grouped[key].soLuongSanSang += 1;
  }

  return { data: Object.values(grouped), error: null };
}
