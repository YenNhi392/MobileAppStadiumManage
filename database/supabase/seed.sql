-- Auto-generated from Temp_data.xlsx
BEGIN;

-- COSO
INSERT INTO "COSO" ("MaCS", "TenCS", "Hotline", "DiaChi", "TrangThai") VALUES
('CS001', 'Cơ Sở Bóng Đá Thống Nhất WeSport', '19001234', '20/93 tổ 10, Khu Phố 6, Linh Xuân, Hồ Chí Minh', 'Hoạt động'),
('CS002', 'Cơ Sở Bóng Chuyền Cà Phê Tre', '19001235', '218 Vườn Lài, Khu phố 2, An Phú Đông, Hồ Chí Minh.', 'Hoạt động'),
('CS003', 'Cơ Sở Cầu Lông Tường Anh', '19001236', '56/1 Đ. Số 2, Trường Thọ, Thủ Đức, Hồ Chí Minh.', 'Hoạt động'),
('CS004', 'Cơ Sở KTX Liên Hợp', '19001237', 'Đ. Thánh Gióng, Bình An, Đông Hòa, Hồ Chí Minh.', 'Hoạt động'),
('CS005', 'Cơ Sở Pickleball Dĩ An Thức Sports', '19001238', 'Đông Hòa, Hồ Chí Minh.', 'Hoạt động');

-- SAN
INSERT INTO "SAN" ("MaSan", "MaCS", "MaLoaiTT", "MaLoaiSan", "TenSan", "SoChoNgoi", "MoTa", "TrangThai") VALUES
('SAN001', 'CS001', 'LTT02', 'LS01', 'Sân Bóng Đá Mini 1', 20, 'Sân bóng đá mini cỏ nhân tạo', 'Hoạt động'),
('SAN002', 'CS001', 'LTT02', 'LS02', 'Sân Bóng Đá Mini 2', 20, 'Sân bóng đá mini cỏ nhân tạo', 'Hoạt động'),
('SAN003', 'CS001', 'LTT02', 'LS03', 'Sân Bóng Đá Mini 3', 20, 'Sân bóng đá mini cỏ nhân tạo', 'Hoạt động'),
('SAN004', 'CS002', 'LTT11', 'LS04', 'Sân Bóng Chuyền 1', 20, 'Sân bóng chuyền bê tông', 'Hoạt động'),
('SAN005', 'CS003', 'LTT04', 'LS05', 'Sân Cầu Lông 1', 25, 'Sân cầu lông trong nhà', 'Hoạt động'),
('SAN006', 'CS003', 'LTT0', 'LS06', 'Sân Cầu Lông 2', 25, 'Sân cầu lông trong nhà', 'Hoạt động'),
('SAN007', 'CS004', 'LTT02', 'LS07', 'Sân Bóng Đá Mini 1', 40, 'Sân bóng đá mini cỏ nhân tạo', 'Hoạt động'),
('SAN008', 'CS004', 'LTT02', 'LS08', 'Sân Bóng Đá Mini 2', 50, 'Sân bóng đá mini cỏ nhân tạo', 'Hoạt động'),
('SAN009', 'CS004', 'LTT11', 'LS09', 'Sân Bóng chuyền 1', 20, 'Sân bóng chuyền nền da PU', 'Tạm đóng'),
('SAN010', 'CS004', 'LTT11', 'LS10', 'Sân Bóng Chuyền 2', 40, 'Sân bóng chuyền nền da PU', 'Hoạt động'),
('SAN011', 'CS004', 'LTT11', 'LS11', 'Sân Bóng Chuyền 3', 30, 'Sân bóng chuyền bê tông', 'Hoạt động'),
('SAN012', 'CS004', 'LTT07', 'LS12', 'Sân Bóng Rổ', 20, 'Sân bóng rổ ngoài trời nền da PU', 'Hoạt động'),
('SAN013', 'CS004', 'LTT03', 'LS13', 'Sân Pickleball 1', 30, 'Sân Pickleball nền da PU', 'Hoạt động'),
('SAN014', 'CS004', 'LTT03', 'LS14', 'Sân Pickleball 2', 20, 'Sân Pickleball nền da PU', 'Hoạt động'),
('SAN015', 'CS005', 'LTT03', 'LS15', 'Sân Pickleball 1', 30, 'Sân Pickleball nền da PU', 'Hoạt động'),
('SAN016', 'CS005', 'LTT03', 'LS16', 'Sân Pickleball 2', 20, 'Sân Pickleball nền da PU', 'Hoạt động'),
('SAN017', 'CS005', 'LTT03', 'LS17', 'Sân Pickleball 3', 30, 'Sân Pickleball nền da PU', 'Tạm đóng'),
('SAN018', 'CS005', 'LTT03', 'LS18', 'Sân Pickleball 4', 20, 'Sân Pickleball nền da PU', 'Hoạt động');

