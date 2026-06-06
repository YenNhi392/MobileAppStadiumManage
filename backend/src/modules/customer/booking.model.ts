import { supabaseAdminClient as supabase } from '../../config/supabase.js';
import { getCustomerRankDiscount } from './customer-rank.service.js';

export async function generateMaPhieuThue(): Promise<string> {
  const { data, error } = await supabase.from('phieuthue').select('maphieuthue');
  if (error) throw new Error(error.message);
  const nextNumber = (data ?? []).length + 1;
  return `PT${String(nextNumber).padStart(4, '0')}`;
}

function toMinutes(time: string): number {
  const [h, m] = String(time).split(':').map(Number);
  return h * 60 + m;
}

function rangesOverlap(startA: string, endA: string, startB: string, endB: string) {
  return toMinutes(startA) < toMinutes(endB) && toMinutes(endA) > toMinutes(startB);
}

export function tinhSoGio(giobd: string, giokt: string): number {
  return (toMinutes(giokt) - toMinutes(giobd)) / 60;
}

export async function ensureKhachHang(userId: string): Promise<string> {
  const { data: tk, error: tkErr } = await supabase
    .from('taikhoan')
    .select('userid, makh, hovaten, sdt')
    .eq('userid', userId)
    .single();

  if (tkErr || !tk) throw new Error('Khong tim thay tai khoan.');
  if (tk.makh) return tk.makh as string;

  const { data: khList, error: khErr } = await supabase.from('khachhang').select('makh');
  if (khErr) throw new Error(`Loi dem khach hang: ${khErr.message}`);

  const makh = `KH${String((khList ?? []).length + 1).padStart(4, '0')}`;
  const { error: insertErr } = await supabase.from('khachhang').insert({
    makh,
    hovaten: tk.hovaten ?? '',
    sdt: tk.sdt ?? '',
    cccd: null,
    diachi: null,
    mahtv: null,
  });

  if (insertErr) throw new Error(`Khong the tao thong tin khach hang: ${insertErr.message}`);

  const { error: updateErr } = await supabase.from('taikhoan').update({ makh }).eq('userid', userId);

  if (updateErr) throw new Error(`Khong the cap nhat lien ket khach hang: ${updateErr.message}`);
  return makh;
}

export async function getKhachHangByUserId(userId: string): Promise<string | null> {
  const { data, error } = await supabase
    .from('taikhoan')
    .select('makh')
    .eq('userid', userId)
    .maybeSingle();

  if (error) throw new Error(`Khong the lay thong tin khach hang: ${error.message}`);
  return (data?.makh as string | null) ?? null;
}

export async function searchKhachHang(keyword: string) {
  const kw = (keyword ?? '').trim().replace(/[,()*]/g, '');
  if (!kw) return { data: [], error: null };
  return await supabase
    .from('khachhang')
    .select('makh, hovaten, sdt')
    .or(`sdt.ilike.%${kw}%,hovaten.ilike.%${kw}%`)
    .limit(10);
}

export async function ensureKhachHangByPhone(sdt: string, hovaten?: string): Promise<string> {
  const phone = (sdt ?? '').trim();
  if (!phone) throw new Error('Thieu so dien thoai khach hang.');

  const { data: found } = await supabase
    .from('khachhang')
    .select('makh')
    .eq('sdt', phone)
    .maybeSingle();

  if (found?.makh) return found.makh as string;

  const { data: khList, error: khErr } = await supabase.from('khachhang').select('makh');
  if (khErr) throw new Error(`Loi dem khach hang: ${khErr.message}`);

  const makh = `KH${String((khList ?? []).length + 1).padStart(4, '0')}`;
  const { error: insertErr } = await supabase.from('khachhang').insert({
    makh,
    hovaten: (hovaten ?? '').trim(),
    sdt: phone,
    cccd: null,
    diachi: null,
    mahtv: null,
  });

  if (insertErr) throw new Error(`Khong the tao khach hang moi: ${insertErr.message}`);
  return makh;
}

