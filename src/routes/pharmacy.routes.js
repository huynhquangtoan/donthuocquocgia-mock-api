const express = require('express');
const router = express.Router();
const { authenticateAppKey } = require('../middleware/auth.middleware');
const { findPrescription, updatePrescriptionSold, createPrescription } = require('../data/mockData');

/**
 * GET /api/v1/thong-tin-don-thuoc/:ma_don_thuoc
 * Lấy thông tin đơn thuốc
 * Requires: app-name và app-key headers
 */
router.get('/thong-tin-don-thuoc/:ma_don_thuoc', authenticateAppKey, (req, res) => {
  const { ma_don_thuoc } = req.params;

  if (!ma_don_thuoc) {
    return res.status(400).json({
      success: false,
      error: {
        code: 'MISSING_PRESCRIPTION_CODE',
        message: 'Thiếu mã đơn thuốc'
      }
    });
  }

  // Find prescription
  let prescription = findPrescription(ma_don_thuoc);

  // If not found, create a mock prescription for testing
  if (!prescription) {
    // Create mock prescription data for demo purposes
    prescription = {
      ma_don_thuoc,
      loai_don_thuoc: ma_don_thuoc.endsWith('-c') ? 'c' : (ma_don_thuoc.endsWith('-n') ? 'n' : 'c'),
      ho_ten_benh_nhan: 'Nguyễn Văn A (Mock)',
      ma_dinh_danh_cong_dan: '001090000001',
      ngay_sinh_benh_nhan: '01/01/1990',
      can_nang: 65,
      gioi_tinh: 1,
      ma_so_the_bao_hiem_y_te: 'DN4010123456789',
      dia_chi: 'Hà Nội',
      chan_doan: [
        {
          ma_chan_doan: 'J00',
          ten_chan_doan: 'Viêm mũi họng cấp',
          ket_luan: 'Viêm họng do virus'
        }
      ],
      luu_y: 'Kiêng đồ lạnh',
      hinh_thuc_dieu_tri: 1,
      thong_tin_don_thuoc: [
        {
          ma_thuoc: 'VD-12345-18',
          biet_duoc: 'Paracetamol',
          ten_thuoc: 'Panadol Extra',
          don_vi_tinh: 'Viên',
          so_luong: 10,
          cach_dung: 'Uống 1 viên khi sốt > 38.5 độ'
        }
      ],
      loi_dan: 'Tái khám sau 3 ngày',
      so_dien_thoai_nguoi_kham_benh: '0987654321',
      ngay_tai_kham: 3,
      ngay_gio_ke_don: new Date().toISOString(),
      ma_lien_thong_bac_si: 'BS000123',
      ma_lien_thong_co_so_kham_chua_benh: 'CSKCB001',
      ten_bac_si: 'Nguyễn Văn Bác Sĩ',
      ten_co_so_kham_chua_benh: 'Phòng khám Đa khoa ABC',
      created_at: new Date().toISOString(),
      status: 'pending'
    };

    // Save this mock prescription
    createPrescription(prescription);
  }

  res.json({
    success: true,
    data: prescription,
    message: 'Lấy thông tin đơn thuốc thành công'
  });
});

/**
 * POST /api/v1/cap-nhat-don-thuoc
 * Cập nhật đơn thuốc đã bán (thanh toán)
 * Requires: app-name và app-key headers
 */
router.post('/cap-nhat-don-thuoc', authenticateAppKey, (req, res) => {
  const {
    ma_don_thuoc,
    thong_tin_thuoc,
    ma_dinh_danh_co_so_cung_ung_thuoc,
    ten_co_so_cung_ung_thuoc,
    so_dien_thoai_co_so_cung_ung_thuoc,
    dia_chi_co_so_cung_ung_thuoc,
    ma_hoa_don
  } = req.body;

  // Validate required fields
  if (!ma_don_thuoc) {
    return res.status(400).json({
      success: false,
      error: {
        code: 'MISSING_FIELDS',
        message: 'Thiếu ma_don_thuoc'
      }
    });
  }

  if (!thong_tin_thuoc || !Array.isArray(thong_tin_thuoc) || thong_tin_thuoc.length === 0) {
    return res.status(400).json({
      success: false,
      error: {
        code: 'MISSING_FIELDS',
        message: 'Thiếu thông tin thuốc hoặc danh sách thuốc rỗng'
      }
    });
  }

  // Find prescription (or create mock if not exists)
  let prescription = findPrescription(ma_don_thuoc);

  if (!prescription) {
    // Create a mock prescription for testing
    prescription = createPrescription({
      ma_don_thuoc,
      loai_don_thuoc: 'c',
      ho_ten_benh_nhan: 'Bệnh nhân Mock',
      status: 'pending',
      thong_tin_don_thuoc: thong_tin_thuoc
    });
  }

  // Update prescription with sold info
  const soldData = {
    thong_tin_thuoc,
    ma_dinh_danh_co_so_cung_ung_thuoc,
    ten_co_so_cung_ung_thuoc,
    so_dien_thoai_co_so_cung_ung_thuoc,
    dia_chi_co_so_cung_ung_thuoc,
    ma_hoa_don,
    sold_by_app: req.app.name
  };

  const updatedPrescription = updatePrescriptionSold(ma_don_thuoc, soldData);

  res.json({
    success: true,
    data: {
      ma_don_thuoc,
      ma_hoa_don,
      ma_dinh_danh_co_so_cung_ung_thuoc,
      ten_co_so_cung_ung_thuoc,
      updated_at: new Date().toISOString(),
      status: 'sold'
    },
    message: 'Cập nhật đơn thuốc đã bán thành công'
  });
});

module.exports = router;
