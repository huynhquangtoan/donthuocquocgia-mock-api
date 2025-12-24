# Mock API Đơn thuốc Quốc gia

Mock API cho hệ thống **Đơn thuốc Quốc gia - Bộ Y tế** dùng để test khi không có môi trường thật.

## Cài đặt

```bash
npm install
```

## Chạy server

```bash
# Development mode (với nodemon)
npm run dev

# Production mode
npm start
```

Server sẽ chạy tại: `http://localhost:3000`

## Test Credentials

| Loại             | Mã liên thông            | Password                      |
| ---------------- | ------------------------ | ----------------------------- |
| CSKCB 1          | `MOCK1`                  | `password123`                 |
| CSKCB 2          | `MOCK2`                  | `password123`                 |
| Bác sĩ 1 (MOCK1) | `BSMOCK001`              | `doctor123`                   |
| Bác sĩ 2 (MOCK2) | `BSMOCK002`              | `doctor123`                   |
| Nhà thuốc        | `app-name: MockPharmacy` | `app-key: mock-api-key-12345` |

## API Endpoints

### 1. Cơ sở Khám chữa bệnh (Quản trị)

#### Đăng nhập CSKCB

```
POST /api/auth/dang-nhap-co-so-kham-chua-benh
Content-Type: application/json

Body:
{
  "ma_lien_thong_co_so_kham_chua_benh": "MOCK1",
  "password": "password123"
}

Response (200):
{
  "token": "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...",
  "token_type": "bearer"
}

Response lỗi (422):
{
  "error": "Mã liên thông cơ sở khám chữa bệnh hoặc mật khẩu không đúng"
}
```

#### Thêm Bác sĩ vào Cơ sở

```
POST /api/v1/them-bac-si
Authorization: Bearer {facility_token}
Content-Type: application/json

Body:
{
  "ma_lien_thong_bac_si": "BSMOCK001"
}

Response (200):
{
  "success": "Bạn đã thêm bác sĩ thành công"
}
```

#### Xóa Bác sĩ khỏi Cơ sở

```
POST /api/v1/xoa-bac-si
Authorization: Bearer {facility_token}
Content-Type: application/json

Body:
{
  "ma_lien_thong_bac_si": "BSMOCK001"
}

Response (200):
{
  "success": "Bạn đã xóa bác sĩ khỏi cơ sở khám chữa bệnh thành công"
}
```

### 2. Bác sĩ (Kê đơn)

#### Đăng nhập Bác sĩ

```
POST /api/auth/dang-nhap-bac-si
Content-Type: application/json

Body:
{
  "ma_lien_thong_bac_si": "BSMOCK001",
  "ma_lien_thong_co_so_kham_chua_benh": "MOCK1",
  "password": "doctor123"
}

Response (200):
{
  "token": "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...",
  "token_type": "bearer"
}
```

#### Gửi Đơn thuốc

```
POST /api/v1/gui-don-thuoc
Authorization: Bearer {doctor_token}
Content-Type: application/json

Body:
{
  "loai_don_thuoc": "c",
  "ma_don_thuoc": "MOCK1TEST01-c",
  "ho_ten_benh_nhan": "Nguyễn Văn A",
  "ma_dinh_danh_cong_dan": "001090000001",
  "ngay_sinh_benh_nhan": "01/01/1990",
  "can_nang": 65,
  "gioi_tinh": 2,
  "ma_so_the_bao_hiem_y_te": "BHYT-123",
  "dia_chi": "Hà Nội",
  "chan_doan": [
    {
      "ma_chan_doan": "J00",
      "ten_chan_doan": "Viêm mũi họng cấp",
      "ket_luan": "Viêm họng do virus"
    }
  ],
  "luu_y": "Kiêng đồ lạnh",
  "hinh_thuc_dieu_tri": 1,
  "thong_tin_don_thuoc": [
    {
      "ma_thuoc": "VD-12345-18",
      "biet_duoc": "Paracetamol",
      "ten_thuoc": "Panadol Extra",
      "don_vi_tinh": "Viên",
      "so_luong": 10,
      "cach_dung": "Uống 1 viên khi sốt > 38.5 độ"
    }
  ],
  "loi_dan": "Tái khám sau 3 ngày",
  "so_dien_thoai_nguoi_kham_benh": "0987654321",
  "ngay_tai_kham": 3,
  "ngay_gio_ke_don": "2025-12-10 10:00:00"
}

Response (200):
{
  "success": "Gửi đơn thuốc thành công",
  "checksum": "9a20c569b239fc25b93bf26ee2e11161f61691482293ff4d3f7b9dc7ce1b69dc"
}
```

### 3. Nhà thuốc (Phần mềm bán)

#### Lấy thông tin Đơn thuốc

```
GET /api/v1/thong-tin-don-thuoc/:ma_don_thuoc
Headers:
  app-name: MockPharmacy
  app-key: mock-api-key-12345

Response (200): Thông tin đơn thuốc đầy đủ
```

#### Cập nhật Đơn đã bán (Thanh toán)

```
POST /api/v1/cap-nhat-don-thuoc
Headers:
  app-name: MockPharmacy
  app-key: mock-api-key-12345
Content-Type: application/json

Body:
{
  "ma_don_thuoc": "MOCK1TEST01-c",
  "thong_tin_thuoc": [
    {
      "ma_thuoc_da_ke_don": "VD-12345-18",
      "ma_thuoc": "VD-12345-18",
      "biet_duoc": "Paracetamol",
      "ten_thuoc": "Panadol Extra",
      "don_vi_tinh": "Viên",
      "so_luong": 10,
      "so_luong_ban": 10,
      "cach_dung": "Uống 1 viên khi sốt > 38.5 độ"
    }
  ],
  "ma_dinh_danh_co_so_cung_ung_thuoc": "NT001",
  "ten_co_so_cung_ung_thuoc": "Nhà thuốc A",
  "so_dien_thoai_co_so_cung_ung_thuoc": "02412345678",
  "dia_chi_co_so_cung_ung_thuoc": "Số 1, Đường A, Hà Nội",
  "ma_hoa_don": "HD0001"
}
```

## Health Check

```
GET /health
```

## Chuẩn mã đơn thuốc

Format: `xxxxxyyyyyyy-z` (14 ký tự)

- `xxxxx`: Mã bảo hiểm CSKCB (5 ký tự) - ví dụ: `MOCK1`
- `yyyyyyy`: Mã tự sinh (7 ký tự, gồm 0-9 hoặc a-z)
- `z`: Loại đơn (`c`=thường, `n`=nghiện, `h`=hướng thần, `y`=YHCT)

Ví dụ: `MOCK1TEST01-c`

## Lưu ý

- Đây là **Mock API** chỉ dùng để test, không dùng cho production
- Tất cả dữ liệu lưu trong memory và sẽ bị mất khi restart server
- Token có hiệu lực 7 ngày
