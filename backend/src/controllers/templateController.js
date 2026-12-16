const catchAsync = require('../utils/catchAsync');
const { sendSuccess } = require('../utils/response');
const templateService = require('../services/templateService');

exports.getDefaultTemplate = catchAsync(async (_req, res) => {
  const template = await templateService.getDefaultTemplate();
  return sendSuccess(res, template, 'Default template fetched successfully');
});

exports.updateDefaultTemplate = catchAsync(async (req, res) => {
  const template = await templateService.updateDefaultTemplate(req.body);
  return sendSuccess(res, template, 'Default template saved successfully');
});

exports.resetDefaultTemplate = catchAsync(async (_req, res) => {
  const template = await templateService.resetDefaultTemplate();
  return sendSuccess(res, template, 'Default template reset to company defaults');
});
