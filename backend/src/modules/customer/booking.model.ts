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
      is_delete: 0,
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

// ─── Tạo phiếu thuê ─────────────────────────────────────────────────────────

export interface CreatePhieuThueInput {
  makh: string;
  macs: string;
  ngaylap: string;           // 'YYYY-MM-DD'
  ghichu?: string;
  // Thông tin 1 sân (1 phiếu = 1 sân)
  masan: string;
  giobd: string;             // 'HH:mm'
  giokt: string;             // 'HH:mm'
  thanhtienSan: number;      // tiền thuê sân (tính sẵn từ FE hoặc BE tính lại)
  // Dụng cụ (chọn theo loại, số lượng)
  equipment: {
    maloaidc: string;
    soluong: number;
    dongiachothue: number;   // giá/giờ của loại đó
  }[];
  soGio: number;             // tổng số giờ thuê sân (để tính tiền dụng cụ)
}

export async function createPhieuThue(input: CreatePhieuThueInput) {
  const maphieuthue = await generateMaPhieuThue();
  const ngaylap = new Date().toISOString();

  // Tính tổng tiền dụng cụ
  const tongtienthuedc = input.equipment.reduce(
    (sum, e) => sum + e.dongiachothue * e.soluong * input.soGio,
    0,
  );

  const tongtienthuesan = input.thanhtienSan;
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

  // 2. Insert ct_thuesan (1 dòng duy nhất)
  const { error: ctErr } = await supabase.from('ct_thuesan').insert({
    maphieuthue,
    masan: input.masan,
    giobd: input.giobd,
    giokt: input.giokt,
    phuthu: 0,
    giamgia: 0,
    thanhtien: tongtienthuesan,
  });

  if (ctErr) {
    // Rollback phieuthue
    await supabase.from('phieuthue').delete().eq('maphieuthue', maphieuthue);
    throw new Error('Không thể tạo chi tiết thuê sân: ' + ctErr.message);
  }

  // 3. Nếu có dụng cụ: tìm N cái vật lý còn Sẵn sàng rồi insert ct_thuedungcu
  if (input.equipment.length > 0) {
    for (const eq of input.equipment) {
      // Lấy đúng N cái vật lý còn sẵn sàng thuộc loại này và cơ sở này
      const { data: dcList, error: dcErr } = await supabase
        .from('dungcu')
        .select('madc, dongiachothue')
        .eq('maloaidc', eq.maloaidc)
        .eq('macs', input.macs)
        .eq('trangthai', 'Sẵn sàng')
        .eq('is_delete', 0)
        .limit(eq.soluong);

      if (dcErr) throw new Error('Lỗi khi tìm dụng cụ: ' + dcErr.message);

      if (!dcList || dcList.length < eq.soluong) {
        // Rollback
        await supabase.from('ct_thuesan').delete().eq('maphieuthue', maphieuthue);
        await supabase.from('phieuthue').delete().eq('maphieuthue', maphieuthue);
        throw new Error(`Dụng cụ "${eq.maloaidc}" không đủ số lượng (cần ${eq.soluong}, còn ${dcList?.length ?? 0}).`);
      }

      // Insert ct_thuedungcu cho từng cái vật lý
      const ctDcRows = dcList.map((dc: any) => ({
        maphieuthue,
        madc: dc.madc,
        dongiachothue: dc.dongiachothue ?? eq.dongiachothue,
        sotienthechan: 0,
      }));

      const { error: ctDcErr } = await supabase.from('ct_thuedungcu').insert(ctDcRows);

      if (ctDcErr) {
        await supabase.from('ct_thuesan').delete().eq('maphieuthue', maphieuthue);
        await supabase.from('phieuthue').delete().eq('maphieuthue', maphieuthue);
        throw new Error('Không thể tạo chi tiết thuê dụng cụ: ' + ctDcErr.message);
      }

      // Cập nhật trạng thái dụng cụ → "Đang thuê"
      const danhSachMaDc = dcList.map((dc: any) => dc.madc);
      await supabase
        .from('dungcu')
        .update({ trangthai: 'Đang thuê' })
        .in('madc', danhSachMaDc);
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
