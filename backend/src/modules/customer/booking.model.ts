import { supabaseAdminClient as supabase } from '../../config/supabase.js';

// ─── Helpers ────────────────────────────────────────────────────────────────

export async function generateMaPhieuThue(): Promise<string> {
  const { data, error } = await supabase.from('phieuthue').select('maphieuthue');
  if (error) throw new Error(error.message);
  const nextNumber = (data ?? []).length + 1;
  return `PT${String(nextNumber).padStart(4, '0')}`;
}

/** Chuyển "HH:mm" hoặc "HH:mm:ss" → số phút từ 00:00 */
function toMinutes(time: string): number {
  const [h, m] = time.split(':').map(Number);
  return h * 60 + m;
}

/** Tính số giờ thuê từ giobd → giokt (chuỗi HH:mm hoặc HH:mm:ss) */
export function tinhSoGio(giobd: string, giokt: string): number {
  return (toMinutes(giokt) - toMinutes(giobd)) / 60;
}

// ─── Khách hàng ──────────────────────────────────────────────────────────────

/**
 * Lazy-create: Nếu taikhoan chưa có makh thì tạo record trong bảng khachhang,
 * rồi update taikhoan.makh. Trả về makh.
 */
export async function ensureKhachHang(userId: string): Promise<string> {
  // 1. Lấy thông tin taikhoan
  const { data: tk, error: tkErr } = await supabase
    .from('taikhoan')
    .select('userid, makh, hovaten, sdt')
    .eq('userid', userId)
    .single();

  if (tkErr || !tk) throw new Error('Không tìm thấy tài khoản.');

  // 2. Đã có makh → trả về luôn
  if (tk.makh) return tk.makh as string;

  // 3. Tạo makh mới
  const { data: khList, error: khErr } = await supabase.from('khachhang').select('makh');
  if (khErr) throw new Error('Lỗi đếm khách hàng: ' + khErr.message);
  const nextKh = (khList ?? []).length + 1;
  const makh = `KH${String(nextKh).padStart(4, '0')}`;

  const { error: insertErr } = await supabase
    .from('khachhang')
    .insert({
      makh,
      hovaten: tk.hovaten ?? '',
      sdt: tk.sdt ?? '',
      cccd: null,
      diachi: null,
      mahtv: null,
    });

  if (insertErr) throw new Error('Không thể tạo thông tin khách hàng: ' + insertErr.message);

  // 4. Link taikhoan.makh
  const { error: updateErr } = await supabase
    .from('taikhoan')
    .update({ makh })
    .eq('userid', userId);

  if (updateErr) throw new Error('Không thể cập nhật liên kết khách hàng: ' + updateErr.message);

  return makh;
}

/**
 * Tìm khách hàng theo SĐT HOẶC tên (cho staff/admin tra cứu khi tạo đơn).
 * Trả về danh sách khớp (tối đa 10).
 */
export async function searchKhachHang(keyword: string) {
  // Bỏ ký tự dễ phá cú pháp filter .or() của PostgREST
  const kw = (keyword ?? '').trim().replace(/[,()*]/g, '');
  if (!kw) return { data: [], error: null };
  return await supabase
    .from('khachhang')
    .select('makh, hovaten, sdt')
    .or(`sdt.ilike.%${kw}%,hovaten.ilike.%${kw}%`)
    .limit(10);
}

/**
 * Staff đặt hộ khách theo SĐT: tìm khách theo sdt; nếu chưa có thì tạo mới
 * (khách vãng lai, không cần taikhoan) và trả về makh.
 */
export async function ensureKhachHangByPhone(
  sdt: string,
  hovaten?: string,
): Promise<string> {
  const phone = (sdt ?? '').trim();
  if (!phone) throw new Error('Thiếu số điện thoại khách hàng.');

  const { data: found } = await supabase
    .from('khachhang')
    .select('makh')
    .eq('sdt', phone)
    .maybeSingle();

  if (found?.makh) return found.makh as string;

  // Tạo makh mới (cùng quy ước với ensureKhachHang)
  const { data: khList, error: khErr } = await supabase.from('khachhang').select('makh');
  if (khErr) throw new Error('Lỗi đếm khách hàng: ' + khErr.message);
  const nextKh = (khList ?? []).length + 1;
  const makh = `KH${String(nextKh).padStart(4, '0')}`;

  const { error: insertErr } = await supabase.from('khachhang').insert({
    makh,
    hovaten: (hovaten ?? '').trim(),
    sdt: phone,
    cccd: null,
    diachi: null,
    mahtv: null,
  });

  if (insertErr) throw new Error('Không thể tạo khách hàng mới: ' + insertErr.message);

  return makh;
}

