import { Request, Response } from 'express';
import * as bookingModel from '../../modules/customer/booking.model.js';
import * as paymentModel from '../../modules/payment/payment.model.js';

function validateSlots(slots: any[], ngaylap: string) {
  const vnTime = new Date(new Date().getTime() + 7 * 60 * 60 * 1000);
  const currentHour = vnTime.getUTCHours();
  const currentMinute = vnTime.getUTCMinutes();
  const todayStr = vnTime.toISOString().slice(0, 10);

  for (const slot of slots) {
    if (!slot.masan || !slot.giobd || !slot.giokt || slot.thanhtien === undefined) {
      return 'Thong tin slot san khong hop le.';
    }
    const [hBd, mBd] = String(slot.giobd).split(':').map(Number);
    const [hKt, mKt] = String(slot.giokt).split(':').map(Number);
    if (hBd * 60 + mBd >= hKt * 60 + mKt) {
      return `Gio bat dau phai truoc gio ket thuc (San ${slot.masan}).`;
    }

    if (ngaylap === todayStr) {
      if (hBd < currentHour || (hBd === currentHour && mBd <= currentMinute)) {
        return `Khong the dat san vao khung gio da qua (San ${slot.masan}, ${slot.giobd}).`;
      }
    }
  }
  return null;
}

export const createPhieuThue = async (req: Request, res: Response) => {
  try {
    const userId = req.authUser!.userId;
    const { macs, ngaylap, slots, equipment = [], ghichu } = req.body;

    if (!macs || !ngaylap || !Array.isArray(slots) || slots.length === 0) {
      return res.status(400).json({
        message: 'Thieu thong tin bat buoc: macs, ngaylap hoac danh sach san.',
      });
    }

    const vnTime = new Date(new Date().getTime() + 7 * 60 * 60 * 1000);
    const today = vnTime.toISOString().slice(0, 10);
    if (ngaylap < today) {
      return res.status(400).json({ message: 'Khong the dat san cho ngay da qua.' });
    }

    const slotError = validateSlots(slots, ngaylap);
    if (slotError) {
      return res.status(400).json({ message: slotError });
    }

    const makh = await bookingModel.ensureKhachHang(userId);
    const result = await bookingModel.createPhieuThue({
      makh,
      macs,
      ngaylap,
      ghichu,
      slots: slots.map((slot: any) => ({
        masan: slot.masan,
        giobd: slot.giobd,
        giokt: slot.giokt,
        thanhtien: Number(slot.thanhtien),
      })),
      equipment: equipment.map((item: any) => ({
        maloaidc: item.maloaidc,
        soluong: Number(item.soluong),
        dongiachothue: Number(item.dongiachothue),
        thanhtien: Number(item.thanhtien),
      })),
    });

    try {
      const payment = await paymentModel.createPaymentForBooking(result.maphieuthue);
      return res.status(201).json({ ...result, bookingId: result.maphieuthue, payment: payment.payment });
    } catch (paymentError: any) {
      await bookingModel.deletePendingBooking(result.maphieuthue);
      throw paymentError;
    }
  } catch (error: any) {
    return res.status(500).json({ message: error.message ?? 'Loi tao phieu thue.' });
  }
};

export const getHistory = async (req: Request, res: Response) => {
  try {
    const userId = req.authUser!.userId;
    const { data, error } = await bookingModel.getHistoryByUserId(userId);
    if (error) throw error;
    return res.status(200).json(data ?? []);
  } catch (error: any) {
    return res.status(500).json({ message: error.message ?? 'Loi lay lich su dat san.' });
  }
};

export const getPaymentStatus = async (req: Request, res: Response) => {
  try {
    const userId = req.authUser!.userId;
    const maphieuthue = String(req.params.maphieuthue);
    const detail = await bookingModel.getDetailByMaPhieu(maphieuthue, userId);

    if (!detail) {
      return res.status(404).json({ message: 'Khong tim thay phieu thue.' });
    }

    const forceSync = String(req.query.force ?? 'false') === 'true';
    const payment = await paymentModel.getPaymentStatusForBooking(maphieuthue, { forceSync });
    return res.status(200).json(payment);
  } catch (error: any) {
    return res.status(500).json({ message: error.message ?? 'Loi lay trang thai thanh toan.' });
  }
};

export const recreatePayment = async (req: Request, res: Response) => {
  try {
    const userId = req.authUser!.userId;
    const maphieuthue = String(req.params.maphieuthue);
    const detail = await bookingModel.getDetailByMaPhieu(maphieuthue, userId);

    if (!detail) {
      return res.status(404).json({ message: 'Khong tim thay phieu thue.' });
    }

    const payment = await paymentModel.recreatePaymentForBooking(maphieuthue);
    return res.status(200).json(payment);
  } catch (error: any) {
    return res.status(500).json({ message: error.message ?? 'Loi tao lai ma thanh toan.' });
  }
};

export const getDetail = async (req: Request, res: Response) => {
  try {
    const userId = req.authUser!.userId;
    const maphieuthue = String(req.params.maphieuthue);
    const data = await bookingModel.getDetailByMaPhieu(maphieuthue, userId);

    if (!data) {
      return res.status(404).json({ message: 'Khong tim thay phieu thue.' });
    }

    return res.status(200).json(data);
  } catch (error: any) {
    return res.status(500).json({ message: error.message ?? 'Loi lay chi tiet phieu thue.' });
  }
};

export const cancelBooking = async (req: Request, res: Response) => {
  try {
    const userId = req.authUser!.userId;
    const maphieuthue = String(req.params.maphieuthue);

    await paymentModel.cancelActivePaymentForBooking(maphieuthue, 'Khach hang huy dat san');
    await bookingModel.cancelPhieuThue(maphieuthue, userId);

    return res.status(200).json({ message: 'Huy dat san thanh cong.' });
  } catch (error: any) {
    const message = error.message ?? 'Loi huy phieu thue.';
    const status =
      message.includes('da qua') || message.includes('da bi huy') || message.includes('Khong tim thay')
        ? 400
        : 500;
    return res.status(status).json({ message });
  }
};
