const express = require('express');
const router = express.Router();
const crypto = require('crypto');
const Validator = require('fastest-validator');
const { authenticateToken } = require('../middleware/auth.middleware');
const { createPrescription } = require('../data/mockData');

const v = new Validator({
  useNewCustomCheckerFunction: true,
  messages: {
    required: "Trường '{field}' là bắt buộc",
    string: "Trường '{field}' phải là chuỗi ký tự",
    stringLength: "Trường '{field}' phải có đúng {expected} ký tự",
    stringMax: "Trường '{field}' không được quá {expected} ký tự",
    stringPattern: "Trường '{field}' không đúng định dạng",
    number: "Trường '{field}' phải là số",
    array: "Trường '{field}' phải là mảng",
    arrayMin: "Trường '{field}' phải có ít nhất {expected} phần tử",
    enumValue: "Trường '{field}' phải là một trong các giá trị: {expected}"
  }
});

/**
 * Schema validation cho thông tin thuốc
 */
const thuocSchema = {
  ma_thuoc: { type: 'string', max: 20, messages: { required: 'Thiếu mã thuốc' } },
  biet_duoc: { type: 'string', optional: true },
  ten_thuoc: { type: 'string', messages: { required: 'Thiếu tên thuốc' } },
  don_vi_tinh: { type: 'string', messages: { required: 'Thiếu đơn vị tính' } },
  so_luong: { type: 'number', positive: true, messages: { required: 'Thiếu số lượng', positive: 'Số lượng phải > 0' } },
  cach_dung: { type: 'string', messages: { required: 'Thiếu cách dùng' } }
};

/**
 * Schema validation cho chẩn đoán
 */
const chanDoanSchema = {
  ma_chan_doan: { type: 'string', messages: { required: 'Thiếu mã chẩn đoán ICD10' } },
  ten_chan_doan: { type: 'string', messages: { required: 'Thiếu tên chẩn đoán' } },
  ket_luan: { type: 'string', optional: true }
};

/**
 * Schema validation cho đợt dùng thuốc (bắt buộc với đơn nghiện/hướng thần/YHCT)
 */
const dotDungThuocSchema = {
  dot: { type: 'number', messages: { required: 'Thiếu số đợt' } },
  tu_ngay: { type: 'string', pattern: /^\d{2}\/\d{2}\/\d{4}$/, messages: { required: 'Thiếu ngày bắt đầu', stringPattern: 'Ngày phải theo format dd/mm/yyyy' } }
};

/**
 * Schema validation chính cho đơn thuốc
 * Theo tài liệu API Đơn thuốc Quốc gia
 */
