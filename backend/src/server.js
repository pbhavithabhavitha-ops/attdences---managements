require('dotenv').config();
const app = require('./app');
const connectDB = require('./config/db');

const PORT = process.env.PORT || 5000;

// Connect to database (non-blocking — server starts even if DB is down)
connectDB()
  .then(() => console.log('✅ MongoDB connected'))
  .catch((err) => console.error('⚠️  MongoDB connection failed:', err.message, '\n   Server will continue without DB. API calls requiring DB will fail.'));

const server = app.listen(PORT, () => {
  console.log(`\n🚀 AttendEase server running in ${process.env.NODE_ENV} mode on port ${PORT}`);
  console.log(`   Frontend:  http://localhost:${PORT}`);
  console.log(`   API:       http://localhost:${PORT}/api/v1`);
  console.log(`   Health:    http://localhost:${PORT}/health\n`);
});

// Handle unhandled promise rejections
process.on('unhandledRejection', (err) => {
  console.error(`Error: ${err.message}`);
  server.close(() => process.exit(1));
});
