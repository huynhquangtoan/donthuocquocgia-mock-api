const express = require('express');
const router = express.Router();
const { authenticateToken } = require('../middleware/auth.middleware');
const { addDoctorToFacility, removeDoctorFromFacility, doctors } = require('../data/mockData');

/**
 * POST /api/v1/them-bac-si
 * Thêm bác sĩ vào cơ sở khám chữa bệnh
 * Requires: Bearer Token (facility)
 */
router.post('/them-bac-si', authenticateToken, (req, res) => {
  const { ma_lien_thong_bac_si } = req.body;

  // Validate input
  if (!ma_lien_thong_bac_si) {
    return res.status(400).json({
      success: false,
      error: {
        code: 'MISSING_FIELDS',
        message: 'Thiếu ma_lien_thong_bac_si'
      }
    });
  }

  // Check if user is facility
  if (req.user.type !== 'facility') {
    return res.status(403).json({
      success: false,
      error: {
        code: 'FORBIDDEN',
        message: 'Chỉ cơ sở khám chữa bệnh mới có quyền thêm bác sĩ'
      }
    });
  }

  const facilityCode = req.user.ma_lien_thong_co_so_kham_chua_benh;

  // Add doctor to facility (mock - always success)
  addDoctorToFacility(facilityCode, ma_lien_thong_bac_si);

  // Also add doctor to mock data if not exists
  if (!doctors.has(ma_lien_thong_bac_si)) {
    doctors.set(ma_lien_thong_bac_si, {
      ma_lien_thong_bac_si,
      ho_ten: `Bác sĩ ${ma_lien_thong_bac_si}`,
      chuyen_khoa: 'Đa khoa',
      password: 'doctor123',
      facilities: [facilityCode]
    });
  }

  res.json({
    success: true,
    data: {
      ma_lien_thong_bac_si,
      ma_lien_thong_co_so_kham_chua_benh: facilityCode
    },
    message: `Đã thêm bác sĩ ${ma_lien_thong_bac_si} vào cơ sở ${facilityCode}`
  });
});

/**
 * POST /api/v1/xoa-bac-si
 * Xóa bác sĩ khỏi cơ sở khám chữa bệnh
 * Requires: Bearer Token (facility)
 */
router.post('/xoa-bac-si', authenticateToken, (req, res) => {
  const { ma_lien_thong_bac_si } = req.body;

  // Validate input
  if (!ma_lien_thong_bac_si) {
    return res.status(400).json({
      success: false,
      error: {
        code: 'MISSING_FIELDS',
        message: 'Thiếu ma_lien_thong_bac_si'
      }
    });
  }

  // Check if user is facility
  if (req.user.type !== 'facility') {
    return res.status(403).json({
      success: false,
      error: {
        code: 'FORBIDDEN',
        message: 'Chỉ cơ sở khám chữa bệnh mới có quyền xóa bác sĩ'
      }
    });
  }

  const facilityCode = req.user.ma_lien_thong_co_so_kham_chua_benh;

  // Remove doctor from facility (mock - always success)
  removeDoctorFromFacility(facilityCode, ma_lien_thong_bac_si);

  res.json({
    success: true,
    data: {
      ma_lien_thong_bac_si,
      ma_lien_thong_co_so_kham_chua_benh: facilityCode
    },
    message: `Đã xóa bác sĩ ${ma_lien_thong_bac_si} khỏi cơ sở ${facilityCode}`
  });
});

module.exports = router;
