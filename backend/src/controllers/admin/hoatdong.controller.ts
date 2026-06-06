import { Request, Response } from 'express';
import { asyncHandler } from '../../common/asynchandler.js';
import { HttpError } from '../../common/httperror.js';
import * as hoatdongModel from '../../modules/admin/hoatdong.model.js';
import * as paymentModel from '../../modules/payment/payment.model.js';

const fmtGio = (g?: string) => (g ? String(g).slice(0, 5) : '');

const suyRaStatus = (trangthai?: string): string => {
  const t = (trangthai ?? '').toLowerCase();
  if (t.includes('đang thuê')) return 'renting';
  if (t.includes('đã thanh toán') || t.includes('hoàn thành')) return 'completed';
  return 'pending_checkin';
};

/** GET /admin/hoatdong?macs=&date=YYYY-MM-DD */
export const getHoatDong = asyncHandler(async (req: Request, res: Response) => {
  const macs = (req.query.macs as string) || undefined;
  const date =
    (req.query.date as string) || new Date().toISOString().slice(0, 10);

  const { data, error } = await hoatdongModel.getHoatDongTrongNgay(macs, date);
  if (error) throw error;

  const items = (data ?? []).map((p: any) => {
    const ct = p.ct_thuesan?.[0];
    return {
      orderId: p.maphieuthue,
      court: ct?.san?.tensan ?? '—',
      image: ct?.san?.hinhanh ?? null,
      time: ct ? `${fmtGio(ct.giobd)} - ${fmtGio(ct.giokt)}` : '',
      date: String(p.ngaylap ?? '').slice(0, 10),
      hasEquipment: (p.ct_thuedungcu ?? []).length > 0,
      trangthai: p.trangthai,
      status: suyRaStatus(p.trangthai),
    };
  });

  res.json({ message: 'OK', data: items, tongKhach: items.length });
});

/** POST /admin/hoatdong/:id/cho-thue-dungcu */
export const choThueDungCu = asyncHandler(async (req: Request, res: Response) => {
  const id = req.params.id as string;
  if (!id) throw new HttpError(400, 'Thiếu mã phiếu thuê.');
  const { error } = await hoatdongModel.xacNhanChoThueDungCu(id);
  if (error) throw error;
  res.json({ message: 'Đã xác nhận cho thuê dụng cụ.' });
});

/** POST /admin/hoatdong/:id/tra-dungcu */
export const traDungCu = asyncHandler(async (req: Request, res: Response) => {
  const id = req.params.id as string;
  if (!id) throw new HttpError(400, 'Thiếu mã phiếu thuê.');
  const { error } = await hoatdongModel.xacNhanTraDungCu(id);
  if (error) throw error;
  res.json({ message: 'Đã xác nhận trả dụng cụ.' });
});

/** POST /admin/hoatdong/:id/thanh-toan-phat-sinh  body: { soTien } */
export const thanhToanPhatSinh = asyncHandler(
  async (req: Request, res: Response) => {
    const id = req.params.id as string;
    if (!id) throw new HttpError(400, 'Thiếu mã phiếu thuê.');
    const soTien = Number(req.body?.soTien ?? 0);
    const { error, data } = await hoatdongModel.thanhToanPhatSinh(id, soTien);
    if (error) throw error;
    res.json({ message: 'Đã thanh toán phát sinh.', data });
  },
);

/** POST /admin/hoatdong/:id/thanh-toan-phat-sinh/payment  body: { soTien } */
export const taoThanhToanPhatSinh = asyncHandler(
  async (req: Request, res: Response) => {
    const id = req.params.id as string;
    if (!id) throw new HttpError(400, 'Thiếu mã phiếu thuê.');
    const soTien = Number(req.body?.soTien ?? 0);
    const data = await paymentModel.createExtraFeePaymentForBooking(id, soTien);
    res.status(201).json(data);
  },
);

/** GET /admin/hoatdong/:id/thanh-toan-phat-sinh/payment-status?force=true */
export const getTrangThaiThanhToanPhatSinh = asyncHandler(
  async (req: Request, res: Response) => {
    const id = req.params.id as string;
    if (!id) throw new HttpError(400, 'Thiếu mã phiếu thuê.');
    const forceSync = String(req.query.force ?? '').toLowerCase() === 'true';
    const data = await paymentModel.getExtraFeePaymentStatusForBooking(id, { forceSync });
    res.json(data);
  },
);

/** POST /admin/hoatdong/:id/thanh-toan-phat-sinh/payment/recreate  body: { soTien } */
export const taoLaiThanhToanPhatSinh = asyncHandler(
  async (req: Request, res: Response) => {
    const id = req.params.id as string;
    if (!id) throw new HttpError(400, 'Thiếu mã phiếu thuê.');
    const soTien = Number(req.body?.soTien ?? 0);
    const data = await paymentModel.recreateExtraFeePaymentForBooking(id, soTien);
    res.json(data);
  },
);