export interface CreatePhieuThueInput {
  makh: string;
  macs: string;
  ngaylap: string;
  ghichu?: string;
  trangthai?: string;
  phuongthuctt?: string;
  ngaythanhtoan?: string | null;
  slots: {
    masan: string;
    giobd: string;
    giokt: string;
    thanhtien: number;
  }[];
  equipment: {
    maloaidc: string;
    soluong: number;
    dongiachothue: number;
    thanhtien: number;
  }[];
}

function getSlotBaseAmount(slot: CreatePhieuThueInput['slots'][number]) {
  const amount = Math.round(Number(slot.thanhtien ?? 0));
  if (!Number.isFinite(amount)) return 0;
  return Math.max(0, amount);
}

async function computeTotals(input: CreatePhieuThueInput) {
  const rankDiscount = await getCustomerRankDiscount(input.makh);
  const discountRate = rankDiscount.tilegiamgia;
  const pricedSlots = input.slots.map((slot) => {
    const originalAmount = getSlotBaseAmount(slot);
    const discountAmount = Math.min(
      originalAmount,
      Math.round((originalAmount * discountRate) / 100),
    );

    return {
      ...slot,
      originalAmount,
      discountAmount,
      finalAmount: originalAmount - discountAmount,
    };
  });

  const tongtienthuesan = pricedSlots.reduce((sum, slot) => sum + slot.finalAmount, 0);
  const tongtienthuedc = input.equipment.reduce(
    (sum, item) => sum + Number(item.thanhtien ?? 0),
    0,
  );
  const tonggiamgia = pricedSlots.reduce((sum, slot) => sum + slot.discountAmount, 0);

  return {
    pricedSlots,
    tongtienthuesan,
    tongtienthuedc,
    tongtienphieuthue: tongtienthuesan + tongtienthuedc,
    tonggiamgia,
    tilegiamgia: discountRate,
    mahtv: rankDiscount.mahtv,
    tenhangkhachhang: rankDiscount.tenhtv,
  };
}

async function assertCourtAvailability(
  input: CreatePhieuThueInput,
  excludedBookingId?: string,
): Promise<void> {
  let query = supabase
    .from('phieuthue')
    .select('maphieuthue, ct_thuesan(masan, giobd, giokt)')
    .eq('macs', input.macs)
    .eq('ngaylap', input.ngaylap)
    .neq('trangthai', 'Đã hủy');

  if (excludedBookingId) {
    query = query.neq('maphieuthue', excludedBookingId);
  }

  const { data, error } = await query;
  if (error) throw new Error(`Khong the kiem tra lich san: ${error.message}`);

  for (const requestedSlot of input.slots) {
    for (const booking of data ?? []) {
      for (const occupiedSlot of (booking as any).ct_thuesan ?? []) {
        if (String(occupiedSlot.masan) !== String(requestedSlot.masan)) continue;
        if (
          rangesOverlap(
            String(requestedSlot.giobd),
            String(requestedSlot.giokt),
            String(occupiedSlot.giobd),
            String(occupiedSlot.giokt),
          )
        ) {
          throw new Error(
            `San ${requestedSlot.masan} da co lich trong khung ${requestedSlot.giobd} - ${requestedSlot.giokt}.`,
          );
        }
      }
    }
  }
}

async function buildEquipmentPlan(
  input: CreatePhieuThueInput,
  excludedBookingId?: string,
): Promise<
  Array<{
    madc: string;
    dongiachothue: number;
    soluong: number;
  }>
