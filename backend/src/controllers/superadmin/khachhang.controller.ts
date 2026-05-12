import { Request, Response } from "express";
import { khachHangModel } from "../../modules/superadmin/khachhang.model";
import supabase from "../../config/supabase.config"; // Đảm bảo bạn đã import supabase ở đầu file nhé

export const layDanhSachKhachHang = async (req: Request, res: Response) => {
  try {
    const { data, error } = await khachHangModel.getAllKhachHang();
    if (error) throw error;
    res.status(200).json(data);
  } catch (error: any) {
    res
      .status(500)
      .json({ message: "Lỗi lấy danh sách khách hàng", error: error.message });
  }
};

export const layChiTietKhachHang = async (req: Request, res: Response) => {
  try {
    const { id } = req.params;
    const { data, error } = await khachHangModel.getKhachHangById(id as string);
    if (error) throw error;

    if (!data)
      return res
        .status(404)
        .json({ message: "Không tìm thấy khách hàng hoặc đã bị xóa" });
    res.status(200).json(data);
  } catch (error: any) {
    res
      .status(500)
      .json({ message: "Lỗi lấy thông tin khách hàng", error: error.message });
  }
};

export const themKhachHang = async (req: Request, res: Response) => {
  try {
    const { makh, hovaten, cccd, sdt, diachi, mahtv } = req.body;

    // Bắt buộc phải có mã và họ tên
    if (!makh || !hovaten) {
      return res
        .status(400)
        .json({ message: "Vui lòng khởi tạo Mã KH và nhập Họ Tên" });
    }

    const khachHangMoi = { makh, hovaten, cccd, sdt, diachi, mahtv };

    const { data, error } = await khachHangModel.createKhachHang(khachHangMoi);
    if (error) throw error;
    res.status(201).json({ message: "Thêm khách hàng thành công", data });
  } catch (error: any) {
    res
      .status(500)
      .json({ message: "Lỗi thêm khách hàng", error: error.message });
  }
};

export const capNhatKhachHang = async (req: Request, res: Response) => {
  try {
    const { id } = req.params;
    // Chỉ lấy ra những thông tin cần update
    const { hovaten, cccd, sdt, diachi, mahtv } = req.body;

    const thongTinCapNhat = { hovaten, cccd, sdt, diachi, mahtv };

    const { data, error } = await khachHangModel.updateKhachHang(
      id as string,
      thongTinCapNhat,
    );
    if (error) throw error;
    res.status(200).json({ message: "Cập nhật thành công", data });
  } catch (error: any) {
    res
      .status(500)
      .json({ message: "Lỗi cập nhật khách hàng", error: error.message });
  }
};

export const xoaKhachHang = async (req: Request, res: Response) => {
  try {
    const { id } = req.params;
    const { error } = await khachHangModel.deleteKhachHang(id as string);
    if (error) {
        if (error.code === '23503') { 
            return res.status(400).json({ message: "Không thể xóa dữ liệu này vì đang bị ràng buộc" });
        }
        throw error;
    }
    res.status(200).json({ message: "Xóa khách hàng thành công" });
  } catch (error: any) {
    res
      .status(500)
      .json({ message: "Lỗi xóa khách hàng", error: error.message });
  }
};

