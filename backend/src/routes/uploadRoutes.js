const express = require('express');
const uploadController = require('../controllers/uploadController');
const upload = require('../middlewares/upload');

const router = express.Router();

router.post('/image', upload.single('image'), uploadController.uploadSingleImage);

module.exports = router;
