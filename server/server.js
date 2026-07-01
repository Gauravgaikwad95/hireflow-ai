import 'dotenv/config';
import http from 'http';
import app from './src/app.js';
import connectDB from './src/config/db.js';
import logger from './src/utils/logger.js';
import connectRedis from './src/config/redis.js';
import configureCloudinary from './src/config/cloudinary.js';

const PORT = process.env.PORT || 5000;

const startServer = async () => {
  await connectDB();
  connectRedis();
  configureCloudinary();

  const server = http.createServer(app);
  server.listen(PORT, () => {
    console.log(`🚀 HireFlow API running on port ${PORT}`);
    console.log(`📍 Environment: ${process.env.NODE_ENV || 'development'}`);
  });

  process.on('SIGTERM', () => {
    console.log('SIGTERM received, shutting down gracefully');
    server.close(() => process.exit(0));
  });
};

startServer().catch((err) => {
  console.error('Failed to start server:', err);
  process.exit(1);
});
