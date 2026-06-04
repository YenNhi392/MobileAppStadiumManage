import { Request, Response } from 'express';
import * as bookingModel from '../../modules/customer/booking.model.js';

// ─── Tìm khách hàng theo SĐT hoặc tên ───────────────────────────────────────
export const timKhachHang = async (req: Request, res: Response) => {
  try {
    // Hỗ trợ cả ?q= (từ khoá chung) lẫn ?sdt= (tương thích cũ)
    const keyword = String(req.query.q ?? req.query.sdt ?? '').trim();
    if (!keyword) {
      return res.status(200).json({ data: [] });
    }

    const { data, error } = await bookingModel.searchKhachHang(keyword);
    if (error) throw error;

    return res.status(200).json({ data: data ?? [] });
  } catch (error: any) {
    return res.status(500).json({ message: error.message ?? 'Lỗi tìm khách hàng.' });
  }
};

// ─── Staff tạo phiếu thuê hộ khách ──────────────────────────────────────────
export const createPhieuThueByStaff = async (req: Request, res: Response) => {
  try {
    const { sdt, hovaten, macs, ngaylap, slots, equipment = [], ghichu } = req.body;

    if (!sdt) {
      return res.status(400).json({ message: 'Thiếu số điện thoại khách hàng (sdt).' });
    }
    if (!macs || !ngaylap || !Array.isArray(slots) || slots.length === 0) {
      return res.status(400).json({
        message: 'Thiếu thông tin bắt buộc: macs, ngaylap, hoặc danh sách sân (slots).',
      });
    }

    const today = new Date().toISOString().slice(0, 10);
    if (ngaylap < today) {
      return res.status(400).json({ message: 'Không thể đặt sân cho ngày đã qua.' });
    }

    for (const slot of slots) {
      if (!slot.masan || !slot.giobd || !slot.giokt || slot.thanhtien === undefined) {
        return res.status(400).json({ message: 'Thông tin slot sân không hợp lệ.' });
      }
      const [hBd, mBd] = String(slot.giobd).split(':').map(Number);
      const [hKt, mKt] = String(slot.giokt).split(':').map(Number);
      if (hBd * 60 + mBd >= hKt * 60 + mKt) {
        return res
          .status(400)
          .json({ message: `Giờ bắt đầu phải trước giờ kết thúc (Sân ${slot.masan}).` });
      }
    }

    // Tìm/tạo khách hàng theo SĐT (khách vãng lai nếu chưa có)
    const makh = await bookingModel.ensureKhachHangByPhone(sdt, hovaten);

    const result = await bookingModel.createPhieuThue({
      makh,
      macs,
      ngaylap,
      ghichu,
      slots: slots.map((s: any) => ({
        masan: s.masan,
        giobd: s.giobd,
        giokt: s.giokt,
        thanhtien: Number(s.thanhtien),
      })),
      equipment: (equipment ?? []).map((e: any) => ({
        maloaidc: e.maloaidc,
        soluong: Number(e.soluong),
        dongiachothue: Number(e.dongiachothue),
        thanhtien: Number(e.thanhtien),
      })),
    });

    return res.status(201).json(result);
  } catch (error: any) {
    return res.status(500).json({ message: error.message ?? 'Lỗi tạo phiếu thuê.' });
  }
};
