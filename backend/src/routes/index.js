const express = require('express');
const categoryRoutes = require('./categoryRoutes');
const projectRoutes = require('./projectRoutes');
const templateRoutes = require('./templateRoutes');
const portfolioRoutes = require('./portfolioRoutes');
const uploadRoutes = require('./uploadRoutes');
const { isCloudinaryConfigured } = require('../config/cloudinary');
const { sendSuccess } = require('../utils/response');

const router = express.Router();

router.get('/health', (_req, res) => {
  return sendSuccess(
    res,
    {
      cloudinaryConfigured: isCloudinaryConfigured(),
      timestamp: new Date().toISOString(),
    },
    'Portfolio Builder API is healthy'
  );
});

router.use('/categories', categoryRoutes);
router.use('/projects', projectRoutes);
router.use('/templates', templateRoutes);
router.use('/portfolios', portfolioRoutes);
router.use('/uploads', uploadRoutes);

module.exports = router;
