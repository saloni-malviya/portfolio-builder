const catchAsync = require('../utils/catchAsync');
const { sendSuccess } = require('../utils/response');
const portfolioService = require('../services/portfolioService');
const pdfService = require('../services/pdfService');

exports.preparePortfolioDraft = catchAsync(async (req, res) => {
  const draft = await portfolioService.preparePortfolioDraft(
    req.params.categoryId,
    req.query.limit
  );
  return sendSuccess(res, draft, 'Portfolio draft prepared successfully');
});

exports.createPortfolio = catchAsync(async (req, res) => {
  const portfolio = await portfolioService.createPortfolio(req.body);
  return sendSuccess(res, portfolio, 'Portfolio generated and saved successfully', 201);
});

exports.getAllPortfolios = catchAsync(async (_req, res) => {
  const portfolios = await portfolioService.getAllPortfolios();
  return sendSuccess(res, portfolios, 'Portfolios fetched successfully');
});

exports.getPortfolioById = catchAsync(async (req, res) => {
  const portfolio = await portfolioService.getPortfolioById(req.params.id);
  return sendSuccess(res, portfolio, 'Portfolio fetched successfully');
});

exports.getPublicPortfolio = catchAsync(async (req, res) => {
  const portfolio = await portfolioService.getPublicPortfolio(req.params.shareId);
  return sendSuccess(res, portfolio, 'Public portfolio fetched successfully');
});

exports.updatePortfolio = catchAsync(async (req, res) => {
  const portfolio = await portfolioService.updatePortfolio(req.params.id, req.body);
  return sendSuccess(res, portfolio, 'Portfolio updated successfully');
});

exports.deletePortfolio = catchAsync(async (req, res) => {
  const result = await portfolioService.deletePortfolio(req.params.id);
  return sendSuccess(res, result, 'Portfolio deleted successfully');
});

exports.downloadPortfolioPdf = catchAsync(async (req, res) => {
  const { buffer, filename } = await pdfService.generatePortfolioPdf(req.params.id);
  res.setHeader('Content-Type', 'application/pdf');
  res.setHeader('Content-Disposition', `attachment; filename="${filename}"`);
  res.setHeader('Content-Length', buffer.length);
  return res.send(buffer);
});
