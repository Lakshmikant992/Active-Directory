const express = require('express');
const cors = require('cors');
const helmet = require('helmet');
const morgan = require('morgan');
const mongoose = require('mongoose');
require('dotenv').config();

// Set default JWT_SECRET if not provided
if (!process.env.JWT_SECRET) {
  process.env.JWT_SECRET = 'demo-secret-key-change-in-production';
  console.warn('⚠️  JWT_SECRET not set in .env, using default for development');
}

const authRoutes = require('./routes/auth');
const userRoutes = require('./routes/users');
const groupRoutes = require('./routes/groups');
const ouRoutes = require('./routes/ous');
const auditRoutes = require('./routes/audit');
const { authenticate } = require('./middleware/auth');

const app = express();

// Security Middleware
app.use(helmet());
app.use(cors({
  origin: process.env.CORS_ORIGIN || 'http://localhost:3000',
  credentials: true
}));

// Logging Middleware
app.use(morgan('combined'));

// Body Parser Middleware
app.use(express.json({ limit: '10mb' }));
app.use(express.urlencoded({ limit: '10mb', extended: true }));

// MongoDB Connection
mongoose.connect(process.env.MONGODB_URI || 'mongodb://localhost:27017/ad-management', {
  useNewUrlParser: true,
  useUnifiedTopology: true
})
.then(() => console.log('✅ MongoDB connected'))
.catch(err => console.error('❌ MongoDB connection error:', err));

// Routes
app.use('/api/auth', authRoutes);
app.use('/api/users', authenticate, userRoutes);
app.use('/api/groups', authenticate, groupRoutes);
app.use('/api/ous', authenticate, ouRoutes);
app.use('/api/audit', authenticate, auditRoutes);

// Health Check
app.get('/health', (req, res) => {
  res.json({ status: 'Server is running', timestamp: new Date() });
});

// Info endpoint - shows demo credentials and configuration
app.get('/info', (req, res) => {
  res.json({
    status: 'Server is running',
    mode: process.env.DEMO_MODE === 'false' ? 'LDAP' : 'DEMO',
    demoCredentials: process.env.DEMO_MODE === 'false' ? [] : [
      { username: 'admin', password: 'admin123', role: 'Admin' },
      { username: 'ituser', password: 'ituser123', role: 'IT Support' },
      { username: 'viewer', password: 'viewer123', role: 'Viewer' }
    ],
    endpoints: {
      login: 'POST /api/auth/login',
      verify: 'POST /api/auth/verify',
      logout: 'POST /api/auth/logout'
    }
  });
});

// 404 Handler
app.use((req, res) => {
  res.status(404).json({ error: 'Route not found' });
});

// Error Handler
app.use((err, req, res, next) => {
  console.error('Error:', err);
  res.status(err.status || 500).json({
    error: err.message || 'Internal Server Error',
    ...(process.env.NODE_ENV === 'development' && { stack: err.stack })
  });
});

const PORT = process.env.PORT || 5000;
app.listen(PORT, () => {
  console.log(`🚀 Server running on port ${PORT}`);
  console.log(`📋 Demo Mode: ${process.env.DEMO_MODE === 'false' ? 'DISABLED' : 'ENABLED'}`);
  if (process.env.DEMO_MODE !== 'false') {
    console.log('📝 Test Credentials Available:');
    console.log('   admin / admin123 (Admin)');
    console.log('   ituser / ituser123 (IT Support)');
    console.log('   viewer / viewer123 (Viewer)');
    console.log('📡 Get credentials at: http://localhost:5000/info');
  }
});

module.exports = app;