export const tichLuyVaXetHang = async (req: Request, res: Response) => {
  try {
    const { id } = req.params; // Lấy mã khách hàng từ URL
    const { soTienChiThem } = req.body; // Lấy số tiền khách vừa chi

    if (!soTienChiThem || soTienChiThem <= 0) {
      return res
        .status(400)
        .json({ message: "Số tiền chi thêm phải lớn hơn 0" });
    }

    // Lấy thông tin khách hàng hiện tại
    const { data: khachHang, error: errKh } = await supabase
      .from("khachhang")
      .select("tongchitieu, mahtv, hovaten")
      .eq("makh", id)
      .single();

    if (errKh || !khachHang)
      return res.status(404).json({ message: "Không tìm thấy khách hàng" });

    // Cộng dồn tiền vào tổng chi tiêu
    const tongChiTieuMoi =
      Number(khachHang.tongchitieu || 0) + Number(soTienChiThem);

    // Lấy danh sách Hạng khách hàng, sắp xếp theo điều kiện chi tiêu tăng dần
    const { data: danhSachHang, error: errHang } = await supabase
      .from("hangkhachhang")
      .select("*")
      .order("dk_chitieu", { ascending: true });

    if (errHang || !danhSachHang || danhSachHang.length === 0) {
      return res
        .status(500)
        .json({ message: "Lỗi đọc dữ liệu Hạng khách hàng" });
    }

    // Tìm hạng hiện tại và tính tiền còn thiếu để lên hạng tiếp theo
    let hangXungDang = danhSachHang[0]; // Mặc định là hạng thấp nhất
    let hangTiepTheo = null;
    let soTienConThieu = 0;

    for (let i = 0; i < danhSachHang.length; i++) {
      if (tongChiTieuMoi >= Number(danhSachHang[i].dk_chitieu)) {
        hangXungDang = danhSachHang[i]; // Đạt đủ điều kiện thì lấy hạng này
        // Cứ mỗi lần đạt hạng, ta dự đoán hạng tiếp theo là index + 1
        hangTiepTheo = danhSachHang[i + 1] ? danhSachHang[i + 1] : null;
      } else {
        break; // Vượt quá điều kiện rồi thì dừng vòng lặp
      }
    }

    // Nếu có hạng tiếp theo, tính số tiền còn thiếu
    if (hangTiepTheo) {
      soTienConThieu = Number(hangTiepTheo.dk_chitieu) - tongChiTieuMoi;
    }

    // Cập nhật dữ liệu mới vào DB cho khách hàng
    await supabase
      .from("khachhang")
      .update({
        tongchitieu: tongChiTieuMoi,
        mahtv: hangXungDang.mahtv,
      })
      .eq("makh", id);

    // Trả kết quả về cho Frontend để hiển thị
    res.status(200).json({
      message: "Cập nhật chi tiêu và xét hạng thành công",
      data: {
        khachHang: khachHang.hovaten,
        tongChiTieuHienTai: tongChiTieuMoi,
        hangHienTai: hangXungDang.tenhtv,
        thongTinNangHang: hangTiepTheo
          ? {
              hangTiepTheo: hangTiepTheo.tenhtv,
              soTienConThieu: soTienConThieu,
              thongBao: `Cần chi thêm ${soTienConThieu.toLocaleString()}đ để lên hạng ${hangTiepTheo.tenhtv}`,
            }
          : {
              thongBao: "Chúc mừng! Bạn đã đạt hạng cao nhất.",
            },
      },
    });
  } catch (error: any) {
    res.status(500).json({ message: "Lỗi hệ thống", error: error.message });
  }
};

export const dongBoTatCaKhachHang = async (req: Request, res: Response) => {
  try {
    const { data: danhSachKhach, error: errKh } = await supabase
      .from("khachhang")
      .select("makh, hovaten");

    if (errKh || !danhSachKhach) throw errKh;

    const ketQuaCapNhat = [];

    for (const kh of danhSachKhach) {
      // Tính tổng tiền
      const { data: phieuThueData, error: errSum } = await supabase
        .from("phieuthue")
        .select("tongtienphieuthue")
        .eq("makh", kh.makh)
        .eq("trangthai", "Đã thanh toán");

      if (errSum) {
        console.error(`Lỗi lấy phiếu của khách ${kh.makh}:`, errSum);
        continue;
      }

      const tongTienDaChi = phieuThueData.reduce(
        (sum, item) => sum + Number(item.tongtienphieuthue || 0),
        0,
      );

      // in log để check lỗi
      console.log(`--- Đang xử lý khách: ${kh.hovaten} (${kh.makh}) ---`);
      console.log(`Số phiếu tìm thấy: ${phieuThueData.length}`);
      console.log(`Tổng tiền tính được: ${tongTienDaChi}`);

      // Thực hiện Update và kiểm tra lỗi ngay lập tức
      const { error: errUpdate } = await supabase
        .from("khachhang")
        .update({ tongchitieu: tongTienDaChi })
        .eq("makh", kh.makh);

      if (errUpdate) {
        console.error(`Lỗi update cho khách ${kh.makh}:`, errUpdate.message);
      } else {
        console.log(`=> Update thành công!`);
        ketQuaCapNhat.push({ makh: kh.makh, tongMoi: tongTienDaChi });
      }
    }

    res.status(200).json({
      message: "Đã hoàn thành quét đồng bộ",
      soKhachThanhCong: ketQuaCapNhat.length,
    });
  } catch (error: any) {
    res.status(500).json({ message: "Lỗi hệ thống", error: error.message });
  }
};
