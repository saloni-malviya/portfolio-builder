const path = require('path');
const express = require('express');
const cors = require('cors');
const helmet = require('helmet');
const morgan = require('morgan');
const env = require('./config/env');
const apiRoutes = require('./routes');
const { notFoundHandler, globalErrorHandler } = require('./middlewares/errorHandler');

const app = express();

app.use(
  helmet({
    crossOriginResourcePolicy: { policy: 'cross-origin' },
  })
);

app.use(
  cors({
    origin: [env.clientUrl, 'http://127.0.0.1:5173', 'http://localhost:5173'],
    credentials: true,
  })
);

if (env.nodeEnv !== 'test') {
  app.use(morgan('dev'));
}

app.use(express.json({ limit: '5mb' }));
app.use(express.urlencoded({ extended: true, limit: '5mb' }));

// Serves seeded starter SVG visuals
app.use('/uploads', express.static(path.resolve(__dirname, '../uploads')));

app.use('/api', apiRoutes);

app.use(notFoundHandler);
app.use(globalErrorHandler);

module.exports = app;