-- LOAITHETHAO
INSERT INTO "LOAITHETHAO" ("MaLoaiTT", "TenLoaiTT", "GhiChu") VALUES
('LTT01', 'Bơi Lội', 'Các môn thể thao dưới nước'),
('LTT02', 'Bóng Đá', 'Thể thao đồng đội với bóng'),
('LTT03', 'Pickleball', 'Thể thao sử dụng vợt và bóng nhỏ'),
('LTT04', 'Cầu Lông', 'Thể thao đánh cầu qua lưới'),
('LTT05', 'Gym/Fitness', 'Tập luyện thể lực trong phòng'),
('LTT06', 'Yoga', 'Thể thao rèn luyện tinh thần và thể chất'),
('LTT07', 'Bóng Rổ', 'Thể thao ném bóng vào rổ'),
('LTT08', 'Võ Thuật', 'Các môn võ truyền thống và hiện đại'),
('LTT09', 'Bóng bàn', 'Thể thao sử dụng xe đạp'),
('LTT10', 'Tennis', 'Môn thể thao đơn giản cơ bản'),
('LTT11', 'Bóng Chuyền', 'Thể thao đập bóng qua lưới'),
('LTT12', 'Billiards', 'Thể thao sử dụng bi và gậy');

-- KHACHHANG
INSERT INTO "KHACHHANG" ("MaKH", "MaHTV", "HoVaTen", "CCCD", "SDT", "DiaChi") VALUES
('KH001', 'HTV01', 'Cao Đăng Khôi', '052206001111', '0901234567', '123 Lê Lợi, Q1, TP.HCM'),
('KH002', 'HTV02', 'Nguyễn Hữu An', '052206001112', '0912345678', '456 Nguyễn Huệ, Q1, TP.HCM'),
('KH003', 'HTV03', 'Tôn Khánh An', '052206001113', '0923456789', '789 Hai Bà Trưng, Q3, TP.HCM'),
('KH004', 'HTV04', 'Lê Thị Yến Nhi', '052206001114', '0934567890', '321 Điện Biên Phủ, BT, TP.HCM'),
('KH005', 'HTV05', 'Nguyễn Tâm', '052206001115', '0945678901', '654 Lý Thường Kiệt, Q10, TP.HCM'),
('KH006', 'HTV06', 'Trần Thị Ngọc Quý', '052206001116', '0956789012', '987 Cách Mạng Tháng 8, Q3, TP.HCM'),
('KH007', 'HTV07', 'Mai Võ Chí Tâm', '052206001117', '0967890123', '147 Nguyễn Trãi, Q5, TP.HCM'),
('KH008', 'HTV08', 'Lê Phúc Tài', '052206001118', '0978901234', '258 Trần Hưng Đạo, Q1, TP.HCM'),
('KH009', 'HTV09', 'Lê Đức Nhân', '052206001119', '0989012345', '369 Võ Văn Tần, Q3, TP.HCM'),
('KH010', 'HTV10', 'Cao Thái Dương', '052206001120', '0990123456', '741 Nguyễn Văn Cừ, Q5, TP.HCM'),
('KH011', 'HTV11', 'Đỗ Quốc Huy', '052206001121', '0901234568', '852 Lê Văn Sỹ, Q3, TP.HCM'),
('KH012', 'HTV12', 'Nguyễn Văn Toàn', '052206001122', '0912345679', '963 Nguyễn Đình Chiểu, Q3, TP.HCM');

