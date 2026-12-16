const express = require('express');
const categoryController = require('../controllers/categoryController');
const validate = require('../middlewares/validate');
const {
  categoryRules,
  categoryUpdateRules,
  mongoIdParamRule,
} = require('../validators/requestValidators');

const router = express.Router();

router.get('/', categoryController.getAllCategories);
router.post('/', categoryRules, validate, categoryController.createCategory);
router.get('/:id', mongoIdParamRule, validate, categoryController.getCategoryById);
router.put('/:id', mongoIdParamRule, categoryUpdateRules, validate, categoryController.updateCategory);
router.delete('/:id', mongoIdParamRule, validate, categoryController.deleteCategory);

module.exports = router;
