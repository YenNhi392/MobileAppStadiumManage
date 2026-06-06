import { Request, Response } from 'express';
import { asyncHandler } from '../../common/asynchandler.js';
import { HttpError } from '../../common/httperror.js';
import * as hoatdongModel from '../../modules/admin/hoatdong.model.js';
import * as paymentModel from '../../modules/payment/payment.model.js';

/**
 * Manager hoạt động controller – tái sử dụng model admin.
 * Quản lý sẽ truyền macs (cơ sở của mình) qua query params.
 */

const fmtGio = (g?: string) => (g ? String(g).slice(0, 5) : '');

const suyRaStatus = (trangthai?: string): string => {
  const t = (trangthai ?? '').toLowerCase();
  if (t.includes('đang thuê')) return 'renting';
  if (t.includes('đã thanh toán') || t.includes('hoàn thành')) return 'completed';
  return 'pending_checkin';
};

/** GET /manager/hoatdong?macs=&date=YYYY-MM-DD */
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

/** GET /manager/hoatdong/:id  – chi tiết phiếu thuê (khách hàng, dụng cụ, ảnh CCCD) */
export const getChiTietPhieuThue = asyncHandler(
  async (req: Request, res: Response) => {
    const id = req.params.id as string;
    if (!id) throw new HttpError(400, 'Thiếu mã phiếu thuê.');
    const { data, error } = await hoatdongModel.getChiTietPhieuThue(id);
    if (error) throw error;
    if (!data) throw new HttpError(404, 'Không tìm thấy phiếu thuê.');
    res.json({ message: 'OK', data });
  },
);

/** POST /manager/hoatdong/:id/cho-thue-dungcu  body: { anhcccdmattruoc?, anhcccdmatsau? } */
export const choThueDungCu = asyncHandler(async (req: Request, res: Response) => {
  const id = req.params.id as string;
  if (!id) throw new HttpError(400, 'Thiếu mã phiếu thuê.');
  const { anhcccdmattruoc, anhcccdmatsau } = req.body ?? {};
  const { error } = await hoatdongModel.xacNhanChoThueDungCu(id, {
    anhcccdmattruoc,
    anhcccdmatsau,
  });
  if (error) throw error;
  res.json({ message: 'Đã xác nhận cho thuê dụng cụ.' });
});

/** POST /manager/hoatdong/:id/tra-dungcu  body: { items: TraDungCuItem[] } */
export const traDungCu = asyncHandler(async (req: Request, res: Response) => {
  const id = req.params.id as string;
  if (!id) throw new HttpError(400, 'Thiếu mã phiếu thuê.');
  const items = Array.isArray(req.body?.items) ? req.body.items : [];
  const { error, data } = await hoatdongModel.xacNhanTraDungCu(id, items);
  if (error) throw error;
  res.json({ message: 'Đã xác nhận trả dụng cụ.', data });
});

/** POST /manager/hoatdong/:id/thanh-toan-phat-sinh  body: { soTien } */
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

/** POST /manager/hoatdong/:id/thanh-toan-phat-sinh/payment  body: { soTien } */
export const taoThanhToanPhatSinh = asyncHandler(
  async (req: Request, res: Response) => {
    const id = req.params.id as string;
    if (!id) throw new HttpError(400, 'Thiếu mã phiếu thuê.');
    const soTien = Number(req.body?.soTien ?? 0);
    const data = await paymentModel.createExtraFeePaymentForBooking(id, soTien);
    res.status(201).json(data);
  },
);

/** GET /manager/hoatdong/:id/thanh-toan-phat-sinh/payment-status?force=true */
export const getTrangThaiThanhToanPhatSinh = asyncHandler(
  async (req: Request, res: Response) => {
    const id = req.params.id as string;
    if (!id) throw new HttpError(400, 'Thiếu mã phiếu thuê.');
    const forceSync = String(req.query.force ?? '').toLowerCase() === 'true';
    const data = await paymentModel.getExtraFeePaymentStatusForBooking(id, { forceSync });
    res.json(data);
  },
);

/** POST /manager/hoatdong/:id/thanh-toan-phat-sinh/payment/recreate  body: { soTien } */
export const taoLaiThanhToanPhatSinh = asyncHandler(
  async (req: Request, res: Response) => {
    const id = req.params.id as string;
    if (!id) throw new HttpError(400, 'Thiếu mã phiếu thuê.');
    const soTien = Number(req.body?.soTien ?? 0);
    const data = await paymentModel.recreateExtraFeePaymentForBooking(id, soTien);
    res.json(data);
  },
);
