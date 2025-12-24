const express = require('express');
const cors = require('cors');
require('dotenv').config();

const authRoutes = require('./routes/auth.routes');
const facilityRoutes = require('./routes/facility.routes');
const doctorRoutes = require('./routes/doctor.routes');
const pharmacyRoutes = require('./routes/pharmacy.routes');

const app = express();
const PORT = process.env.PORT || 3000;

// Middleware
app.use(cors());
app.use(express.json());

// Request logging middleware
app.use((req, res, next) => {
  if (req.path !== '/health') {
    console.log(`[${new Date().toISOString()}] ${req.method} ${req.path}`, req.body);
  }
  next();
});

// Routes
app.use('/api/auth', authRoutes);
app.use('/api/v1', facilityRoutes);
app.use('/api/v1', doctorRoutes);
app.use('/api/v1', pharmacyRoutes);

// Health check
app.get('/health', (req, res) => {
  res.json({
    status: 'ok',
    message: 'Mock API Đơn thuốc Quốc gia đang hoạt động',
    timestamp: new Date().toISOString()
  });
});

// 404 handler
app.use((req, res) => {
  res.status(404).json({
    success: false,
    error: {
      code: 'NOT_FOUND',
      message: `Endpoint ${req.method} ${req.path} không tồn tại`
    }
  });
});

// Error handler
app.use((err, req, res, next) => {
  console.error('Error:', err);
  res.status(500).json({
    success: false,
    error: {
      code: 'INTERNAL_ERROR',
      message: 'Lỗi hệ thống'
    }
  });
});

app.listen(PORT, () => {
  console.log(`
╔════════════════════════════════════════════════════════════╗
║     Mock API Đơn thuốc Quốc gia - Bộ Y tế                  ║
║     Server đang chạy tại: http://localhost:${PORT}            ║
╚════════════════════════════════════════════════════════════╝
  `);
});

module.exports = app;
