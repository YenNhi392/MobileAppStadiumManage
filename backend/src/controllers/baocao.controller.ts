import { Request, Response } from 'express';
import { asyncHandler } from '../common/asynchandler.js';
import { HttpError } from '../common/httperror.js';
import * as baocaoModel from '../modules/baocao/baocao.model.js';

const num = (v: any): number | undefined => {
  if (v === undefined || v === null || v === '') return undefined;
  const n = Number(v);
  return Number.isNaN(n) ? undefined : n;
};

/** GET /admin/baocao?macs= */
export const getAll = asyncHandler(async (req: Request, res: Response) => {
  const macs = (req.query.macs as string) || undefined;
  const { data, error } = await baocaoModel.getAll(macs);
  if (error) throw error;
  res.json({ message: 'OK', data });
});

/** GET /admin/baocao/preview?macs=&thang=&nam= */
export const preview = asyncHandler(async (req: Request, res: Response) => {
  const macs = req.query.macs as string;
  const thang = num(req.query.thang);
  const nam = num(req.query.nam);

  if (!macs || !thang || !nam) throw new HttpError(400, 'Thiếu macs, thang hoặc nam.');

  const { data, error } = await baocaoModel.preview(macs, thang, nam);
  if (error) throw error;
  res.json({ message: 'OK', data });
});

/** POST /admin/baocao/lap */
export const lapBaoCao = asyncHandler(async (req: Request, res: Response) => {
  const { macs, thang, nam } = req.body;
  const matk = req.authUser?.userId;

  if (!macs || !thang || !nam) throw new HttpError(400, 'Thiếu macs, thang hoặc nam.');
  if (!matk) throw new HttpError(401, 'Thiếu thông tin người dùng.');

  const { data, error } = await baocaoModel.lapBaoCao(macs, Number(thang), Number(nam), matk);
  if (error) throw error;
  res.json({ message: 'OK', data });
});

/** DELETE /admin/baocao/:id */
export const xoaBaoCao = asyncHandler(async (req: Request, res: Response) => {
  const id = req.params.id;
  if (!id) throw new HttpError(400, 'Thiếu mã báo cáo.');

  const { error } = await baocaoModel.xoaBaoCao(id as string);
  if (error) throw error;
  res.json({ message: 'OK' });
});
