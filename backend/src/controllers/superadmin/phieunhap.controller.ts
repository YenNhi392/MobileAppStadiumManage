import { Request, Response } from 'express';
import { asyncHandler } from '../../common/asynchandler.js';
import { HttpError } from '../../common/httperror.js';
import * as phieuNhapModel from '../../modules/superadmin/phieunhap.model.js';

/** GET /superadmin/phieunhap?macs=&fromDate=&toDate= */
export const getDanhSach = asyncHandler(async (req: Request, res: Response) => {
  const macs = req.query.macs as string | undefined;
  const fromDate = req.query.fromDate as string | undefined;
  const toDate = req.query.toDate as string | undefined;

  const { data, error } = await phieuNhapModel.getAllPhieuNhap({ macs, fromDate, toDate });
  if (error) throw error;
  res.json({ message: 'OK', data: data ?? [] });
});

/** GET /superadmin/phieunhap/:id */
export const getChiTiet = asyncHandler(async (req: Request, res: Response) => {
  const id = req.params.id as string;
  if (!id) throw new HttpError(400, 'Thiếu mã phiếu nhập.');

  const { data, error } = await phieuNhapModel.getPhieuNhapById(id);
  if (error) throw error;
  if (!data) throw new HttpError(404, 'Không tìm thấy phiếu nhập.');

  res.json({ message: 'OK', data });
});

/** POST /superadmin/phieunhap */
export const themPhieuNhap = asyncHandler(async (req: Request, res: Response) => {
  const { macs, ngaynhap, chitiet } = req.body;

  if (!macs) throw new HttpError(400, 'Thiếu macs.');
  if (!Array.isArray(chitiet) || chitiet.length === 0) {
    throw new HttpError(400, 'Phiếu nhập phải có ít nhất 1 dòng chi tiết.');
  }

  const { data, error } = await phieuNhapModel.themPhieuNhap({ macs, ngaynhap, chitiet });
  if (error) throw error;

  res.status(201).json({ message: 'Thêm phiếu nhập thành công.', data });
});

/** PUT /superadmin/phieunhap/:id — chỉ sửa được ngaynhap (header) */
export const capNhatPhieuNhap = asyncHandler(async (req: Request, res: Response) => {
  const id = req.params.id as string;
  if (!id) throw new HttpError(400, 'Thiếu mã phiếu nhập.');

  const { ngaynhap } = req.body;
  const { data, error } = await phieuNhapModel.capNhatPhieuNhap(id, { ngaynhap });
  if (error) throw new HttpError(400, (error as Error).message);

  res.json({ message: 'Cập nhật phiếu nhập thành công.', data });
});

/** DELETE /superadmin/phieunhap/:id */
export const xoaPhieuNhap = asyncHandler(async (req: Request, res: Response) => {
  const id = req.params.id as string;
  if (!id) throw new HttpError(400, 'Thiếu mã phiếu nhập.');

  const { error } = await phieuNhapModel.xoaPhieuNhap(id);
  if (error) throw new HttpError(400, (error as Error).message ?? 'Không thể xóa phiếu nhập.');

  res.json({ message: 'Xóa phiếu nhập thành công.' });
});
