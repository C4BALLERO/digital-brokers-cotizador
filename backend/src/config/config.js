const config = {
  port: process.env.PORT || 4000,
  uploadDir: 'uploads',
  maxFileSize: 10 * 1024 * 1024, // 10 MB
  allowedOrigins: ['http://localhost:3000', 'http://127.0.0.1:3000'],
};

module.exports = config;
