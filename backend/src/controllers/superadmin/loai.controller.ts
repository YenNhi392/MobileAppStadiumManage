import { Request, Response } from 'express';
import { asyncHandler } from '../../common/asynchandler.js';
import { HttpError } from '../../common/httperror.js';
import * as loaiModel from '../../modules/superadmin/loai.model.js';

// ─── Loại thể thao ───────────────────────────────────────────────────────────

export const getLoaiTheThao = asyncHandler(async (_req: Request, res: Response) => {
  const { data, error } = await loaiModel.listLoaiTheThao();
  if (error) throw error;
  res.json({ message: 'OK', data: data ?? [] });
});

export const themLoaiTheThao = asyncHandler(async (req: Request, res: Response) => {
  const { tenloaithethao, ghichu } = req.body;
  if (!tenloaithethao) throw new HttpError(400, 'Thiếu tên loại thể thao.');
  const { data, error } = await loaiModel.createLoaiTheThao({ tenloaithethao, ghichu });
  if (error) throw error;
  res.status(201).json({ message: 'Thêm loại thể thao thành công.', data });
});

export const capNhatLoaiTheThao = asyncHandler(async (req: Request, res: Response) => {
  const id = req.params.id as string;
  const { tenloaithethao, ghichu } = req.body;
  const { data, error } = await loaiModel.updateLoaiTheThao(id, { tenloaithethao, ghichu });
  if (error) throw error;
  res.json({ message: 'Cập nhật thành công.', data });
});

export const xoaLoaiTheThao = asyncHandler(async (req: Request, res: Response) => {
  const { error } = await loaiModel.deleteLoaiTheThao(req.params.id as string);
  if (error) {
    if ((error as any).code === '23503') {
      throw new HttpError(400, 'Không thể xóa: loại thể thao đang được sử dụng.');
    }
    throw error;
  }
  res.json({ message: 'Xóa loại thể thao thành công.' });
});

// ─── Loại dụng cụ ────────────────────────────────────────────────────────────

export const getLoaiDungCu = asyncHandler(async (_req: Request, res: Response) => {
  const { data, error } = await loaiModel.listLoaiDungCu();
  if (error) throw error;
  res.json({ message: 'OK', data: data ?? [] });
});

export const themLoaiDungCu = asyncHandler(async (req: Request, res: Response) => {
  const { tenloaidc, soluonghienco, maloaithethao, tenloaithethao, phanbiet } = req.body;
  if (!tenloaidc) throw new HttpError(400, 'Thiếu tên loại dụng cụ.');
  const { data, error } = await loaiModel.createLoaiDungCu({
    tenloaidc,
    soluonghienco: soluonghienco !== undefined ? Number(soluonghienco) : undefined,
    maloaithethao,
    tenloaithethao,
    phanbiet: typeof phanbiet === 'boolean' ? phanbiet : undefined,
  });
  if (error) throw error;
  res.status(201).json({ message: 'Thêm loại dụng cụ thành công.', data });
});

export const capNhatLoaiDungCu = asyncHandler(async (req: Request, res: Response) => {
  const id = req.params.id as string;
  const { tenloaidc, soluonghienco, maloaithethao } = req.body;
  const { data, error } = await loaiModel.updateLoaiDungCu(id, {
    tenloaidc,
    soluonghienco: soluonghienco !== undefined ? Number(soluonghienco) : undefined,
    maloaithethao,
  });
  if (error) throw error;
  res.json({ message: 'Cập nhật thành công.', data });
});

export const xoaLoaiDungCu = asyncHandler(async (req: Request, res: Response) => {
  const { error } = await loaiModel.deleteLoaiDungCu(req.params.id as string);
  if (error) {
    if ((error as any).code === '23503') {
      throw new HttpError(400, 'Không thể xóa: loại dụng cụ đang được sử dụng.');
    }
    throw error;
  }
  res.json({ message: 'Xóa loại dụng cụ thành công.' });
});
