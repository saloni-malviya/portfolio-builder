const express = require('express');
const templateController = require('../controllers/templateController');
const validate = require('../middlewares/validate');
const { templateRules } = require('../validators/requestValidators');

const router = express.Router();

router.get('/default', templateController.getDefaultTemplate);
router.put('/default', templateRules, validate, templateController.updateDefaultTemplate);
router.post('/default/reset', templateController.resetDefaultTemplate);

module.exports = router;
