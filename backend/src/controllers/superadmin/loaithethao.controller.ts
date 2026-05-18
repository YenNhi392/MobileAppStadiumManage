import { Request, Response } from 'express';
import { loaiTheThaoModel } from '../../modules/superadmin/loaithethao.model';

export const layDanhSachLoaiTheThao = async (req: Request, res: Response) => {
  try {
    const { search } = req.query; 
    const { data, error } = await loaiTheThaoModel.getAll(search as string);
    if (error) throw error;
    res.status(200).json(data);
  } catch (error: any) {
    res.status(500).json({ message: "Lỗi lấy danh sách loại thể thao", error: error.message });
  }
};

export const layChiTietLoaiTheThao = async (req: Request, res: Response) => {
  try {
    const { id } = req.params;
    const { data, error } = await loaiTheThaoModel.getById(id as string);
    if (error) throw error;
    res.status(200).json(data);
  } catch (error: any) {
    res.status(500).json({ message: "Lỗi lấy chi tiết loại thể thao", error: error.message });
  }
};

export const themLoaiTheThao = async (req: Request, res: Response) => {
  try {
    // Đón đúng key từ Frontend gửi lên
    const { maloaithethao, tenloaithethao, ghichu } = req.body;
    
    if (!maloaithethao || !tenloaithethao) {
      return res.status(400).json({ message: "Mã và Tên loại thể thao không được để trống" });
    }

    const { data, error } = await loaiTheThaoModel.create({ maloaithethao, tenloaithethao, ghichu });
    if (error) throw error;
    
    res.status(201).json({ message: "Thêm loại thể thao thành công", data });
  } catch (error: any) {
    res.status(500).json({ message: "Lỗi thêm loại thể thao", error: error.message });
  }
};

export const capNhatLoaiTheThao = async (req: Request, res: Response) => {
  try {
    const { id } = req.params;
    const updateData = req.body; // Frontend sẽ gửi { tenloaithethao, ghichu }
    
    const { data, error } = await loaiTheThaoModel.update(id as string, updateData);
    if (error) throw error;
    
    res.status(200).json({ message: "Cập nhật thành công", data });
  } catch (error: any) {
    res.status(500).json({ message: "Lỗi cập nhật", error: error.message });
  }
};

export const xoaLoaiTheThao = async (req: Request, res: Response) => {
  try {
    const { id } = req.params;
    await loaiTheThaoModel.delete(id as string);
    
    res.status(200).json({ message: "Đã xóa loại thể thao thành công!" });
  } catch (error: any) {
    if (error.code === '23503') {
      return res.status(400).json({ 
        message: "Không thể xóa môn thể thao này vì đang có Sân trực thuộc!" 
      });
    }
    res.status(500).json({ message: "Lỗi khi xóa", error: error.message });
  }
};