-- THAMSO
INSERT INTO "THAMSO" ("GiaMoCua", "GiaDongCua", "GiaThuc", "GiaGiam", "TiLeGiam", "TiLeThue") VALUES
(100000, 50000, 120000, 20000, 10, 8);

-- HANGKHACHHANG
INSERT INTO "HANGKHACHHANG" ("MaHTV", "TenHTV", "TiLeGiamGia") VALUES
('HTV01', 'Hạng Đồng', 5),
('HTV02', 'Hạng Bạc', 10),
('HTV03', 'Hạng Vàng', 15),
('HTV04', 'Hạng Bạch Kim', 20),
('HTV05', 'Hạng Kim Cương', 25),
('HTV06', 'Hạng VIP', 30),
('HTV07', 'Hạng Thường', 0),
('HTV08', 'Hạng Ưu Đãi', 8),
('HTV09', 'Hạng Cao Cấp', 18),
('HTV10', 'Hạng Đặc Biệt', 22),
('HTV11', 'Hạng Thành Viên', 3),
('HTV12', 'Hạng Ưu Tiên', 12);

-- LOAIDUNGCU
INSERT INTO "LOAIDUNGCU" ("MaLoaiDC", "TenLoaiDC", "MaLoaiTT") VALUES
('LDC01', 'Bóng Đá Thi Đấu', 'LTT02'),
('LDC02', 'Bóng Đá Tập Luyện', 'LTT02'),
('LDC03', 'Áo Thi Đấu', 'LTT02'),
('LDC04', 'Bóng Chuyền Thi Đấu', 'LTT11'),
('LDC05', 'Bóng Chuyền Tập', 'LTT11'),
('LDC06', 'Vợt Cầu Lông Pro', 'LTT04'),
('LDC07', 'Vợt Cầu Lông Tập', 'LTT04'),
('LDC08', 'Cầu Lông (hộp)', 'LTT04'),
('LDC09', 'Bóng Rổ Thi Đấu', 'LTT07'),
('LDC10', 'Vợt Pickleball Pro', 'LTT03'),
('LDC11', 'Vợt Pickleball Tập', 'LTT03'),
('LDC12', 'Bóng Pickleball (hộp)', 'LTT03');

-- DUNGCU
INSERT INTO "DUNGCU" ("MaDC", "MaLoaiDC", "MaCS", "TenDungCu", "SoTienTheChan") VALUES
('DC001', 'LDC01', 'CS001', 'Bóng Đá Select Numero 10', 150000),
('DC002', 'LDC02', 'CS001', 'Bóng Đá Tập Adidas WC', 80000),
('DC003', 'LDC03', 'CS001', 'Áo Thi Đấu Nike Đỏ ', 50000),
('DC004', 'LDC04', 'CS002', 'Bóng Chuyền Mikasa MVA200', 200000),
('DC005', 'LDC05', 'CS002', 'Bóng Chuyền Tập Tachikara', 100000),
('DC006', 'LDC06', 'CS003', 'Vợt Yonex Astrox 99 Pro', 500000),
('DC007', 'LDC07', 'CS003', 'Vợt Victor Thruster K9900', 350000),
('DC008', 'LDC08', 'CS003', 'Cầu RSL Gold (hộp 12 cái)', 120000),
('DC009', 'LDC01', 'CS004', 'Bóng Đá Động Lực HS5', 120000),
('DC010', 'LDC04', 'CS004', 'Bóng Chuyền Mikasa VLS300', 180000),
('DC011', 'LDC09', 'CS004', 'Bóng Rổ Spalding NBA', 300000),
('DC012', 'LDC10', 'CS005', 'Vợt Joola Ben Johns Hyperion', 600000),
('DC013', 'LDC11', 'CS005', 'Vợt Selkirk Amped S2', 400000),
('DC014', 'LDC12', 'CS005', 'Bóng Pickleball Dura Fast 40 (hộp)', 80000);