// ─── Tạo phiếu thuê ─────────────────────────────────────────────────────────

export interface CreatePhieuThueInput {
  makh: string;
  macs: string;
  ngaylap: string;           // 'YYYY-MM-DD'
  ghichu?: string;
  slots: {
    masan: string;
    giobd: string;
    giokt: string;
    thanhtien: number; // Tiền của riêng khung giờ sân này
  }[];
  // Dụng cụ (chọn theo loại, số lượng)
  equipment: {
    maloaidc: string;
    soluong: number;
    dongiachothue: number;
    thanhtien: number; // Tổng tiền của riêng món này (FE đã nhân giờ)
  }[];
}

export async function createPhieuThue(input: CreatePhieuThueInput) {
  const maphieuthue = await generateMaPhieuThue();
  const ngaylap = input.ngaylap || new Date().toISOString();

  // Tính tổng tiền dụng cụ
  const tongtienthuesan = input.slots.reduce((sum, s) => sum + s.thanhtien, 0);
  const tongtienthuedc = input.equipment.reduce((sum, e) => sum + e.thanhtien, 0);
  const tongtienphieuthue = tongtienthuesan + tongtienthuedc;

  // 1. Insert phieuthue
  const { error: ptErr } = await supabase.from('phieuthue').insert({
    maphieuthue,
    ngaylap,
    tongtienthuesan,
    tongtienthuedc,
    tongtienthechandc: 0,
    tongtienphieuthue,
    phuongthuctt: 'Chuyển khoản',
    trangthai: 'Đã xác nhận',
    makh: input.makh,
    macs: input.macs,
  });

  if (ptErr) throw new Error('Không thể tạo phiếu thuê: ' + ptErr.message);

  // 2. Insert ct_thuesan (nhiều dòng)
  const ctSanRows = input.slots.map(s => ({
    maphieuthue,
    masan: s.masan,
    giobd: s.giobd,
    giokt: s.giokt,
    phuthu: 0,
    giamgia: 0,
    thanhtien: s.thanhtien,
  }));

  const { error: ctErr } = await supabase.from('ct_thuesan').insert(ctSanRows);

  if (ctErr) {
    // Rollback phieuthue
    await supabase.from('phieuthue').delete().eq('maphieuthue', maphieuthue);
    throw new Error('Không thể tạo chi tiết thuê sân: ' + ctErr.message);
  }

  // 3. Dụng cụ: gán theo cờ phanbiet + theo KHUNG GIỜ (không khóa cứng trạng thái)
  if (input.equipment.length > 0) {
    const rollbackAll = async () => {
      await supabase.from('ct_thuedungcu').delete().eq('maphieuthue', maphieuthue);
      await supabase.from('ct_thuesan').delete().eq('maphieuthue', maphieuthue);
      await supabase.from('phieuthue').delete().eq('maphieuthue', maphieuthue);
    };

    // Khoảng giờ phiếu này = [min giobd, max giokt]
    const newStart = Math.min(...input.slots.map(s => toMinutes(s.giobd)));
    const newEnd = Math.max(...input.slots.map(s => toMinutes(s.giokt)));

    // Cờ phanbiet của các loại
    const maloaidcs = Array.from(new Set(input.equipment.map(e => e.maloaidc)));
    const { data: loaiRows } = await supabase
      .from('loaidungcu')
      .select('maloaidc, phanbiet')
      .in('maloaidc', maloaidcs);
    const phanbietMap = new Map<string, boolean>(
      (loaiRows ?? []).map((r: any) => [r.maloaidc, (r.phanbiet ?? true) as boolean]),
    );

    // Các phiếu thuê KHÁC cùng cơ sở + ngày, còn hiệu lực, giao giờ
    const { data: otherPt } = await supabase
      .from('phieuthue')
      .select('maphieuthue, ct_thuesan(giobd, giokt)')
      .eq('macs', input.macs)
      .eq('ngaylap', ngaylap)
      .neq('trangthai', 'Đã hủy')
      .neq('maphieuthue', maphieuthue);

    const overlapIds: string[] = [];
    for (const pt of otherPt ?? []) {
      const sans = (pt as any).ct_thuesan ?? [];
      if (sans.length === 0) continue;
      const ps = Math.min(...sans.map((c: any) => toMinutes(c.giobd)));
      const pe = Math.max(...sans.map((c: any) => toMinutes(c.giokt)));
      if (ps < newEnd && pe > newStart) overlapIds.push((pt as any).maphieuthue);
    }

    // Dụng cụ đang bận trong các phiếu giao giờ
    const busyMadc = new Set<string>();
    const busyQtyByLoai = new Map<string, number>();
    if (overlapIds.length > 0) {
      const { data: busyRows } = await supabase
        .from('ct_thuedungcu')
        .select('madc, soluong, dungcu(maloaidc)')
        .in('maphieuthue', overlapIds);
      for (const r of busyRows ?? []) {
        busyMadc.add((r as any).madc);
        const ml = (r as any).dungcu?.maloaidc;
        if (ml) busyQtyByLoai.set(ml, (busyQtyByLoai.get(ml) ?? 0) + Number((r as any).soluong ?? 0));
      }
    }

    for (const eq of input.equipment) {
      const phanbiet = phanbietMap.get(eq.maloaidc) ?? true;

      // Tồn của loại tại cơ sở (bỏ Bảo trì)
      const { data: instances, error: instErr } = await supabase
        .from('dungcu')
        .select('madc, soluong')
        .eq('maloaidc', eq.maloaidc)
        .eq('macs', input.macs)
        .neq('trangthai', 'Bảo trì');
      if (instErr) {
        await rollbackAll();
        throw new Error('Lỗi khi tìm dụng cụ: ' + instErr.message);
      }
      const rows = instances ?? [];

      if (phanbiet) {
        // TÁCH: chọn N mã chưa bận trong khung giờ -> N dòng soluong=1
        const freeMadc = rows.map(r => r.madc).filter(m => !busyMadc.has(m));
        if (freeMadc.length < eq.soluong) {
          await rollbackAll();
          throw new Error(`Dụng cụ không đủ trong khung giờ (cần ${eq.soluong}, còn ${freeMadc.length}).`);
        }
        const chosen = freeMadc.slice(0, eq.soluong);
        const { error } = await supabase.from('ct_thuedungcu').insert(
          chosen.map(madc => ({ maphieuthue, madc, dongiachothue: eq.dongiachothue, soluong: 1 })),
        );
        if (error) {
          await rollbackAll();
          throw new Error('Không thể tạo chi tiết thuê dụng cụ: ' + error.message);
        }
        chosen.forEach(m => busyMadc.add(m)); // tránh trùng cho dòng sau cùng phiếu
      } else {
        // GỘP: 1 dòng soluong=N. con = tổng tồn - đang bận giao giờ
        const tong = rows.reduce((s, r) => s + Number(r.soluong ?? 0), 0);
        const dangban = busyQtyByLoai.get(eq.maloaidc) ?? 0;
        const con = tong - dangban;
        if (con < eq.soluong) {
          await rollbackAll();
          throw new Error(`Dụng cụ không đủ trong khung giờ (cần ${eq.soluong}, còn ${con}).`);
        }
        const madcGop = rows[0]?.madc;
        if (!madcGop) {
          await rollbackAll();
          throw new Error('Loại dụng cụ chưa có trong kho cơ sở.');
        }
        const { error } = await supabase.from('ct_thuedungcu').insert({
          maphieuthue, madc: madcGop, dongiachothue: eq.dongiachothue, soluong: eq.soluong,
        });
        if (error) {
          await rollbackAll();
          throw new Error('Không thể tạo chi tiết thuê dụng cụ: ' + error.message);
        }
        busyQtyByLoai.set(eq.maloaidc, dangban + eq.soluong);
      }
    }
  }

  return { maphieuthue, tongtienphieuthue, trangthai: 'Đã xác nhận' };
}

