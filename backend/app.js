const express = require('express');
const cors = require('cors');
const helmet = require('helmet');
const leadRoutes = require('./routes/leadRoutes');

// App factory WITHOUT DB connection or listen() — used by server.js and tests
const createApp = () => {
  const app = express();
  app.use(helmet());
  app.use(cors());
  app.use(express.json({ limit: '10kb' }));
  app.use(express.urlencoded({ extended: true }));

  app.use('/api/leads', leadRoutes);

  app.get('/api/health', (req, res) => {
    res.status(200).json({ success: true, message: 'LeadDesk Mini API is running' });
  });

  app.use((req, res) => {
    res.status(404).json({ success: false, message: 'Route not found' });
  });

  app.use((err, req, res, next) => {
    console.error(err.stack);
    res.status(500).json({ success: false, message: 'Something went wrong on the server' });
  });

  return app;
};

module.exports = createApp;
