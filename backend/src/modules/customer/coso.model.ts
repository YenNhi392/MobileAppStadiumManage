import { supabaseAdminClient } from '../../config/supabase.js';

const ACTIVE_BRANCH_STATUS = 'Hoạt động';

const getGiaThapNhatForCoSo = async (macs: string, fallbackPrices: number[] = []) => {
  const { data: khungGioData } = await supabaseAdminClient
    .from('khunggio')
    .select('giathue, san!inner(macs)')
    .eq('san.macs', macs)
    .order('giathue', { ascending: true })
    .limit(1);

  const giaTuKhungGio = khungGioData?.[0]?.giathue;
  if (typeof giaTuKhungGio === 'number') {
    return giaTuKhungGio;
  }

  const giaHopLe = fallbackPrices.filter((gia) => Number.isFinite(gia) && gia > 0);
  return giaHopLe.length ? Math.min(...giaHopLe) : null;
};

const enrichCoSoList = async (branches: any[] = []) => {
  return Promise.all(
    branches.map(async (cs: any) => {
      const fallbackPrices = (cs.san ?? []).map((item: any) => Number(item?.dongiathuesan ?? 0));
      const giaThapNhat = await getGiaThapNhatForCoSo(cs.macs, fallbackPrices);
      return { ...cs, giaThapNhat };
    }),
  );
};

export const getDanhSachCoSoCustomer = async () => {
  const { data, error } = await supabaseAdminClient
    .from('coso')
    .select('macs, tencs, diachi, hinhanh, tinh, GioMC, GioDC, san(dongiathuesan, loaithethao(tenloaithethao))')
    .eq('trangthai', ACTIVE_BRANCH_STATUS);

  if (error) {
    return { data: null, error };
  }

  const enrichedData = await enrichCoSoList(data ?? []);
  return { data: enrichedData, error: null };
};

export const searchCoSo = async (params: {
  q?: string;
  tinh?: string;
  loaithethao?: string;
}) => {
  let macsFilter: string[] | null = null;

  if (params.loaithethao) {
    const { data: sanList } = await supabaseAdminClient
      .from('san')
      .select('macs')
      .eq('maloaithethao', params.loaithethao);

    macsFilter = (sanList ?? []).map((s: any) => s.macs);
    if (!macsFilter.length) {
      return { data: [], error: null };
    }
  }

  let query = supabaseAdminClient
    .from('coso')
    .select('macs, tencs, diachi, hinhanh, tinh, GioMC, GioDC, san(dongiathuesan, loaithethao(tenloaithethao))')
    .eq('trangthai', ACTIVE_BRANCH_STATUS);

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
  if (error) {
    return { data: null, error };
  }

  const result = await enrichCoSoList(data ?? []);
  return { data: result, error: null };
};
