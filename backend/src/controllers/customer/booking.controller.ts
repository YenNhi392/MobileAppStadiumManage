import { Request, Response } from 'express';
import * as bookingModel from '../../modules/customer/booking.model.js';

// ─── Tạo phiếu thuê ──────────────────────────────────────────────────────────
export const createPhieuThue = async (req: Request, res: Response) => {
  try {
    const userId = req.authUser!.userId;

    // Nhận mảng `slots` thay vì các biến đơn lẻ
    const { macs, ngaylap, slots, equipment = [], ghichu } = req.body;

    // Validate bắt buộc theo cấu trúc mới
    if (!macs || !ngaylap || !slots || !Array.isArray(slots) || slots.length === 0) {
      return res.status(400).json({ message: 'Thiếu thông tin bắt buộc: macs, ngaylap, hoặc danh sách sân (slots).' });
    }

    // Validate ngày không được là quá khứ
    const today = new Date().toISOString().slice(0, 10);
    if (ngaylap < today) {
      return res.status(400).json({ message: 'Không thể đặt sân cho ngày đã qua.' });
    }

    // Validate giờ từng slot
    for (const slot of slots) {
      if (!slot.masan || !slot.giobd || !slot.giokt || slot.thanhtien === undefined) {
         return res.status(400).json({ message: 'Thông tin slot sân không hợp lệ.' });
      }
      const [hBd, mBd] = slot.giobd.split(':').map(Number);
      const [hKt, mKt] = slot.giokt.split(':').map(Number);
      const bdMin = hBd * 60 + mBd;
      const ktMin = hKt * 60 + mKt;
      if (bdMin >= ktMin) {
        return res.status(400).json({ message: `Giờ bắt đầu phải trước giờ kết thúc (Sân ${slot.masan}).` });
      }
    }

    // Lazy-create khachhang nếu chưa có
    const makh = await bookingModel.ensureKhachHang(userId);

    // Truyền cấu trúc mới sang Model
    const result = await bookingModel.createPhieuThue({
      makh,
      macs,
      ngaylap,
      ghichu,
      slots: slots.map((s: any) => ({
        masan: s.masan,
        giobd: s.giobd,
        giokt: s.giokt,
        thanhtien: Number(s.thanhtien)
      })),
      equipment: equipment.map((e: any) => ({
        maloaidc: e.maloaidc,
        soluong: Number(e.soluong),
        dongiachothue: Number(e.dongiachothue),
        thanhtien: Number(e.thanhtien) // Bắt buộc nhận thanhtien từ FE
      }))
    });

    return res.status(201).json(result);
  } catch (error: any) {
    return res.status(500).json({ message: error.message ?? 'Lỗi tạo phiếu thuê.' });
  }
};

// ─── Lịch sử đặt sân ─────────────────────────────────────────────────────────
export const getHistory = async (req: Request, res: Response) => {
  try {
    const userId = req.authUser!.userId;

    const { data, error } = await bookingModel.getHistoryByUserId(userId);

    if (error) throw error;

    return res.status(200).json(data ?? []);
  } catch (error: any) {
    return res.status(500).json({ message: error.message ?? 'Lỗi lấy lịch sử đặt sân.' });
  }
};

// ─── Chi tiết 1 phiếu ────────────────────────────────────────────────────────
export const getDetail = async (req: Request, res: Response) => {
  try {
    const userId = req.authUser!.userId;
    const maphieuthue = String(req.params.maphieuthue);

    const data = await bookingModel.getDetailByMaPhieu(maphieuthue, userId);

    if (!data) {
      return res.status(404).json({ message: 'Không tìm thấy phiếu thuê.' });
    }

    return res.status(200).json(data);
  } catch (error: any) {
    return res.status(500).json({ message: error.message ?? 'Lỗi lấy chi tiết phiếu thuê.' });
  }
};

// ─── Hủy phiếu thuê ──────────────────────────────────────────────────────────
export const cancelBooking = async (req: Request, res: Response) => {
  try {
    const userId = req.authUser!.userId;
    const maphieuthue = String(req.params.maphieuthue);

    await bookingModel.cancelPhieuThue(maphieuthue, userId);

    return res.status(200).json({ message: 'Hủy đặt sân thành công.' });
  } catch (error: any) {
    const status = error.message.includes('đã qua') || error.message.includes('đã bị hủy') ? 400 : 500;
    return res.status(status).json({ message: error.message ?? 'Lỗi hủy phiếu thuê.' });
  }
};