// ─── Hủy phiếu cũ quá hạn (lazy cancel) ─────────────────────────────────────

/** Hủy các phiếu "Chưa thanh toán" được lập > 10 phút trước mà chưa thanh toán */
export async function expireOldBookings(): Promise<void> {
  // Sử dụng SQL để so sánh thời gian cho chính xác (tránh lệch timezone giữa server và DB)
  const { error } = await supabase.rpc('expire_old_bookings');
  
  if (error) {
    // Nếu chưa có function RPC thì dùng fallback query
    const cutoff = new Date(Date.now() - 10 * 60 * 1000).toISOString();
    
    const { data: expired } = await supabase
      .from('phieuthue')
      .select('maphieuthue')
      .eq('trangthai', 'Chưa thanh toán')
      .lt('created_at', cutoff);

    if (expired?.length) {
      const ids = expired.map(p => p.maphieuthue);
      await supabase.from('phieuthue').update({ trangthai: 'Đã hủy' }).in('maphieuthue', ids);
    }
  }
}

// ─── Lịch sử ─────────────────────────────────────────────────────────────────

export async function getHistoryByUserId(userId: string) {
  // Lấy makh từ taikhoan
  const { data: tk, error: tkErr } = await supabase
    .from('taikhoan')
    .select('makh')
    .eq('userid', userId)
    .single();

  if (tkErr || !tk?.makh) return { data: [], error: null };

  const { data, error } = await supabase
    .from('phieuthue')
    .select(`
      maphieuthue,
      ngaylap,
      tongtienphieuthue,
      trangthai,
      macs,
      coso (tencs, diachi),
      ct_thuesan (masan, giobd, giokt, thanhtien, san (tensan))
    `)
    .eq('makh', tk.makh)
    .order('maphieuthue', { ascending: false });

  return { data, error };
}

