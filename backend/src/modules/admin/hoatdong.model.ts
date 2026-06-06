import { supabaseAdminClient as supabase } from '../../config/supabase.js';

export async function getHoatDongTrongNgay(macs: string | undefined, date: string) {
  const start = date;
  const d = new Date(`${date}T00:00:00Z`);
  d.setUTCDate(d.getUTCDate() + 1);
  const end = d.toISOString().slice(0, 10);

  let query = supabase
    .from('phieuthue')
    .select(
      `
      maphieuthue,
      ngaylap,
      trangthai,
      macs,
      ct_thuesan ( masan, giobd, giokt, giamgia, san (tensan, hinhanh) ),
      ct_thuedungcu ( madc )
    `,
    )
    .gte('ngaylap', start)
    .lt('ngaylap', end)
    .order('ngaylap', { ascending: false });

  if (macs) query = query.eq('macs', macs);

  return await query;
}

function madcListByPhieu(maphieuthue: string) {
  return supabase
    .from('ct_thuedungcu')
    .select('madc')
    .eq('maphieuthue', maphieuthue);
}

async function generateMaPhieuTraDC(): Promise<string> {
  const { data } = await supabase.from('phieutradc').select('maphieutradc');
  let max = 0;
  for (const r of data ?? []) {
    const m = String((r as any).maphieutradc).match(/(\d+)\s*$/);
    if (m) max = Math.max(max, parseInt(m[1], 10));
  }
  return `PTR${String(max + 1).padStart(4, '0')}`;
}

export async function getChiTietPhieuThue(maphieuthue: string) {
  const { data, error } = await supabase
    .from('phieuthue')
    .select(
      `
      maphieuthue,
      ngaylap,
      tongtienthuesan,
      tongtienthuedc,
      tongtienthechandc,
      tongtienphieuthue,
      phuongthuctt,
      trangthai,
      makh,
      macs,
      anhcccdmattruoc,
      anhcccdmatsau,
      coso (tencs, diachi, hotline),
      ct_thuesan (masan, giobd, giokt, giamgia, thanhtien, san (tensan, loaithethao (tenloaithethao))),
      ct_thuedungcu (madc, dongiachothue, soluong, dungcu (madc, loaidungcu (tenloaidc, phanbiet)))
    `,
    )
    .eq('maphieuthue', maphieuthue)
    .single();

  if (error) return { data: null, error };

  let khachhang: any = null;
  if ((data as any)?.makh) {
    const { data: kh } = await supabase
      .from('khachhang')
      .select('makh, hovaten, sdt, cccd')
      .eq('makh', (data as any).makh)
      .single();
    khachhang = kh ?? null;
  }

  return { data: { ...(data as any), khachhang }, error: null };
}

export async function xacNhanChoThueDungCu(
  maphieuthue: string,
  cccd?: { anhcccdmattruoc?: string; anhcccdmatsau?: string },
) {
  const { data, error } = await madcListByPhieu(maphieuthue);
  if (error) return { error };

  const ids = (data ?? []).map((r: any) => r.madc);
  if (ids.length > 0) {
    const { error: e2 } = await supabase
      .from('dungcu')
      .update({ trangthai: 'Đang thuê' })
      .in('madc', ids);
    if (e2) return { error: e2 };
  }

  const updatePayload: Record<string, any> = { trangthai: 'Đang thuê' };
  if (cccd?.anhcccdmattruoc) updatePayload.anhcccdmattruoc = cccd.anhcccdmattruoc;
  if (cccd?.anhcccdmatsau) updatePayload.anhcccdmatsau = cccd.anhcccdmatsau;

  const { error: e3 } = await supabase
    .from('phieuthue')
    .update(updatePayload)
    .eq('maphieuthue', maphieuthue);
  return { error: e3 ?? null };
}

export interface TraDungCuItem {
  madc: string;
  ghichuhuhong?: string;
  tienphatsinh?: number;
  anhhuhong?: string;
}

export async function xacNhanTraDungCu(
  maphieuthue: string,
  items: TraDungCuItem[] = [],
) {
  const { data: existingReturn, error: existingReturnError } = await supabase
    .from('phieutradc')
    .select('maphieutradc, tongtienphatsinh')
    .eq('maphieuthue', maphieuthue)
    .maybeSingle();
  if (existingReturnError) return { error: existingReturnError };
  if (existingReturn) {
    const tongDaGhiNhan = Number(existingReturn.tongtienphatsinh ?? 0);

    if (tongDaGhiNhan <= 0) {
      const { error: statusError } = await supabase
        .from('phieuthue')
        .update({
          trangthai: 'Đã thanh toán',
          ngaythanhtoan: new Date().toISOString().slice(0, 10),
        })
        .eq('maphieuthue', maphieuthue);
      if (statusError) return { error: statusError };
    }

    return {
      error: null,
      data: {
        maphieutradc: existingReturn.maphieutradc,
        tongtienphatsinh: tongDaGhiNhan,
      },
    };
  }

  let rows: TraDungCuItem[] = items;
  if (rows.length === 0) {
    const { data, error } = await madcListByPhieu(maphieuthue);
    if (error) return { error };
    rows = (data ?? []).map((r: any) => ({ madc: r.madc }));
  }

  const tongtienphatsinh = rows.reduce(
    (sum, item) => sum + Number(item.tienphatsinh ?? 0),
    0,
  );

  const maphieutradc = await generateMaPhieuTraDC();
  const { error: e1 } = await supabase.from('phieutradc').insert({
    maphieutradc,
    ngaylap: new Date().toISOString().slice(0, 10),
    tongtienphatsinh,
    maphieuthue,
  });
  if (e1) return { error: e1 };

  if (rows.length > 0) {
    const ctRows = rows.map((item) => ({
      maphieutradc,
      madc: item.madc,
      tienphatsinh: Number(item.tienphatsinh ?? 0),
      ghichuhuhong: item.ghichuhuhong ?? null,
      anhhuhong: item.anhhuhong ?? null,
    }));
    const { error: e2 } = await supabase.from('ct_phieutradc').insert(ctRows);
    if (e2) return { error: e2 };
  }

  const ids = rows.map((row) => row.madc);
  if (ids.length > 0) {
    const { error: e3 } = await supabase
      .from('dungcu')
      .update({ trangthai: 'Sẵn sàng' })
      .in('madc', ids);
    if (e3) return { error: e3 };
  }

  if (tongtienphatsinh <= 0) {
    const { error: e4 } = await supabase
      .from('phieuthue')
      .update({
        trangthai: 'Đã thanh toán',
        ngaythanhtoan: new Date().toISOString().slice(0, 10),
      })
      .eq('maphieuthue', maphieuthue);
    if (e4) return { error: e4 };
  }

  return { error: null, data: { maphieutradc, tongtienphatsinh } };
}

