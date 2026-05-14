import { Request, Response } from 'express';
import * as dungcuModel from '../../modules/customer/dungcu.model.js';

export const getDungCu = async (req: Request, res: Response) => {
  try {
    const macs = req.query.macs as string;
    if (!macs) {
      return res.status(400).json({ message: 'Thiếu mã cơ sở (macs).' });
    }

    const { data, error } = await dungcuModel.getDungCuAvailableByCoSo(macs);
    if (error) throw error;

    return res.status(200).json(data ?? []);
  } catch (error: any) {
    return res.status(500).json({ message: error.message ?? 'Lỗi lấy danh sách dụng cụ.' });
  }
};
