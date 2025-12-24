/**
 * Mock Data Store
 * Lưu trữ dữ liệu mock trong memory
 * Dữ liệu theo chuẩn tài liệu API Đơn thuốc Quốc gia
 */

// Danh sách cơ sở khám chữa bệnh
// ma_lien_thong_co_so_kham_chua_benh: mã bảo hiểm cơ sở (5 ký tự)
const facilities = new Map([
  ['MOCK1', {
    ma_lien_thong_co_so_kham_chua_benh: 'MOCK1',
    ten_co_so: 'Phòng khám Đa khoa Mock',
    dia_chi: 'Số 123, Đường XYZ, Quận 1, TP.HCM',
    password: 'password123',
    doctors: ['BSMOCK001']
  }],
  ['MOCK2', {
    ma_lien_thong_co_so_kham_chua_benh: 'MOCK2',
    ten_co_so: 'Bệnh viện Đa khoa Mock',
    dia_chi: 'Số 456, Đường ABC, Hoàn Kiếm, Hà Nội',
    password: 'password123',
    doctors: ['BSMOCK002']
  }]
]);

// Danh sách bác sĩ
// ma_lien_thong_bac_si: mã liên thông bác sĩ được cấp bởi hệ thống đơn thuốc quốc gia
const doctors = new Map([
  ['BSMOCK001', {
    ma_lien_thong_bac_si: 'BSMOCK001',
    ho_ten: 'Nguyễn Văn Bác Sĩ',
    chuyen_khoa: 'Nội tổng quát',
    password: 'doctor123',
    facilities: ['MOCK1']
  }],
  ['BSMOCK002', {
    ma_lien_thong_bac_si: 'BSMOCK002',
    ho_ten: 'Trần Thị Y Sĩ',
    chuyen_khoa: 'Nhi khoa',
    password: 'doctor123',
    facilities: ['MOCK2']
  }]
]);

// Danh sách đơn thuốc đã gửi
const prescriptions = new Map();

// Danh sách hóa đơn đã bán
const soldPrescriptions = new Map();

/**
 * Facility functions
 */
const findFacility = (code) => facilities.get(code);

const addDoctorToFacility = (facilityCode, doctorCode) => {
  const facility = facilities.get(facilityCode);
  if (facility && !facility.doctors.includes(doctorCode)) {
    facility.doctors.push(doctorCode);

    // Thêm bác sĩ vào danh sách nếu chưa có
    if (!doctors.has(doctorCode)) {
      doctors.set(doctorCode, {
        ma_lien_thong_bac_si: doctorCode,
        ho_ten: `Bác sĩ ${doctorCode}`,
        chuyen_khoa: 'Đa khoa',
        password: 'doctor123',
        facilities: [facilityCode]
      });
    } else {
      const doctor = doctors.get(doctorCode);
      if (!doctor.facilities.includes(facilityCode)) {
        doctor.facilities.push(facilityCode);
      }
    }
    return true;
  }
  return false;
};

const removeDoctorFromFacility = (facilityCode, doctorCode) => {
  const facility = facilities.get(facilityCode);
  if (facility) {
    const index = facility.doctors.indexOf(doctorCode);
    if (index > -1) {
      facility.doctors.splice(index, 1);
      return true;
    }
  }
  return false;
};

/**
 * Doctor functions
 */
const findDoctor = (code) => doctors.get(code);

const isDoctorInFacility = (doctorCode, facilityCode) => {
  const facility = facilities.get(facilityCode);
  return facility && facility.doctors.includes(doctorCode);
};

/**
 * Prescription functions
 */
const createPrescription = (data) => {
  const prescription = {
    ...data,
    created_at: new Date().toISOString(),
    status: 'pending' // pending, sold, partially_sold
  };
  prescriptions.set(data.ma_don_thuoc, prescription);
  return prescription;
};

const findPrescription = (code) => prescriptions.get(code);

const updatePrescriptionSold = (maDonThuoc, soldData) => {
  const prescription = prescriptions.get(maDonThuoc);
  if (prescription) {
    prescription.status = 'sold';
    prescription.sold_at = new Date().toISOString();
    prescription.sold_info = soldData;
    prescriptions.set(maDonThuoc, prescription);
    soldPrescriptions.set(maDonThuoc, {
      ...prescription,
      ...soldData
    });
    return prescription;
  }
  return null;
};

const getAllPrescriptions = () => Array.from(prescriptions.values());

module.exports = {
  // Facility
  facilities,
  findFacility,
  addDoctorToFacility,
  removeDoctorFromFacility,

  // Doctor
  doctors,
  findDoctor,
  isDoctorInFacility,

  // Prescription
  prescriptions,
  createPrescription,
  findPrescription,
  updatePrescriptionSold,
  getAllPrescriptions,
  soldPrescriptions
};
