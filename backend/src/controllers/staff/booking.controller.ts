import { Request, Response } from 'express';
import * as bookingModel from '../../modules/customer/booking.model.js';
import * as paymentModel from '../../modules/payment/payment.model.js';

export const timKhachHang = async (req: Request, res: Response) => {
  try {
    const keyword = String(req.query.q ?? req.query.sdt ?? '').trim();
    if (!keyword) {
      return res.status(200).json({ data: [] });
    }

    const { data, error } = await bookingModel.searchKhachHang(keyword);
    if (error) throw error;
    return res.status(200).json({ data: data ?? [] });
  } catch (error: any) {
    return res.status(500).json({ message: error.message ?? 'Loi tim khach hang.' });
  }
};

export const createPhieuThueByStaff = async (req: Request, res: Response) => {
  try {
    const { sdt, hovaten, macs, ngaylap, slots, equipment = [], ghichu } = req.body;

    if (!sdt) {
      return res.status(400).json({ message: 'Thieu so dien thoai khach hang (sdt).' });
    }
    if (!macs || !ngaylap || !Array.isArray(slots) || slots.length === 0) {
      return res.status(400).json({
        message: 'Thieu thong tin bat buoc: macs, ngaylap hoac danh sach san.',
      });
    }

    const today = new Date().toISOString().slice(0, 10);
    if (ngaylap < today) {
      return res.status(400).json({ message: 'Khong the dat san cho ngay da qua.' });
    }

    for (const slot of slots) {
      if (!slot.masan || !slot.giobd || !slot.giokt || slot.thanhtien === undefined) {
        return res.status(400).json({ message: 'Thong tin slot san khong hop le.' });
      }
      const [hBd, mBd] = String(slot.giobd).split(':').map(Number);
      const [hKt, mKt] = String(slot.giokt).split(':').map(Number);
      if (hBd * 60 + mBd >= hKt * 60 + mKt) {
        return res
          .status(400)
          .json({ message: `Gio bat dau phai truoc gio ket thuc (San ${slot.masan}).` });
      }
    }

    const makh = await bookingModel.ensureKhachHangByPhone(sdt, hovaten);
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
      equipment: (equipment ?? []).map((item: any) => ({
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

export const getPaymentStatusByStaff = async (req: Request, res: Response) => {
  try {
    const maphieuthue = String(req.params.maphieuthue);
    const forceSync = String(req.query.force ?? 'false') === 'true';
    const payment = await paymentModel.getPaymentStatusForBooking(maphieuthue, { forceSync });
    return res.status(200).json(payment);
  } catch (error: any) {
    return res.status(500).json({ message: error.message ?? 'Loi lay trang thai thanh toan.' });
  }
};

export const recreatePaymentByStaff = async (req: Request, res: Response) => {
  try {
    const maphieuthue = String(req.params.maphieuthue);
    const payment = await paymentModel.recreatePaymentForBooking(maphieuthue);
    return res.status(200).json(payment);
  } catch (error: any) {
    return res.status(500).json({ message: error.message ?? 'Loi tao lai ma thanh toan.' });
  }
};