const prescriptionSchema = {
  // 1. Loại đơn thuốc (bắt buộc, 1 ký tự: c/n/h/y)
  loai_don_thuoc: {
    type: 'enum',
    values: ['c', 'n', 'h', 'y'],
    messages: {
      required: 'Thiếu loại đơn thuốc',
      enumValue: "loai_don_thuoc phải là 'c' (cơ bản), 'n' (nghiện), 'h' (hướng thần), hoặc 'y' (YHCT)"
    }
  },

  // 2. Mã đơn thuốc (bắt buộc, 14 ký tự, format: xxxxxyyyyyyy-z)
  ma_don_thuoc: {
    type: 'string',
    length: 14,
    pattern: /^[A-Za-z0-9]{5}[A-Za-z0-9]{7}-[cnhy]$/,
    messages: {
      required: 'Thiếu mã đơn thuốc',
      stringLength: 'Mã đơn thuốc phải có đúng 14 ký tự',
      stringPattern: 'Mã đơn thuốc phải theo format: [5 ký tự mã CSKCB][7 ký tự]-[c/n/h/y]'
    }
  },

  // 3. Họ tên bệnh nhân (bắt buộc, max 500 ký tự)
  ho_ten_benh_nhan: {
    type: 'string',
    max: 500,
    messages: {
      required: 'Thiếu họ tên bệnh nhân'
    }
  },

  // 4. Ngày sinh bệnh nhân (bắt buộc, format: dd/mm/yyyy)
  ngay_sinh_benh_nhan: {
    type: 'string',
    pattern: /^\d{2}\/\d{2}\/\d{4}$/,
    messages: {
      required: 'Thiếu ngày sinh bệnh nhân',
      stringPattern: 'Ngày sinh phải theo format: dd/mm/yyyy'
    }
  },

  // 5. Mã định danh y tế (không bắt buộc, max 10 ký tự)
  ma_dinh_danh_y_te: {
    type: 'string',
    max: 10,
    optional: true
  },

  // 6. Mã định danh công dân (không bắt buộc, đúng 12 số)
  ma_dinh_danh_cong_dan: {
    type: 'string',
    pattern: /^\d{12}$/,
    optional: true,
    messages: {
      stringPattern: 'Mã định danh công dân phải là 12 chữ số'
    }
  },

  // 7. Cân nặng (không bắt buộc, số)
  can_nang: {
    type: 'number',
    optional: true,
    positive: true
  },

  // 8. Giới tính (bắt buộc: 1=chưa rõ, 2=nam, 3=nữ)
  gioi_tinh: {
    type: 'enum',
    values: [1, 2, 3],
    messages: {
      required: 'Thiếu giới tính',
      enumValue: 'Giới tính phải là 1 (chưa rõ), 2 (nam), hoặc 3 (nữ)'
    }
  },

  // 9. Mã số thẻ BHYT (không bắt buộc, max 15 ký tự)
  ma_so_the_bao_hiem_y_te: {
    type: 'string',
    max: 10,
    optional: true
  },

  // 10. Thông tin người giám hộ (bắt buộc nếu < 72 tháng tuổi, max 500 ký tự)
  thong_tin_nguoi_giam_ho: {
    type: 'string',
    max: 500,
    optional: true
  },

  // 11. Địa chỉ (bắt buộc, max 500 ký tự)
  dia_chi: {
    type: 'string',
    max: 500,
    messages: {
      required: 'Thiếu địa chỉ bệnh nhân'
    }
  },

  // 12. Chẩn đoán (bắt buộc, mảng)
  chan_doan: {
    type: 'array',
    min: 1,
    items: { type: 'object', props: chanDoanSchema },
    messages: {
      required: 'Thiếu chẩn đoán',
      arrayMin: 'Phải có ít nhất 1 chẩn đoán'
    }
  },

  // 13. Lưu ý (không bắt buộc, max 2000 ký tự)
  luu_y: {
    type: 'string',
    max: 2000,
    optional: true
  },

  // 14. Hình thức điều trị (bắt buộc nếu loại đơn là 'c')
  hinh_thuc_dieu_tri: {
    type: 'number',
    optional: true
  },

  // 15. Đợt dùng thuốc (bắt buộc nếu loại đơn là 'h', 'n', 'y')
  dot_dung_thuoc: {
    type: 'array',
    items: { type: 'object', props: dotDungThuocSchema },
    optional: true
  },

  // 16. Thông tin đơn thuốc (bắt buộc, mảng thuốc)
  thong_tin_don_thuoc: {
    type: 'array',
    min: 1,
    items: { type: 'object', props: thuocSchema },
    messages: {
      required: 'Thiếu thông tin đơn thuốc',
      arrayMin: 'Phải có ít nhất 1 thuốc trong đơn'
    }
  },

  // 17. Lời dặn (không bắt buộc)
  loi_dan: {
    type: 'string',
    max: 2000,
    optional: true
  },

  // 18. SĐT người khám bệnh (không bắt buộc, max 15 ký tự)
  so_dien_thoai_nguoi_kham_benh: {
    type: 'string',
    max: 15,
    optional: true
  },

  // 19. Ngày tái khám (không bắt buộc, số ngày)
  ngay_tai_kham: {
    type: 'number',
    optional: true,
    positive: true
  },

  // 20. Ngày giờ kê đơn
  ngay_gio_ke_don: {
    type: 'string',
    optional: true
  },

  // 21. Chữ ký số
  signature: {
    type: 'string',
    optional: true
  }
};

// Compile schema
const validatePrescription = v.compile(prescriptionSchema);

/**
 * Custom validation cho các trường phụ thuộc
 */
