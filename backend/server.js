require('dotenv').config();
const express = require('express');
const cors = require('cors');
const http = require('http');
const { Server } = require('socket.io');
const connectDB = require('./config/db');

const app = express();
const server = http.createServer(app);
const io = new Server(server, { cors: { origin: process.env.CLIENT_URL || 'http://localhost:5173', credentials: true } });
global.io = io;

// Connect DB
connectDB();

// Middleware
app.use(cors({ origin: process.env.CLIENT_URL || 'http://localhost:5173', credentials: true }));
app.use(express.json({ limit: '10mb' }));
app.use(express.urlencoded({ extended: true, limit: '10mb' }));

// Static uploads (profile images stored locally when Cloudinary is not configured)
app.use('/uploads', express.static('uploads'));


// Routes
app.use('/api/auth',           require('./routes/auth'));
app.use('/api/users',          require('./routes/users'));
app.use('/api/vendors',        require('./routes/vendors'));
app.use('/api/rfqs',           require('./routes/rfqs'));
app.use('/api/quotations',     require('./routes/quotations'));
app.use('/api/approvals',      require('./routes/approvals'));
app.use('/api/purchase-orders',require('./routes/purchaseOrders'));
app.use('/api/invoices',       require('./routes/invoices'));
app.use('/api/notifications',  require('./routes/notifications'));
app.use('/api/activity-logs',  require('./routes/activityLogs'));
app.use('/api/reports',        require('./routes/reports'));
app.use('/api/dashboard',      require('./routes/dashboard'));

// Health check
app.get('/api/health', (req, res) => res.json({ status: 'ok', time: new Date() }));

// 404
app.use((req, res) => res.status(404).json({ success: false, message: `Route ${req.originalUrl} not found` }));

// Error handler
app.use((err, req, res, next) => {
  console.error(err.stack);
  res.status(500).json({ success: false, message: err.message || 'Internal Server Error' });
});

// Socket.io
io.on('connection', (socket) => {
  socket.on('join', (userId) => { socket.join(userId); });
  socket.on('disconnect', () => {});
});

const PORT = process.env.PORT || 5000;
server.listen(PORT, () => console.log(`🚀 VendorBridge API running on port ${PORT}`));

server.on('error', (err) => {
  if (err.code === 'EADDRINUSE') {
    console.error(`\n❌ Port ${PORT} is already in use!`);
    console.error(`   Run: taskkill /F /IM node.exe  (to kill all node processes)`);
    console.error(`   Then restart: npm run dev\n`);
    process.exit(1);
  } else {
    throw err;
  }
});