// ─── Chi tiết 1 phiếu ────────────────────────────────────────────────────────

export async function getDetailByMaPhieu(maphieuthue: string, userId: string) {
  // Xác thực owner
  const { data: tk } = await supabase
    .from('taikhoan')
    .select('makh')
    .eq('userid', userId)
    .single();

  if (!tk?.makh) return null;

  const { data, error } = await supabase
    .from('phieuthue')
    .select(`
      maphieuthue,
      ngaylap,
      tongtienthuesan,
      tongtienthuedc,
      tongtienphieuthue,
      phuongthuctt,
      trangthai,
      macs,
      coso (tencs, diachi, hotline),
      ct_thuesan (masan, giobd, giokt, thanhtien, san (tensan, dongiathuesan, loaithethao (tenloaithethao))),
      ct_thuedungcu (madc, dongiachothue, dungcu (loaidungcu (tenloaidc)))
    `)
    .eq('maphieuthue', maphieuthue)
    .eq('makh', tk.makh)
    .single();

  if (error) return null;
  return data;
}

// ─── Hủy phiếu thuê ──────────────────────────────────────────────────────────

export async function cancelPhieuThue(maphieuthue: string, userId: string): Promise<void> {
  // Xác thực owner
  const { data: tk } = await supabase
    .from('taikhoan')
    .select('makh')
    .eq('userid', userId)
    .single();

  if (!tk?.makh) throw new Error('Không tìm thấy tài khoản.');

  const { data: phieu, error: phieuErr } = await supabase
    .from('phieuthue')
    .select('maphieuthue, trangthai, ngaylap')
    .eq('maphieuthue', maphieuthue)
    .eq('makh', tk.makh)
    .single();

  if (phieuErr || !phieu) throw new Error('Không tìm thấy phiếu thuê.');
  if (phieu.trangthai === 'Đã hủy') throw new Error('Phiếu thuê đã bị hủy rồi.');

  // Kiểm tra ngày thuê chưa tới
  const today = new Date().toISOString().slice(0, 10);
  if (phieu.ngaylap < today) throw new Error('Không thể hủy phiếu thuê đã qua ngày.');

  // Lấy danh sách dụng cụ để trả về "Sẵn sàng"
  const { data: dcList } = await supabase
    .from('ct_thuedungcu')
    .select('madc')
    .eq('maphieuthue', maphieuthue);

  // Cập nhật trạng thái phiếu
  const { error: updateErr } = await supabase
    .from('phieuthue')
    .update({ trangthai: 'Đã hủy' })
    .eq('maphieuthue', maphieuthue);

  if (updateErr) throw new Error('Không thể hủy phiếu thuê: ' + updateErr.message);

  // Trả dụng cụ về "Sẵn sàng"
  if (dcList?.length) {
    const madcList = dcList.map((d: any) => d.madc);
    await supabase
      .from('dungcu')
      .update({ trangthai: 'Sẵn sàng' })
      .in('madc', madcList);
  }
}