-- PHIEUNHAPDC
INSERT INTO "PHIEUNHAPDC" ("MaPhieuNhap", "MaCS", "NgayNhap", "TongSoLuong", "TongTienNhap") VALUES
('PNH001', 'CS001', '2024-01-10', 30, 6900000),
('PNH002', 'CS001', '2024-03-15', 20, 4600000),
('PNH003', 'CS002', '2024-01-12', 25, 7500000),
('PNH004', 'CS002', '2024-04-01', 15, 4500000),
('PNH005', 'CS003', '2024-01-20', 40, 21800000),
('PNH006', 'CS003', '2024-03-20', 30, 16200000),
('PNH007', 'CS004', '2024-02-05', 35, 9720000),
('PNH008', 'CS004', '2024-04-10', 20, 5760000),
('PNH009', 'CS005', '2024-01-25', 50, 27000000),
('PNH010', 'CS005', '2024-04-20', 30, 16200000),
('PNH011', 'CS001', '2024-06-01', 25, 5750000),
('PNH012', 'CS003', '2024-06-05', 20, 12400000);

-- CT_PHIEUNHAPDC
INSERT INTO "CT_PHIEUNHAPDC" ("MaPhieuNhap", "MaDC", "SoLuong", "DonGiaKhiNhap", "TongGiaNhap", "SoTienThanhToan", "TienHoanLai") VALUES
('PNH001', 'DC001', 10, 130000, 1300000, 1300000, 65000),
('PNH001', 'DC002', 15, 70000, 1050000, 1050000, 52500),
('PNH001', 'DC003', 5, 40000, 200000, 200000, 10000),
('PNH002', 'DC002', 20, 70000, 1400000, 1400000, 70000),
('PNH003', 'DC004', 12, 170000, 2040000, 2040000, 102000),
('PNH003', 'DC005', 13, 85000, 1105000, 1105000, 55250),
('PNH005', 'DC006', 8, 430000, 3440000, 3440000, 172000),
('PNH005', 'DC007', 8, 300000, 2400000, 2400000, 120000),
('PNH005', 'DC008', 24, 100000, 2400000, 2400000, 120000),
('PNH007', 'DC009', 15, 100000, 1500000, 1500000, 75000),
('PNH007', 'DC010', 10, 150000, 1500000, 1500000, 75000),
('PNH009', 'DC012', 15, 510000, 7650000, 7650000, 382500),
('PNH009', 'DC013', 15, 345000, 5175000, 5175000, 258750),
('PNH009', 'DC014', 20, 68000, 1360000, 1360000, 68000);

