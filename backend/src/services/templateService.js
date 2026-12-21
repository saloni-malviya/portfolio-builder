const { TemplateConfig } = require('../models/TemplateConfig');

const getDefaultTemplate = async () => {
  let config = await TemplateConfig.findOne({ key: 'default' });
  if (!config) {
    config = await TemplateConfig.create({ key: 'default' });
  }
  return config;
};

const updateDefaultTemplate = async (payload = {}) => {
  const { _id, key, createdAt, updatedAt, ...cleanPayload } = payload;
  const config = await TemplateConfig.findOneAndUpdate(
    { key: 'default' },
    { $set: cleanPayload },
    { new: true, upsert: true, runValidators: true }
  );
  return config;
};

const resetDefaultTemplate = async () => {
  // Build fresh defaults from schema without hard-deleting the document
  const freshDoc = new TemplateConfig({ key: 'default' }).toObject();
  delete freshDoc._id;
  delete freshDoc.createdAt;
  delete freshDoc.updatedAt;

  return TemplateConfig.findOneAndUpdate(
    { key: 'default' },
    { $set: freshDoc },
    { new: true, upsert: true, runValidators: true }
  );
};

module.exports = {
  getDefaultTemplate,
  updateDefaultTemplate,
  resetDefaultTemplate,
};
