import { Request, Response } from 'express';
import { asyncHandler } from '../../common/asynchandler.js';
import { HttpError } from '../../common/httperror.js';
import * as dungcuModel from '../../modules/superadmin/dungcu.model.js';

/** GET /superadmin/dungcu?macs=CS001 */
export const getDanhSach = asyncHandler(async (req: Request, res: Response) => {
  const macs = req.query.macs as string | undefined;

  if (macs) {
    const { data, error } = await dungcuModel.getAllDungCuByCoSo(macs);
    if (error) throw error;
    res.json({ message: 'OK', data: data ?? [] });
  } else {
    const { data, error } = await dungcuModel.getAllDungCu();
    if (error) throw error;
    res.json({ message: 'OK', data: data ?? [] });
  }
});

/** GET /superadmin/dungcu/:id */
export const getChiTiet = asyncHandler(async (req: Request, res: Response) => {
  const id = req.params.id as string;
  if (!id) throw new HttpError(400, 'Thiếu mã dụng cụ.');

  const { data, error } = await dungcuModel.getDungCuById(id);
  if (error) throw error;
  if (!data) throw new HttpError(404, 'Không tìm thấy dụng cụ.');

  res.json({ message: 'OK', data });
});

/** POST /superadmin/dungcu */
export const themDungCu = asyncHandler(async (req: Request, res: Response) => {
  const {
    madc,
    maloaidc,
    tenloaidc,
    tenloaithethao,
    macs,
    dongiachothue,
    trangthai,
    hinhanh,
  } = req.body;

  if (!macs) throw new HttpError(400, 'Thiếu macs.');
  if (!maloaidc && !tenloaidc) {
    throw new HttpError(400, 'Thiếu maloaidc hoặc tenloaidc.');
  }

  const { data, error } = await dungcuModel.themDungCu({
    madc,
    maloaidc,
    tenloaidc,
    tenloaithethao,
    macs,
    dongiachothue,
    trangthai,
    hinhanh,
  });
  if (error) throw error;

  res.status(201).json({ message: 'Thêm dụng cụ thành công.', data });
});

/** PUT /superadmin/dungcu/:id */
export const capNhatDungCu = asyncHandler(async (req: Request, res: Response) => {
  const id = req.params.id as string;
  if (!id) throw new HttpError(400, 'Thiếu mã dụng cụ.');

  const { dongiachothue, trangthai, hinhanh } = req.body;
  const { data, error } = await dungcuModel.capNhatDungCu(id, {
    dongiachothue,
    trangthai,
    hinhanh,
  });
  if (error) throw error;

  res.json({ message: 'Cập nhật dụng cụ thành công.', data });
});

/** DELETE /superadmin/dungcu/:id */
export const xoaDungCu = asyncHandler(async (req: Request, res: Response) => {
  const id = req.params.id as string;
  if (!id) throw new HttpError(400, 'Thiếu mã dụng cụ.');

  const { error } = await dungcuModel.xoaDungCu(id);
  if (error) throw error;

  res.json({ message: 'Xóa dụng cụ thành công.' });
});