-- CT_THUESAN
INSERT INTO "CT_THUESAN" ("MaCS", "MaSan", "MaCa", "GioKT", "GiaThue", "GioMoCua", "GiaDongCua", "TrangThai") VALUES
('CS001', 'SAN001', 'CA01', '06:00', 200000, '05:30', '22:00', 'Còn trống'),
('CS001', 'SAN001', 'CA02', '08:00', 200000, '05:30', '22:00', 'Đã đặt'),
('CS001', 'SAN001', 'CA03', '10:00', 200000, '05:30', '22:00', 'Còn trống'),
('CS001', 'SAN002', 'CA01', '06:00', 220000, '05:30', '22:00', 'Đã đặt'),
('CS001', 'SAN002', 'CA02', '08:00', 220000, '05:30', '22:00', 'Còn trống'),
('CS001', 'SAN003', 'CA01', '06:00', 200000, '05:30', '22:00', 'Còn trống'),
('CS002', 'SAN004', 'CA01', '07:00', 150000, '06:00', '22:00', 'Còn trống'),
('CS002', 'SAN004', 'CA02', '09:00', 150000, '06:00', '22:00', 'Đã đặt'),
('CS003', 'SAN005', 'CA01', '07:00', 100000, '06:00', '22:00', 'Còn trống'),
('CS003', 'SAN005', 'CA02', '09:00', 100000, '06:00', '22:00', 'Đã đặt'),
('CS003', 'SAN006', 'CA01', '07:00', 100000, '06:00', '22:00', 'Đã đặt'),
('CS004', 'SAN007', 'CA01', '06:00', 250000, '05:30', '22:00', 'Còn trống'),
('CS004', 'SAN008', 'CA01', '06:00', 280000, '05:30', '22:00', 'Đã đặt'),
('CS004', 'SAN010', 'CA01', '07:00', 150000, '06:00', '22:00', 'Còn trống'),
('CS004', 'SAN012', 'CA01', '07:00', 120000, '06:00', '22:00', 'Đã đặt'),
('CS005', 'SAN015', 'CA01', '07:00', 120000, '06:00', '22:00', 'Còn trống'),
('CS005', 'SAN015', 'CA02', '09:00', 120000, '06:00', '22:00', 'Đã đặt'),
('CS005', 'SAN016', 'CA01', '07:00', 120000, '06:00', '22:00', 'Còn trống');

-- BC_DOANHTHU_SAN
INSERT INTO "BC_DOANHTHU_SAN" ("MaCS", "MaSan", "Thang", "TongDoanhThu", "TongSoLuotThue", "TongSoGioThue") VALUES
('CS001', 'SAN001', '2024-01', 12000000, 60, 120),
('CS001', 'SAN001', '2024-02', 13200000, 66, 132),
('CS001', 'SAN002', '2024-01', 11000000, 50, 100),
('CS001', 'SAN003', '2024-01', 10000000, 50, 100),
('CS002', 'SAN004', '2024-01', 9000000, 60, 120),
('CS002', 'SAN004', '2024-02', 9600000, 64, 128),
('CS003', 'SAN005', '2024-01', 6000000, 60, 120),
('CS003', 'SAN005', '2024-02', 6500000, 65, 130),
('CS003', 'SAN006', '2024-01', 5800000, 58, 116),
('CS004', 'SAN007', '2024-01', 15000000, 60, 120),
('CS004', 'SAN008', '2024-01', 16800000, 60, 120),
('CS004', 'SAN010', '2024-01', 9000000, 60, 120),
('CS004', 'SAN012', '2024-01', 7200000, 60, 120),
('CS005', 'SAN015', '2024-01', 7200000, 60, 120),
('CS005', 'SAN016', '2024-01', 7200000, 60, 120);