function validateConditionalRules(data) {
  const errors = [];

  // Kiểm tra loại đơn trong mã đơn khớp với loai_don_thuoc
  if (data.ma_don_thuoc && data.loai_don_thuoc) {
    const typeInCode = data.ma_don_thuoc.slice(-1);
    if (typeInCode !== data.loai_don_thuoc) {
      errors.push({
        field: 'ma_don_thuoc',
        message: `Loại đơn thuốc trong mã (${typeInCode}) không khớp với loai_don_thuoc (${data.loai_don_thuoc})`
      });
    }
  }

  // Bắt buộc hinh_thuc_dieu_tri nếu loại đơn là 'c'
  if (data.loai_don_thuoc === 'c' && !data.hinh_thuc_dieu_tri) {
    errors.push({
      field: 'hinh_thuc_dieu_tri',
      message: 'Hình thức điều trị là bắt buộc với đơn thuốc cơ bản (loại c)'
    });
  }

  // Bắt buộc dot_dung_thuoc nếu loại đơn là 'h', 'n', hoặc 'y'
  if (['h', 'n', 'y'].includes(data.loai_don_thuoc)) {
    if (!data.dot_dung_thuoc || data.dot_dung_thuoc.length === 0) {
      errors.push({
        field: 'dot_dung_thuoc',
        message: 'Đợt dùng thuốc là bắt buộc với đơn thuốc nghiện/hướng thần/YHCT'
      });
    }
  }

  return errors;
}

/**
 * Tạo checksum từ dữ liệu đơn thuốc
 */
function generateChecksum(data) {
  const jsonString = JSON.stringify(data);
  return crypto.createHash('sha256').update(jsonString).digest('hex');
}

/**
 * POST /api/v1/gui-don-thuoc
 * Gửi đơn thuốc lên hệ thống
 * Requires: Bearer Token (doctor)
 * Response: { success: "Gửi đơn thuốc thành công", checksum: "..." }
 */
router.post('/gui-don-thuoc', authenticateToken, (req, res) => {
  // Check if user is doctor
  if (req.user.type !== 'doctor') {
    return res.status(422).json({
      error: 'Chỉ bác sĩ mới có quyền gửi đơn thuốc'
    });
  }

  // Validate với fastest-validator
  const validationResult = validatePrescription(req.body);

  if (validationResult !== true) {
    return res.status(422).json({
      error: validationResult.map(err => err.message)
    });
  }

  // Validate các điều kiện phụ thuộc
  const conditionalErrors = validateConditionalRules(req.body);
  if (conditionalErrors.length > 0) {
    return res.status(422).json({
      error: conditionalErrors.map(err => err.message)
    });
  }

  const {
    loai_don_thuoc,
    ma_don_thuoc,
    ho_ten_benh_nhan,
    ma_dinh_danh_y_te,
    ma_dinh_danh_cong_dan,
    ngay_sinh_benh_nhan,
    can_nang,
    gioi_tinh,
    ma_so_the_bao_hiem_y_te,
    thong_tin_nguoi_giam_ho,
    dia_chi,
    chan_doan,
    luu_y,
    hinh_thuc_dieu_tri,
    dot_dung_thuoc,
    thong_tin_don_thuoc,
    loi_dan,
    so_dien_thoai_nguoi_kham_benh,
    ngay_tai_kham,
    ngay_gio_ke_don,
    signature
  } = req.body;

  // Create prescription data
  const prescriptionData = {
    ma_don_thuoc,
    loai_don_thuoc,
    ho_ten_benh_nhan,
    ma_dinh_danh_y_te: ma_dinh_danh_y_te || null,
    ma_dinh_danh_cong_dan: ma_dinh_danh_cong_dan || null,
    ngay_sinh_benh_nhan,
    can_nang,
    gioi_tinh,
    ma_so_the_bao_hiem_y_te: ma_so_the_bao_hiem_y_te || null,
    thong_tin_nguoi_giam_ho: thong_tin_nguoi_giam_ho || null,
    dia_chi,
    chan_doan,
    luu_y: luu_y || null,
    hinh_thuc_dieu_tri,
    dot_dung_thuoc: dot_dung_thuoc || null,
    thong_tin_don_thuoc,
    loi_dan: loi_dan || null,
    so_dien_thoai_nguoi_kham_benh: so_dien_thoai_nguoi_kham_benh || null,
    ngay_tai_kham: ngay_tai_kham || null,
    ngay_gio_ke_don: ngay_gio_ke_don || new Date().toISOString(),
    signature: signature || null,
    // Doctor info from token
    ma_lien_thong_bac_si: req.user.ma_lien_thong_bac_si,
    ma_lien_thong_co_so_kham_chua_benh: req.user.ma_lien_thong_co_so_kham_chua_benh,
    ten_bac_si: req.user.ho_ten
  };

  // Save prescription
  createPrescription(prescriptionData);

  // Generate checksum
  const checksum = generateChecksum(prescriptionData);

  // Response theo đúng format API thật
  res.json({
    success: 'Gửi đơn thuốc thành công',
    checksum: checksum
  });
});

module.exports = router;
