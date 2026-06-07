import { Request, Response } from 'express';
import fs from 'node:fs';
import path from 'node:path';

const THAMSO_PATH = path.resolve(process.cwd(), 'src', 'config', 'thamso.json');

export const getThamSo = (req: Request, res: Response) => {
  try {
    if (fs.existsSync(THAMSO_PATH)) {
      const data = fs.readFileSync(THAMSO_PATH, 'utf-8');
      return res.status(200).json(JSON.parse(data));
    }
    return res.status(200).json({ holdTime: 10, maxDiscount: 40 });
  } catch (error) {
    return res.status(500).json({ message: 'Lỗi đọc tham số' });
  }
};

export const updateThamSo = (req: Request, res: Response) => {
  try {
    const { holdTime, maxDiscount } = req.body;
    const currentParams = fs.existsSync(THAMSO_PATH) 
      ? JSON.parse(fs.readFileSync(THAMSO_PATH, 'utf-8'))
      : { holdTime: 10, maxDiscount: 40 };

    const newParams = {
      ...currentParams,
      ...(holdTime !== undefined && { holdTime: Number(holdTime) }),
      ...(maxDiscount !== undefined && { maxDiscount: Number(maxDiscount) })
    };

    fs.writeFileSync(THAMSO_PATH, JSON.stringify(newParams, null, 2), 'utf-8');
    return res.status(200).json(newParams);
  } catch (error) {
    return res.status(500).json({ message: 'Lỗi cập nhật tham số' });
  }
};