> {
  if (!input.equipment.length) return [];

  const newStart = Math.min(...input.slots.map((slot) => toMinutes(slot.giobd)));
  const newEnd = Math.max(...input.slots.map((slot) => toMinutes(slot.giokt)));
  const maloaidcs = Array.from(new Set(input.equipment.map((item) => item.maloaidc)));

  const { data: loaiRows, error: loaiErr } = await supabase
    .from('loaidungcu')
    .select('maloaidc, phanbiet')
    .in('maloaidc', maloaidcs);

  if (loaiErr) throw new Error(`Khong the tai danh sach loai dung cu: ${loaiErr.message}`);

  const phanbietMap = new Map<string, boolean>(
    (loaiRows ?? []).map((row: any) => [row.maloaidc, Boolean(row.phanbiet ?? true)]),
  );

  let overlapQuery = supabase
    .from('phieuthue')
    .select('maphieuthue, ct_thuesan(giobd, giokt)')
    .eq('macs', input.macs)
    .eq('ngaylap', input.ngaylap)
    .neq('trangthai', 'Đã hủy');

  if (excludedBookingId) {
    overlapQuery = overlapQuery.neq('maphieuthue', excludedBookingId);
  }

  const { data: otherBookings, error: otherErr } = await overlapQuery;
  if (otherErr) throw new Error(`Khong the kiem tra dung cu dang duoc thue: ${otherErr.message}`);

  const overlapIds: string[] = [];
  for (const booking of otherBookings ?? []) {
    const bookedSlots = (booking as any).ct_thuesan ?? [];
    if (!bookedSlots.length) continue;

    const bookedStart = Math.min(...bookedSlots.map((slot: any) => toMinutes(slot.giobd)));
    const bookedEnd = Math.max(...bookedSlots.map((slot: any) => toMinutes(slot.giokt)));

    if (bookedStart < newEnd && bookedEnd > newStart) {
      overlapIds.push((booking as any).maphieuthue);
    }
  }

  const busyMadc = new Set<string>();
  const busyQtyByLoai = new Map<string, number>();

  if (overlapIds.length > 0) {
    const { data: busyRows, error: busyErr } = await supabase
      .from('ct_thuedungcu')
      .select('madc, soluong, dungcu(maloaidc)')
      .in('maphieuthue', overlapIds);

    if (busyErr) throw new Error(`Khong the kiem tra dung cu bi trung lich: ${busyErr.message}`);

    for (const row of busyRows ?? []) {
      busyMadc.add((row as any).madc);
      const maloaidc = (row as any).dungcu?.maloaidc;
      if (maloaidc) {
        busyQtyByLoai.set(
          maloaidc,
          (busyQtyByLoai.get(maloaidc) ?? 0) + Number((row as any).soluong ?? 0),
        );
      }
    }
  }

  const plan: Array<{ madc: string; dongiachothue: number; soluong: number }> = [];

  for (const item of input.equipment) {
    const phanbiet = phanbietMap.get(item.maloaidc) ?? true;

    const { data: instances, error: instErr } = await supabase
      .from('dungcu')
      .select('madc, soluong')
      .eq('maloaidc', item.maloaidc)
      .eq('macs', input.macs)
      .neq('trangthai', 'Bảo trì');

    if (instErr) throw new Error(`Loi khi tim dung cu: ${instErr.message}`);

    const rows = instances ?? [];
    if (!rows.length) {
      throw new Error(`Loai dung cu ${item.maloaidc} chua co tai co so nay.`);
    }

    if (phanbiet) {
      const freeInstances = rows.map((row) => row.madc).filter((madc) => !busyMadc.has(madc));
      if (freeInstances.length < item.soluong) {
        throw new Error(
          `Dung cu ${item.maloaidc} khong du trong khung gio (can ${item.soluong}, con ${freeInstances.length}).`,
        );
      }

      const chosen = freeInstances.slice(0, item.soluong);
      for (const madc of chosen) {
        plan.push({
          madc,
          dongiachothue: Number(item.dongiachothue),
          soluong: 1,
        });
        busyMadc.add(madc);
      }
    } else {
      const totalQty = rows.reduce((sum, row) => sum + Number(row.soluong ?? 0), 0);
      const busyQty = busyQtyByLoai.get(item.maloaidc) ?? 0;
      const availableQty = totalQty - busyQty;

      if (availableQty < item.soluong) {
        throw new Error(
          `Dung cu ${item.maloaidc} khong du trong khung gio (can ${item.soluong}, con ${availableQty}).`,
        );
      }

      plan.push({
        madc: rows[0].madc,
        dongiachothue: Number(item.dongiachothue),
        soluong: Number(item.soluong),
      });

      busyQtyByLoai.set(item.maloaidc, busyQty + Number(item.soluong));
    }
  }

  return plan;
}

