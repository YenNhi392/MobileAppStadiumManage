import { Request, Response } from "express";
import * as sanModel from "../../modules/san.model";

// API GET (Lấy danh sách sân)
export const getDanhSach = async (req: Request, res: Response) => {
  try {
    const { data, error } = await sanModel.findAll(req.query);
    if (error) throw error;
    
    res.status(200).json({ message: "Lay data thanh cong", data: data });
  } catch (error: any) {
    res.status(500).json({ message: "Loi khi lay data", error: error.message });
  }
};

// API GET (Lấy chi tiết 1 sân)
export const getChiTiet = async (req: Request, res: Response) => {
  try {
    const maSan = req.params.id as string;
    const { data, error } = await sanModel.findById(maSan);
    if (error) throw error;

    res.status(200).json({ message: "Lay chi tiet thanh cong", data: data });
  } catch (error: any) {
    res.status(500).json({ message: "Loi khi lay chi tiet", error: error.message });
  }
};

// API POST 
export const themSan = async (req: Request, res: Response) => {
  try {
    const dataMoi = req.body; // Lay data tu React/App gui len
    const { error } = await sanModel.create(dataMoi);
    if (error) throw error;

    res.status(201).json({ message: "Them san thanh cong!" });
  } catch (error: any) {
    res.status(500).json({ message: "Loi khi them san", error: error.message });
  }
};

// API PUT 
export const suaSan = async (req: Request, res: Response) => {
  try {
    const maSan = req.params.id as string; // Lay ID tren thanh URL
    const dataCapNhat = req.body;
    const { error } = await sanModel.update(maSan, dataCapNhat);
    if (error) throw error;

    res.status(200).json({ message: "Cap nhat san thanh cong!" });
  } catch (error: any) {
    res.status(500).json({ message: "Loi khi cap nhat san", error: error.message });
  }
};

// API DELETE 
export const xoaSan = async (req: Request, res: Response) => {
  try {
    const maSan = req.params.id as string;
    const { error } = await sanModel.softDelete(maSan);
    if (error) throw error;

    res.status(200).json({ message: "Da xoa san thanh cong!" });
  } catch (error: any) {
    res.status(500).json({ message: "Loi khi xoa san", error: error.message });
  }
};