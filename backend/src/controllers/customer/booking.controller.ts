import { Request, Response } from 'express';
import * as bookingModel from '../../modules/customer/booking.model.js';

// ─── Tạo phiếu thuê ──────────────────────────────────────────────────────────
export const createPhieuThue = async (req: Request, res: Response) => {
  try {
    const userId = req.authUser!.userId;

    const { macs, ngaylap, masan, giobd, giokt, thanhtienSan, equipment = [], ghichu } = req.body;

    // Validate bắt buộc
    if (!macs || !ngaylap || !masan || !giobd || !giokt || thanhtienSan === undefined) {
      return res.status(400).json({ message: 'Thiếu thông tin bắt buộc: macs, ngaylap, masan, giobd, giokt, thanhtienSan.' });
    }

    // Validate ngày không được là quá khứ
    const today = new Date().toISOString().slice(0, 10);
    if (ngaylap < today) {
      return res.status(400).json({ message: 'Không thể đặt sân cho ngày đã qua.' });
    }

    // Validate giobd < giokt
    const [hBd, mBd] = giobd.split(':').map(Number);
    const [hKt, mKt] = giokt.split(':').map(Number);
    const bdMin = hBd * 60 + mBd;
    const ktMin = hKt * 60 + mKt;
    if (bdMin >= ktMin) {
      return res.status(400).json({ message: 'Giờ bắt đầu phải trước giờ kết thúc.' });
    }

    const soGio = bookingModel.tinhSoGio(giobd, giokt);

    // Lazy-create khachhang nếu chưa có
    const makh = await bookingModel.ensureKhachHang(userId);

    const result = await bookingModel.createPhieuThue({
      makh,
      macs,
      ngaylap,
      ghichu,
      masan,
      giobd,
      giokt,
      thanhtienSan: Number(thanhtienSan),
      equipment: equipment.map((e: any) => ({
        maloaidc: e.maloaidc,
        soluong: Number(e.soluong),
        dongiachothue: Number(e.dongiachothue),
      })),
      soGio,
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