export async function assertBookingAvailability(
  input: CreatePhieuThueInput,
  excludedBookingId?: string,
): Promise<void> {
  await assertCourtAvailability(input, excludedBookingId);
  await buildEquipmentPlan(input, excludedBookingId);
}

export async function createPhieuThue(input: CreatePhieuThueInput) {
  await assertBookingAvailability(input);

  const maphieuthue = await generateMaPhieuThue();
  const {
    pricedSlots,
    tongtienthuesan,
    tongtienthuedc,
    tongtienphieuthue,
    tonggiamgia,
    tilegiamgia,
    mahtv,
    tenhangkhachhang,
  } = await computeTotals(input);

  const { error: phieuErr } = await supabase.from('phieuthue').insert({
    maphieuthue,
    ngaylap: input.ngaylap,
    tongtienthuesan,
    tongtienthuedc,
    tongtienthechandc: 0,
    tongtienphieuthue,
    phuongthuctt: input.phuongthuctt ?? 'PayOS',
    trangthai: input.trangthai ?? 'Chưa thanh toán',
    ngaythanhtoan: input.ngaythanhtoan ?? null,
    makh: input.makh,
    macs: input.macs,
  });

  if (phieuErr) throw new Error(`Khong the tao phieu thue: ${phieuErr.message}`);

  const { error: ctSanErr } = await supabase.from('ct_thuesan').insert(
    pricedSlots.map((slot) => ({
      maphieuthue,
      masan: slot.masan,
      giobd: slot.giobd,
      giokt: slot.giokt,
      phuthu: 0,
      giamgia: slot.discountAmount,
      thanhtien: slot.finalAmount,
    })),
  );

  if (ctSanErr) {
    await supabase.from('phieuthue').delete().eq('maphieuthue', maphieuthue);
    throw new Error(`Khong the tao chi tiet thue san: ${ctSanErr.message}`);
  }

  try {
    const equipmentPlan = await buildEquipmentPlan(input);
    if (equipmentPlan.length > 0) {
      const { error: equipmentErr } = await supabase.from('ct_thuedungcu').insert(
        equipmentPlan.map((item) => ({
          maphieuthue,
          madc: item.madc,
          dongiachothue: item.dongiachothue,
          soluong: item.soluong,
        })),
      );

      if (equipmentErr) {
        throw new Error(`Khong the tao chi tiet thue dung cu: ${equipmentErr.message}`);
      }
    }
  } catch (error) {
    await supabase.from('ct_thuedungcu').delete().eq('maphieuthue', maphieuthue);
    await supabase.from('ct_thuesan').delete().eq('maphieuthue', maphieuthue);
    await supabase.from('phieuthue').delete().eq('maphieuthue', maphieuthue);
    throw error;
  }

  return {
    maphieuthue,
    tongtienthuesan,
    tongtienthuedc,
    tongtienphieuthue,
    tonggiamgia,
    tilegiamgia,
    mahtv,
    tenhangkhachhang,
    trangthai: input.trangthai ?? 'Chưa thanh toán',
  };
}

export async function expireOldBookings(): Promise<void> {
  const { error } = await supabase.rpc('expire_old_bookings');
  if (error) {
    const now = new Date().toISOString();
    const { data: expired } = await supabase
      .from('payments')
      .select('id, maphieuthue')
      .in('status', ['PENDING', 'PROCESSING', 'UNDERPAID'])
      .lt('expires_at', now);

    if (expired?.length) {
      await supabase
        .from('payments')
        .update({
          status: 'EXPIRED',
          canceled_at: now,
          cancel_reason: 'Hết hạn thanh toán',
        })
        .in('id', expired.map((item) => item.id));

      const bookingIds = expired.map((item) => item.maphieuthue).filter(Boolean);
      if (bookingIds.length > 0) {
        await supabase
          .from('phieuthue')
          .update({ trangthai: 'Đã hủy' })
          .in('maphieuthue', bookingIds)
          .eq('trangthai', 'Chưa thanh toán');
      }
    }
  }
}

