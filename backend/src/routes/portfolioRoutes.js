const express = require('express');
const portfolioController = require('../controllers/portfolioController');
const validate = require('../middlewares/validate');
const {
  portfolioCreateRules,
  portfolioUpdateRules,
  mongoIdParamRule,
} = require('../validators/requestValidators');

const router = express.Router();

router.get('/prepare/:categoryId', portfolioController.preparePortfolioDraft);
router.get('/public/:shareId', portfolioController.getPublicPortfolio);
router.get('/:id/pdf', mongoIdParamRule, validate, portfolioController.downloadPortfolioPdf);

router.get('/', portfolioController.getAllPortfolios);
router.post('/', portfolioCreateRules, validate, portfolioController.createPortfolio);
router.get('/:id', mongoIdParamRule, validate, portfolioController.getPortfolioById);
router.put('/:id', mongoIdParamRule, portfolioUpdateRules, validate, portfolioController.updatePortfolio);
router.delete('/:id', mongoIdParamRule, validate, portfolioController.deletePortfolio);

module.exports = router;
