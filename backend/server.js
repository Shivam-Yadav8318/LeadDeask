require('dotenv').config();
const morgan = require('morgan');
const rateLimit = require('express-rate-limit');
const connectDB = require('./config/db');
const createApp = require('./app');

// Connect to MongoDB
connectDB();

const app = createApp();

app.use(morgan('dev'));

// Rate limiter for public lead submission endpoint (basic abuse protection)
const submitLimiter = rateLimit({
  windowMs: 15 * 60 * 1000, // 15 minutes
  max: 30,
  message: { success: false, message: 'Too many submissions, please try again later.' },
});
app.use('/api/leads', (req, res, next) => {
  if (req.method === 'POST') return submitLimiter(req, res, next);
  next();
});

const PORT = process.env.PORT || 5000;
app.listen(PORT, () => {
  console.log(`Server running in ${process.env.NODE_ENV || 'development'} mode on port ${PORT}`);
});
