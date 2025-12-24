const express = require('express');
const router = express.Router();
const { generateToken } = require('../middleware/auth.middleware');
const { findFacility, findDoctor } = require('../data/mockData');

/**
 * POST /api/auth/dang-nhap-co-so-kham-chua-benh
 * Đăng nhập cơ sở khám chữa bệnh
 * Response theo tài liệu chính thức: { token, token_type }
 */
router.post('/dang-nhap-co-so-kham-chua-benh', (req, res) => {
  const { ma_lien_thong_co_so_kham_chua_benh, password } = req.body;

  // Validate input - return 422 theo tài liệu
  if (!ma_lien_thong_co_so_kham_chua_benh || !password) {
    return res.status(422).json({
      error: 'Mã liên thông cơ sở khám chữa bệnh hoặc mật khẩu không đúng'
    });
  }

  // Trong mock API, chấp nhận bất kỳ credentials nào
  const facility = findFacility(ma_lien_thong_co_so_kham_chua_benh);
  if (!facility) {
    return res.status(422).json({
      error: 'Mã liên thông cơ sở khám chữa bệnh không đúng'
    });
  }

  // Mock: chấp nhận bất kỳ password nào, hoặc validate nếu có trong mock data
  const isValid = facility.password === password;

  if (!isValid) {
    // Return 422 theo tài liệu chính thức
    return res.status(422).json({
      error: 'Mật khẩu không đúng'
    });
  }

  // Generate token
  const token = generateToken({
    type: 'facility',
    ma_lien_thong_co_so_kham_chua_benh,
    ten_co_so: facility ? facility.ten_co_so : 'Cơ sở khám chữa bệnh Mock'
  }, '7d'); // Token có hiệu lực 7 ngày theo tài liệu

  // Response theo đúng format tài liệu chính thức
  res.json({
    token: token,
    token_type: 'bearer'
  });
});

/**
 * POST /api/auth/dang-nhap-bac-si
 * Đăng nhập bác sĩ
 * Response theo tài liệu chính thức: { token, token_type }
 */
router.post('/dang-nhap-bac-si', (req, res) => {
  const { ma_lien_thong_bac_si, ma_lien_thong_co_so_kham_chua_benh, password } = req.body;

  // Validate input - return 422 theo tài liệu
  if (!ma_lien_thong_bac_si || !ma_lien_thong_co_so_kham_chua_benh || !password) {
    return res.status(422).json({
      error: 'Thiếu thông tin đăng nhập'
    });
  }

  const doctor = findDoctor(ma_lien_thong_bac_si);
  if (!doctor) {
    return res.status(422).json({
      error: 'Mã liên thông bác sĩ không đúng'
    });
  }

  const facility = findFacility(ma_lien_thong_co_so_kham_chua_benh);
  if (!facility) {
    return res.status(422).json({
      error: 'Mã liên thông cơ sở khám chữa bệnh không đúng'
    });
  }

  const isValid = doctor.password === password;

  if (!isValid) {
    // Return 422 theo tài liệu chính thức
    return res.status(422).json({
      error: 'Mật khẩu không đúng'
    });
  }

  // Generate token
  const token = generateToken({
    type: 'doctor',
    ma_lien_thong_bac_si,
    ma_lien_thong_co_so_kham_chua_benh,
    ho_ten: doctor ? doctor.ho_ten : 'Bác sĩ Mock'
  }, '7d'); // Token có hiệu lực 7 ngày theo tài liệu

  // Response theo đúng format tài liệu chính thức
  res.json({
    token: token,
    token_type: 'bearer'
  });
});

module.exports = router;