-- PHIEUTHUE
INSERT INTO "PHIEUTHUE" ("MaPhieuThue", "MaKH", "MaCS", "MaSan", "NgayThue", "GioThue", "GioKetThuc", "TongTienThue", "TongTienTheChan", "TongTienPhieuThue", "TongTienPhieuThueGiam", "PhuongThucTT", "TrangThai") VALUES
('PT001', 'KH001', 'CS001', 'SAN001', '2024-01-15', '06:00', '07:00', 200000, 150000, 350000, 350000, 'Tiền mặt', 'Hoàn thành'),
('PT002', 'KH002', 'CS001', 'SAN002', '2024-01-18', '08:00', '09:00', 220000, 0, 220000, 198000, 'Chuyển khoản', 'Hoàn thành'),
('PT003', 'KH003', 'CS002', 'SAN004', '2024-01-20', '07:00', '08:00', 150000, 200000, 350000, 297500, 'Thẻ tín dụng', 'Hoàn thành'),
('PT004', 'KH004', 'CS003', 'SAN005', '2024-01-22', '09:00', '10:00', 100000, 500000, 600000, 480000, 'Chuyển khoản', 'Hoàn thành'),
('PT005', 'KH005', 'CS003', 'SAN006', '2024-02-05', '07:00', '08:00', 100000, 350000, 450000, 337500, 'Tiền mặt', 'Hoàn thành'),
('PT006', 'KH006', 'CS004', 'SAN007', '2024-02-10', '06:00', '07:00', 250000, 120000, 370000, 259000, 'Chuyển khoản', 'Hoàn thành'),
('PT007', 'KH007', 'CS004', 'SAN008', '2024-02-15', '06:00', '07:00', 280000, 120000, 400000, 400000, 'Tiền mặt', 'Hoàn thành'),
('PT008', 'KH008', 'CS004', 'SAN010', '2024-02-20', '07:00', '08:00', 150000, 180000, 330000, 303600, 'Thẻ tín dụng', 'Hoàn thành'),
('PT009', 'KH009', 'CS004', 'SAN012', '2024-03-01', '07:00', '08:00', 120000, 300000, 420000, 344400, 'Chuyển khoản', 'Hoàn thành'),
('PT010', 'KH010', 'CS005', 'SAN015', '2024-03-05', '07:00', '08:00', 120000, 600000, 720000, 561600, 'Tiền mặt', 'Hoàn thành'),
('PT011', 'KH011', 'CS005', 'SAN016', '2024-03-10', '09:00', '10:00', 120000, 400000, 520000, 505400, 'Chuyển khoản', 'Hoàn thành'),
('PT012', 'KH012', 'CS001', 'SAN003', '2024-03-15', '06:00', '07:00', 200000, 0, 200000, 176000, 'Thẻ tín dụng', 'Hoàn thành'),
('PT013', 'KH001', 'CS002', 'SAN004', '2024-04-01', '09:00', '10:00', 150000, 200000, 350000, 332500, 'Tiền mặt', 'Hoàn thành'),
('PT014', 'KH003', 'CS005', 'SAN015', '2024-04-05', '07:00', '08:00', 120000, 600000, 720000, 612000, 'Chuyển khoản', 'Đã đặt');

-- PHIEUTRADC
INSERT INTO "PHIEUTRADC" ("MaPhieuTra", "MaPhieuThue", "MaKH", "MaCS", "NgayTra", "TienHoanLai") VALUES
('PTR001', 'PT001', 'KH001', 'CS001', '2024-01-15', 150000),
('PTR002', 'PT002', 'KH002', 'CS001', '2024-01-18', 0),
('PTR003', 'PT003', 'KH003', 'CS002', '2024-01-20', 200000),
('PTR004', 'PT004', 'KH004', 'CS003', '2024-01-22', 500000),
('PTR005', 'PT005', 'KH005', 'CS003', '2024-02-05', 300000),
('PTR006', 'PT006', 'KH006', 'CS004', '2024-02-10', 120000),
('PTR007', 'PT007', 'KH007', 'CS004', '2024-02-15', 120000),
('PTR008', 'PT008', 'KH008', 'CS004', '2024-02-20', 150000),
('PTR009', 'PT009', 'KH009', 'CS004', '2024-03-01', 270000),
('PTR010', 'PT010', 'KH010', 'CS005', '2024-03-05', 600000),
('PTR011', 'PT011', 'KH011', 'CS005', '2024-03-10', 400000),
('PTR012', 'PT012', 'KH012', 'CS001', '2024-03-15', 0);

