import { Request, Response } from 'express';
import { asyncHandler } from '../../common/asynchandler.js';
import { HttpError } from '../../common/httperror.js';
import * as doanhthuModel from '../../modules/superadmin/doanhthu.model.js';

/**
 * Admin doanh thu controller – Tái sử dụng model superadmin.
 * Admin sẽ truyền macs của mình qua query params.
 */

const num = (v: any): number | undefined => {
  if (v === undefined || v === null || v === '') return undefined;
  const n = Number(v);
  return Number.isNaN(n) ? undefined : n;
};

/** GET /admin/doanhthu?macs=&month=&year= */
export const getTongQuan = asyncHandler(async (req: Request, res: Response) => {
  const macs = (req.query.macs as string) || undefined;
  const month = num(req.query.month);
  const year = num(req.query.year);

  const { data, error } = await doanhthuModel.getTongQuan(macs, month, year);
  if (error) throw error;
  res.json({ message: 'OK', data });
});

/** GET /admin/doanhthu/hoadon?macs=&month=&year=&search= */
export const getDanhSachHoaDon = asyncHandler(
  async (req: Request, res: Response) => {
    const { data, error } = await doanhthuModel.listHoaDon({
      macs: (req.query.macs as string) || undefined,
      month: num(req.query.month),
      year: num(req.query.year),
      search: (req.query.search as string) || undefined,
    });
    if (error) throw error;
    res.json({ message: 'OK', data: data ?? [] });
  },
);

/** GET /admin/doanhthu/hoadon/:id */
export const getChiTietHoaDon = asyncHandler(
  async (req: Request, res: Response) => {
    const id = req.params.id as string;
    if (!id) throw new HttpError(400, 'Thiếu mã phiếu thuê.');

    const { data, error } = await doanhthuModel.getHoaDonDetail(id);
    if (error) throw error;
    if (!data) throw new HttpError(404, 'Không tìm thấy hóa đơn.');
    res.json({ message: 'OK', data });
  },
);
