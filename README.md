[README_Nhom16_SportCourtBooking.md](https://github.com/user-attachments/files/26852486/README_Nhom16_SportCourtBooking.md)
# CONTRIBUTING GUIDE - SPORT COURT BOOKING MANAGEMENT

Tài liệu này quy định cách làm việc chung của nhóm cho đồ án **Quản lý sân thể thao**. Nội dung được xây dựng dựa trên mô tả đồ án của nhóm, gồm các nghiệp vụ quản lý sân, dụng cụ, khách hàng, hóa đơn, báo cáo doanh thu và thay đổi quy định. 

---

## 1. Repository Structure

```text
sport-court-booking-management/
├── README.md
├── docs/                        # tài liệu đồ án, ERD, API contract, quy trình
├── mobile/                      # ứng dụng React Native
│   ├── src/
│   │   ├── api/                 # gọi API
│   │   ├── assets/              # ảnh, icon, font
│   │   ├── components/          # component dùng chung
│   │   ├── constants/           # hằng số, config
│   │   ├── hooks/               # custom hooks
│   │   ├── navigation/          # khai báo navigation
│   │   ├── screens/             # các màn hình
│   │   │   ├── auth/
│   │   │   ├── customer/
│   │   │   ├── staff/
│   │   │   └── admin/
│   │   ├── store/               # state management
│   │   ├── types/               # type/interface
│   │   └── utils/               # hàm tiện ích
│   ├── App.tsx
│   └── package.json
├── backend/                     # Node.js / Express API
│   ├── src/
│   │   ├── config/              # env, db, app config
│   │   ├── controllers/         # nhận request, trả response
│   │   ├── middlewares/         # auth, validate, error handler
│   │   ├── models/              # model thao tác dữ liệu
│   │   ├── repositories/        # query database
│   │   ├── routes/              # định nghĩa route
│   │   ├── services/            # nghiệp vụ chính
│   │   ├── utils/               # helper
│   │   ├── validations/         # schema validate
│   │   └── server.js
│   └── package.json
├── database/
│   ├── schema/                  # script tạo bảng
│   ├── seed/                    # dữ liệu mẫu
│   └── policies/                # rule, rls, tham số hệ thống
└── .github/
    └── pull_request_template.md
```

---

## 2. Branch Strategy

### Các branch chính

- `main`: branch ổn định, dùng để nộp hoặc demo.
- `develop`: branch tích hợp toàn bộ tính năng đã qua kiểm tra cơ bản.

### Các branch làm việc

Format:

```bash
feature/<ten-tinh-nang>
bugfix/<ten-loi>
hotfix/<ten-loi-khan>
docs/<noi-dung>
refactor/<noi-dung>
```

### Ví dụ

```bash
feature/auth-login
feature/booking-court
feature/rent-equipment
feature/monthly-revenue-report
bugfix/booking-time-conflict
refactor/api-response-format
docs/update-readme
```

**Không code trực tiếp trên `main` hoặc `develop`.**

---

## 3. Workflow làm việc

### Bước 1: Cập nhật code mới nhất

```bash
git checkout develop
git pull origin develop
```

### Bước 2: Tạo branch mới

```bash
git checkout -b feature/booking-court
```

### Bước 3: Code

- Làm đúng phạm vi task được giao.
- Không sửa lan sang module người khác nếu không cần thiết.
- Nếu đụng dữ liệu dùng chung, báo nhóm trước.

### Bước 4: Commit

```bash
git add .
git commit -m "feat: implement court booking api"
```

### Bước 5: Push

```bash
git push origin feature/booking-court
```

### Bước 6: Tạo Pull Request

- Tạo PR từ branch cá nhân vào `develop`.
- Ghi rõ:
  - Mục tiêu chức năng
  - Các file chính đã sửa
  - Ảnh màn hình hoặc video demo nếu có UI
  - Các lưu ý test

### Bước 7: Review và Merge

- Ít nhất 1 người review trước khi merge.
- Chỉ merge khi:
  - Không conflict
  - App/API chạy được
  - Không phá flow cũ
  - Không còn lỗi rõ ràng

---

## 4. Rules bắt buộc

### Không được

- ❌ Push thẳng lên `main`
- ❌ Push code chưa test tối thiểu
- ❌ Tự ý đổi cấu trúc project cả nhóm đang dùng
- ❌ Commit chung nhiều thứ không liên quan trong 1 commit
- ❌ Hard-code URL, token, secret vào code
- ❌ Merge PR khi chưa đọc lại code của mình

### Bắt buộc

- ✅ Pull `develop` trước khi làm task mới
- ✅ Tạo branch riêng cho từng task
- ✅ Tên file, tên hàm, tên biến thống nhất
- ✅ Validate input ở backend
- ✅ Kiểm tra role trước các chức năng admin/staff
- ✅ Ghi chú rõ khi thay đổi database hoặc API contract

---

## 5. Commit Convention

Format:

```text
<type>: <noi-dung-ngan-gon>
```

### Types

- `feat`: thêm chức năng mới
- `fix`: sửa lỗi
- `refactor`: chỉnh code nhưng không đổi logic nghiệp vụ chính
- `docs`: cập nhật tài liệu
- `style`: format code, đổi giao diện nhỏ
- `test`: thêm hoặc sửa test
- `chore`: việc lặt vặt như config, package, script

### Ví dụ

```bash
feat: add customer lookup screen
feat: implement equipment return flow
fix: prevent duplicate court booking time
fix: validate customer phone number
refactor: split booking service by feature
docs: update git workflow guide
chore: add env example file
```

---

## 6. Module Ownership

Chia ownership theo **feature**, không chia kiểu một người ôm hết backend hoặc một người ôm hết frontend quá lâu.

### Các module chính

- Authentication & Authorization
- Customer Management
- Court Management
- Equipment Management
- Booking Court
- Rent / Return Equipment
- Invoice & Payment
- Monthly Revenue Report
- System Rules / Parameters

### Nguyên tắc ownership

- Mỗi task phải có **1 người chính** chịu trách nhiệm.
- Có thể có **1 người phụ** hỗ trợ UI, API hoặc test.
- Người làm feature phải hiểu:
  - màn hình liên quan
  - API liên quan
  - bảng dữ liệu liên quan
  - luồng nghiệp vụ liên quan

**Không chia kiểu tách rời hoàn toàn FE với BE nếu người làm không hiểu nghiệp vụ.** Cách đó dễ lệch API, lệch dữ liệu, lệch UI.

---

## 7. Xử lý conflict

Khi branch bị conflict với `develop`:

```bash
git checkout develop
git pull origin develop
git checkout feature/booking-court
git merge develop
```

Sau đó:

- Sửa conflict thủ công
- Chạy lại app / API
- Commit lại phần resolve

```bash
git add .
git commit -m "fix: resolve conflict with develop"
git push origin feature/booking-court
```

Nếu conflict ở file quan trọng như `navigation`, `route`, `schema`, `env`, phải kiểm tra kỹ vì đây là nhóm file rất dễ gãy hệ thống.

---

## 8. Testing Rule

Trước khi push hoặc tạo PR, tối thiểu phải tự test:

### Frontend

- Màn hình có render đúng không
- Navigation có chạy không
- Form có validate cơ bản không
- API lỗi thì UI có xử lý không
- Không bị crash khi thiếu dữ liệu

### Backend

- Route gọi được
- Status code đúng
- Validate input đúng
- Không trả dữ liệu sai field
- Xử lý được case lỗi cơ bản

### Nghiệp vụ cần test kỹ

- Không được trùng lịch thuê sân
- Không cho thuê sân đang tạm ngưng
- Không cho thuê dụng cụ không sẵn sàng
- Tính phụ thu đúng khung giờ 17h–22h
- Tính giảm giá khi thuê từ 4 giờ trở lên
- Trả dụng cụ phải tính đúng tiền hoàn lại
- Hóa đơn phải cộng đúng tổng tiền
- Báo cáo doanh thu tháng phải tổng hợp đúng

---

## 9. Database Rule

Database hiện bám sát các nhóm dữ liệu chính của đồ án:

- `HANGKHACHHANG`
- `KHACHHANG`
- `COSO`
- `LOAITHETHAO`
- `SAN`
- `PHIEUTHUESAN`
- `LOAIDUNGCU`
- `DUNGCU`
- `PHIEUNHAPDUNGCU`
- `CHITIETNHAP`
- `PHIEUTHUEDUNGCU`
- `CHITIETTHUEDUNGCU`
- `PHIEUTRADUNGCU`
- `CHITIETTRADUNGCU`
- `HOADON`
- `CHITIETHOADON`
- `THAMSO`

### Quy tắc

- Không tự ý đổi tên bảng, tên cột khi chưa thống nhất.
- Mọi thay đổi database phải cập nhật:
  - schema
  - seed nếu có
  - tài liệu ERD / data dictionary
  - API bị ảnh hưởng
- Các field nghiệp vụ quan trọng phải được validate ở cả backend và database nếu phù hợp.
- Bảng `THAMSO` dùng cho quy định thay đổi được, không hard-code trong nhiều nơi.

### Các ràng buộc nghiệp vụ phải giữ

- CCCD và số điện thoại khách hàng không được trùng.
- Không xóa sân đang có lịch thuê.
- Không xóa dụng cụ đang được thuê.
- Không sửa dữ liệu giao dịch đã thanh toán nếu chưa có rule rõ ràng.
- Trạng thái sân và dụng cụ phải nhất quán với luồng thuê/trả.

---

## 10. Coding Rules

### Chung

- Đặt tên rõ nghĩa, không viết tắt bừa bãi.
- Một hàm chỉ nên làm một việc chính.
- Không nhét toàn bộ logic vào controller hoặc screen.
- Tách phần nghiệp vụ ra `service`.
- Tách query ra `repository` hoặc lớp tương đương.

### Frontend

- Screen chỉ xử lý hiển thị và điều hướng.
- Logic gọi API tách sang `api/` hoặc `hooks/`.
- Component dùng chung phải tái sử dụng được.
- Không viết navigation lung tung trong từng màn hình nếu chưa có cấu trúc rõ.

### Backend

- `route` nhận endpoint
- `controller` nhận request/response
- `service` xử lý nghiệp vụ
- `repository/model` xử lý dữ liệu
- `middleware` lo auth, validate, error

### Ví dụ luồng chuẩn

```text
Route -> Controller -> Service -> Repository/DB
```

---

## 11. UI Rules (React Native)

- UI bám theo file thiết kế đã chốt.
- Không tự ý đổi màu, font, spacing toàn app.
- Màn hình phải thống nhất:
  - header
  - button style
  - input style
  - card/list style
  - thông báo lỗi
- Form phải có trạng thái:
  - loading
  - success
  - error
  - empty
- Các màn hình chính cần ưu tiên hoàn thiện:
  - đăng nhập
  - tra cứu sân
  - đặt sân
  - thuê dụng cụ
  - trả dụng cụ
  - hóa đơn
  - báo cáo doanh thu

---

## 12. Issue & Task Management

Mỗi task nên có format ngắn gọn như sau:

```text
[Tên module] - [Tên việc] - [Mức độ]
```

### Ví dụ

```text
[Booking] - Tạo API kiểm tra sân trống - High
[Mobile] - Dựng màn hình tra cứu sân - High
[Database] - Tạo bảng PHIEUTHUESAN - High
[Invoice] - Tính tổng tiền hóa đơn - Medium
[Docs] - Cập nhật API contract - Medium
```

### Trạng thái task

- `Todo`
- `In Progress`
- `Review`
- `Done`
- `Blocked`

---

## 13. Release Flow

### Luồng release cơ bản

- Merge các feature ổn vào `develop`
- Test tích hợp trên `develop`
- Chốt bản demo / nộp bài
- Merge `develop` vào `main`
- Tag version nếu cần

### Gợi ý mốc version

- `v0.1.0`: chạy khung app + login + navigation
- `v0.2.0`: CRUD dữ liệu chính
- `v0.3.0`: booking sân + thuê dụng cụ
- `v0.4.0`: hóa đơn + báo cáo
- `v1.0.0`: bản hoàn chỉnh để demo / nộp

---

## 14. Team Responsibility

Cả nhóm phải thống nhất 3 thứ trước khi code mạnh:

- Cấu trúc project
- API contract cơ bản
- Quy ước branch / commit / PR

Mỗi người phải chịu trách nhiệm với code mình đẩy lên.

**Code chạy trên máy mình nhưng kéo về máy người khác vỡ thì vẫn là chưa xong.**

---

## 15. Nguyên tắc quan trọng nhất

```text
Làm ít nhưng đúng còn hơn làm nhiều nhưng vỡ.
```

Ưu tiên theo thứ tự:

1. Chốt nghiệp vụ
2. Chốt database và API
3. Làm flow chính chạy được end-to-end
4. Rồi mới polish UI và tối ưu thêm

---

## 16. Phạm vi chức năng của dự án

README này đang bám theo các chức năng chính của đồ án:

- Đăng nhập và phân quyền người dùng
- Tiếp nhận khách hàng
- Quản lý hạng khách hàng
- Quản lý cơ sở
- Quản lý loại thể thao và sân
- Lập phiếu thuê sân
- Quản lý loại dụng cụ và dụng cụ
- Lập phiếu nhập dụng cụ
- Lập phiếu thuê dụng cụ
- Lập phiếu trả dụng cụ
- Tra cứu sân, dụng cụ, khách hàng, phiếu thuê sân
- Lập hóa đơn thanh toán
- Lập báo cáo doanh thu tháng
- Thay đổi quy định hệ thống

---

## 17. Tài liệu gốc tham chiếu

README này được dựng dựa trên tài liệu đồ án **Quản lý sân thể thao** của Nhóm 16, trong đó mô tả rõ:

- bài toán quản lý sân thể thao
- yêu cầu nghiệp vụ, chất lượng, hệ thống
- luồng dữ liệu cho từng biểu mẫu
- thiết kế kiến trúc 3 lớp
- thiết kế dữ liệu với các bảng như `SAN`, `PHIEUTHUESAN`, `DUNGCU`, `HOADON`, `THAMSO` và các bảng liên quan