-- CT_PHIEUTRADC
INSERT INTO "CT_PHIEUTRADC" ("MaPhieuTra", "MaDC", "TrangThaiDungCu", "TienPhatSinh", "GhiChu") VALUES
('PTR001', 'DC001', 'Tốt', 0, 'Trả đúng hạn, không hư hỏng'),
('PTR002', 'DC002', 'Tốt', 0, 'Bóng tập còn dùng được'),
('PTR003', 'DC004', 'Tốt', 0, 'Bóng chuyền nguyên vẹn'),
('PTR004', 'DC006', 'Hư nhẹ', 50000, 'Vợt bị mờ logo'),
('PTR005', 'DC007', 'Tốt', 0, 'Vợt tập trả đúng hạn'),
('PTR006', 'DC009', 'Tốt', 0, 'Bóng đá nguyên vẹn'),
('PTR007', 'DC010', 'Tốt', 0, 'Bóng chuyền nguyên vẹn'),
('PTR008', 'DC011', 'Hư nhẹ', 30000, 'Bóng rổ bị mòn nhẹ'),
('PTR009', 'DC011', 'Tốt', 0, 'Bóng rổ còn tốt'),
('PTR010', 'DC012', 'Hư nặng', 120000, 'Vợt pickleball gãy cán'),
('PTR011', 'DC013', 'Hư nhẹ', 50000, 'Vợt bị trầy mặt'),
('PTR012', 'DC001', 'Tốt', 0, 'Bóng đá thi đấu nguyên vẹn');

-- CT_THUEDUNGCU
INSERT INTO "CT_THUEDUNGCU" ("MaPhieuThue", "MaKH", "MaCS", "MaDC", "SoLuong", "SoTienTheChan", "SoTienThanhToan") VALUES
('PT001', 'KH001', 'CS001', 'DC001', 1, 150000, 150000),
('PT003', 'KH003', 'CS002', 'DC004', 1, 200000, 200000),
('PT004', 'KH004', 'CS003', 'DC006', 1, 500000, 500000),
('PT005', 'KH005', 'CS003', 'DC007', 1, 350000, 350000),
('PT006', 'KH006', 'CS004', 'DC009', 1, 120000, 120000),
('PT007', 'KH007', 'CS004', 'DC010', 1, 120000, 120000),
('PT008', 'KH008', 'CS004', 'DC011', 1, 180000, 150000),
('PT009', 'KH009', 'CS004', 'DC011', 1, 300000, 270000),
('PT010', 'KH010', 'CS005', 'DC012', 1, 600000, 600000),
('PT011', 'KH011', 'CS005', 'DC013', 1, 400000, 400000),
('PT013', 'KH001', 'CS002', 'DC004', 1, 200000, 200000),
('PT014', 'KH003', 'CS005', 'DC012', 1, 600000, 600000);

-- BC_DOANHTHU_LDC
INSERT INTO "BC_DOANHTHU_LDC" ("MaBC_LDC", "MaLoaiDC", "MaCS", "Thang", "SoLuotThue", "TongTienThue", "TongTienPhatSinhHuHong") VALUES
('BC001', 'LDC01', 'CS001', '2024-01', 40, 6000000, 0),
('BC002', 'LDC02', 'CS001', '2024-01', 55, 3850000, 0),
('BC003', 'LDC01', 'CS001', '2024-02', 35, 5250000, 0),
('BC004', 'LDC04', 'CS002', '2024-01', 50, 10000000, 0),
('BC005', 'LDC05', 'CS002', '2024-01', 45, 4500000, 0),
('BC006', 'LDC06', 'CS003', '2024-01', 38, 19000000, 50000),
('BC007', 'LDC07', 'CS003', '2024-01', 42, 14700000, 0),
('BC008', 'LDC08', 'CS003', '2024-01', 80, 9600000, 0),
('BC009', 'LDC01', 'CS004', '2024-01', 60, 7200000, 0),
('BC010', 'LDC04', 'CS004', '2024-01', 55, 9900000, 30000),
('BC011', 'LDC09', 'CS004', '2024-01', 30, 9000000, 30000),
('BC012', 'LDC10', 'CS005', '2024-01', 55, 33000000, 120000),
('BC013', 'LDC11', 'CS005', '2024-01', 60, 24000000, 50000),
('BC014', 'LDC12', 'CS005', '2024-01', 90, 7200000, 0);

COMMIT;