export async function thanhToanPhatSinh(maphieuthue: string, soTien: number) {
  const { data: pt, error } = await supabase
    .from('phieuthue')
    .select('tongtienphieuthue, tongtienthechandc, trangthai')
    .eq('maphieuthue', maphieuthue)
    .single();
  if (error) return { error };

  const currentTotal = Number(pt?.tongtienphieuthue ?? 0);
  const currentExtra = Number(pt?.tongtienthechandc ?? 0);
  const extraAmount = Number(soTien || 0);
  const status = String(pt?.trangthai ?? '').toLowerCase();

  if (
    extraAmount > 0 &&
    currentExtra >= extraAmount &&
    status.includes('thanh') &&
    !status.includes('chưa') &&
    !status.includes('chua')
  ) {
    return {
      error: null,
      data: {
        tongtienphieuthue: currentTotal,
        tongtienthechandc: currentExtra,
        skipped: true,
      },
    };
  }

  const tongMoi = currentTotal + extraAmount;
  const phatSinhMoi = currentExtra + extraAmount;

  const { error: e2 } = await supabase
    .from('phieuthue')
    .update({
      tongtienphieuthue: tongMoi,
      tongtienthechandc: phatSinhMoi,
      trangthai: 'Đã thanh toán',
      ngaythanhtoan: new Date().toISOString().slice(0, 10),
    })
    .eq('maphieuthue', maphieuthue);

  return { error: e2 ?? null, data: { tongtienphieuthue: tongMoi } };
}

export async function getAllPhieuTra(macs?: string) {
  let maphieuthueList: string[] | null = null;
  if (macs) {
    const { data: pts, error: e0 } = await supabase
      .from('phieuthue')
      .select('maphieuthue')
      .eq('macs', macs);
    if (e0) return { data: null, error: e0 };
    maphieuthueList = (pts ?? []).map((p: any) => p.maphieuthue);
    if (maphieuthueList.length === 0) return { data: [], error: null };
  }

  let q = supabase
    .from('phieutradc')
    .select('maphieutradc, ngaylap, tongtienphatsinh, maphieuthue')
    .order('maphieutradc', { ascending: false });
  if (maphieuthueList) q = q.in('maphieuthue', maphieuthueList);

  const { data, error } = await q;
  if (error) return { data: null, error };
  return { data: data ?? [], error: null };
}

export async function getPhieuTraById(maphieutradc: string) {
  const { data: header, error: e1 } = await supabase
    .from('phieutradc')
    .select('maphieutradc, ngaylap, tongtienphatsinh, maphieuthue')
    .eq('maphieutradc', maphieutradc)
    .maybeSingle();
  if (e1) return { data: null, error: e1 };
  if (!header) return { data: null, error: null };

  const { data: lines, error: e2 } = await supabase
    .from('ct_phieutradc')
    .select('maphieutradc, madc, tienphatsinh, ghichuhuhong, anhhuhong')
    .eq('maphieutradc', maphieutradc);
  if (e2) return { data: null, error: e2 };

  const madcList = Array.from(
    new Set((lines ?? []).map((line: any) => line.madc).filter(Boolean)),
  );
  const nameMap = new Map<string, string>();

  if (madcList.length > 0) {
    const { data: dcs } = await supabase
      .from('dungcu')
      .select('madc, loaidungcu (tenloaidc)')
      .in('madc', madcList);
    for (const d of dcs ?? []) {
      nameMap.set((d as any).madc, (d as any).loaidungcu?.tenloaidc ?? (d as any).madc);
    }
  }

  const chitiet = (lines ?? []).map((line: any) => ({
    ...line,
    tendungcu: nameMap.get(line.madc) ?? line.madc,
  }));

  let khachhang: any = null;
  let phieuthue: any = null;
  if ((header as any).maphieuthue) {
    const { data: pt } = await supabase
      .from('phieuthue')
      .select(
        `
        maphieuthue, makh, ngaylap, macs, tongtienphieuthue, tongtienthuedc, trangthai,
        anhcccdmattruoc, anhcccdmatsau,
        coso (tencs, diachi),
        ct_thuesan (masan, giobd, giokt, giamgia, san (tensan, loaithethao (tenloaithethao)))
      `,
      )
      .eq('maphieuthue', (header as any).maphieuthue)
      .maybeSingle();
    phieuthue = pt ?? null;
    if (pt?.makh) {
      const { data: kh } = await supabase
        .from('khachhang')
        .select('hovaten, sdt, cccd')
        .eq('makh', pt.makh)
        .maybeSingle();
      khachhang = kh ?? null;
    }
  }

  return { data: { ...(header as any), chitiet, khachhang, phieuthue }, error: null };
}