export async function getHistoryByUserId(userId: string) {
  const makh = await getKhachHangByUserId(userId);
  if (!makh) return { data: [], error: null };

  const { data, error } = await supabase
    .from('phieuthue')
    .select(
      `
      maphieuthue,
      ngaylap,
      tongtienphieuthue,
      trangthai,
      macs,
      coso (tencs, diachi),
      ct_thuesan (masan, giobd, giokt, giamgia, thanhtien, san (tensan)),
      payments (order_code, payment_link_id, status, expires_at)
    `,
    )
    .eq('makh', makh)
    .order('maphieuthue', { ascending: false });

  return { data, error };
}

export async function getDetailByMaPhieu(maphieuthue: string, userId: string) {
  const makh = await getKhachHangByUserId(userId);
  if (!makh) return null;

  const { data, error } = await supabase
    .from('phieuthue')
    .select(
      `
      maphieuthue,
      ngaylap,
      tongtienthuesan,
      tongtienthuedc,
      tongtienphieuthue,
      phuongthuctt,
      trangthai,
      macs,
      khachhang (hovaten, sdt),
      coso (tencs, diachi, hotline),
      ct_thuesan (masan, giobd, giokt, giamgia, thanhtien, san (tensan, dongiathuesan, loaithethao (tenloaithethao))),
      ct_thuedungcu (madc, soluong, dongiachothue, dungcu (loaidungcu (tenloaidc))),
      payments (order_code, payment_link_id, status, expires_at, paid_at, canceled_at)
    `,
    )
    .eq('maphieuthue', maphieuthue)
    .eq('makh', makh)
    .single();

  if (error) return null;
  return data;
}

export async function cancelPhieuThue(maphieuthue: string, userId: string): Promise<void> {
  const makh = await getKhachHangByUserId(userId);
  if (!makh) throw new Error('Khong tim thay tai khoan.');

  const { data: phieu, error: phieuErr } = await supabase
    .from('phieuthue')
    .select('maphieuthue, trangthai, ngaylap')
    .eq('maphieuthue', maphieuthue)
    .eq('makh', makh)
    .single();

  if (phieuErr || !phieu) throw new Error('Khong tim thay phieu thue.');
  if (phieu.trangthai === 'Đã hủy') throw new Error('Phieu thue da bi huy roi.');

  const today = new Date().toISOString().slice(0, 10);
  if (phieu.ngaylap < today) throw new Error('Khong the huy phieu thue da qua ngay.');

  await cancelPhieuThueById(maphieuthue);
}

export async function cancelPhieuThueById(maphieuthue: string): Promise<void> {
  const { data: dcList } = await supabase
    .from('ct_thuedungcu')
    .select('madc')
    .eq('maphieuthue', maphieuthue);

  const { error: updateErr } = await supabase
    .from('phieuthue')
    .update({ trangthai: 'Đã hủy' })
    .eq('maphieuthue', maphieuthue);

  if (updateErr) throw new Error(`Khong the huy phieu thue: ${updateErr.message}`);

  if (dcList?.length) {
    await supabase
      .from('dungcu')
      .update({ trangthai: 'Sẵn sàng' })
      .in(
        'madc',
        dcList.map((item: any) => item.madc),
      );
  }
}

export async function deletePendingBooking(maphieuthue: string): Promise<void> {
  await supabase.from('payments').delete().eq('maphieuthue', maphieuthue);
  await supabase.from('ct_thuedungcu').delete().eq('maphieuthue', maphieuthue);
  await supabase.from('ct_thuesan').delete().eq('maphieuthue', maphieuthue);
  await supabase.from('phieuthue').delete().eq('maphieuthue', maphieuthue);
}
