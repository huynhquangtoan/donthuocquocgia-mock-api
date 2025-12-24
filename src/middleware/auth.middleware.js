const jwt = require('jsonwebtoken');

const JWT_SECRET = process.env.JWT_SECRET || 'mock-api-secret';

/**
 * Middleware xác thực Bearer Token cho CSKCB và Bác sĩ
 */
const authenticateToken = (req, res, next) => {
  const authHeader = req.headers['authorization'];
  const token = authHeader && authHeader.split(' ')[1]; // Bearer TOKEN

  if (!token) {
    return res.status(401).json({
      success: false,
      error: {
        code: 'UNAUTHORIZED',
        message: 'Không tìm thấy token xác thực'
      }
    });
  }

  try {
    const decoded = jwt.verify(token, JWT_SECRET);
    req.user = decoded;
    next();
  } catch (err) {
    return res.status(403).json({
      success: false,
      error: {
        code: 'INVALID_TOKEN',
        message: 'Token không hợp lệ hoặc đã hết hạn'
      }
    });
  }
};

/**
 * Middleware xác thực App Key cho Nhà thuốc
 */
const authenticateAppKey = (req, res, next) => {
  const appName = req.headers['app-name'];
  const appKey = req.headers['app-key'];

  // Trong mock API, chấp nhận bất kỳ app-name và app-key nào không rỗng
  // hoặc kiểm tra với giá trị trong .env
  if (!appName || !appKey) {
    return res.status(401).json({
      success: false,
      error: {
        code: 'UNAUTHORIZED',
        message: 'Thiếu app-name hoặc app-key trong header'
      }
    });
  }

  // Trong môi trường mock, có thể validate với env hoặc chấp nhận tất cả
  const validAppName = process.env.APP_NAME;
  const validAppKey = process.env.APP_KEY;

  if (validAppName && validAppKey) {
    if (appName !== validAppName || appKey !== validAppKey) {
      return res.status(403).json({
        success: false,
        error: {
          code: 'INVALID_CREDENTIALS',
          message: 'app-name hoặc app-key không hợp lệ'
        }
      });
    }
  }

  req.app = { name: appName, key: appKey };
  next();
};

/**
 * Generate JWT Token
 */
const generateToken = (payload, expiresIn = '24h') => {
  return jwt.sign(payload, JWT_SECRET, { expiresIn });
};

module.exports = {
  authenticateToken,
  authenticateAppKey,
  generateToken
};
