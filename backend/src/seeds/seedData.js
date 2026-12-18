const Category = require('../models/Category');
const Project = require('../models/Project');
const Portfolio = require('../models/Portfolio');
const { TemplateConfig } = require('../models/TemplateConfig');
const { ensureSeedAssets } = require('./seedAssets');
const connectDB = require('../config/db');

// Runs startup index sync, soft-delete/shareId backfill, and Walking Dreamz template initialization
const autoSeedIfEmpty = async () => {
  await ensureSeedAssets();

  await Category.collection.dropIndex('slug_1').catch(() => {});
  const indexes = await Category.collection.indexes().catch(() => []);
  const nonPartialNameIndex = indexes.find(
    (idx) => idx.name === 'name_1' && !idx.partialFilterExpression
  );
  if (nonPartialNameIndex) {
    await Category.collection.dropIndex('name_1').catch(() => {});
  }
  await Category.syncIndexes();

  await Category.updateMany({ isDeleted: { $exists: false } }, { $set: { isDeleted: false, deletedAt: null } });
  await Project.updateMany({ isDeleted: { $exists: false } }, { $set: { isDeleted: false, deletedAt: null } });
  await Portfolio.updateMany({ isDeleted: { $exists: false } }, { $set: { isDeleted: false, deletedAt: null } });

  // Backfill shareId on any older saved portfolios and strip legacy clientName
  const crypto = require('crypto');
  const portfoliosWithoutShare = await Portfolio.find({
    $or: [{ shareId: { $exists: false } }, { shareId: '' }, { shareId: null }],
  });
  for (const item of portfoliosWithoutShare) {
    const prefix = String(item.categoryNameSnapshot || 'portfolio')
      .toLowerCase()
      .replace(/[^a-z0-9]+/g, '-')
      .replace(/^-+|-+$/g, '')
      .slice(0, 24) || 'portfolio';
    item.shareId = `${prefix}-${crypto.randomBytes(4).toString('hex')}`;
    item.isPublished = true;
    await item.save();
  }
  await Portfolio.collection.updateMany({ clientName: { $exists: true } }, { $unset: { clientName: '' } });
  await Project.collection.updateMany({ clientName: { $exists: true } }, { $unset: { clientName: '' } });

  const existingTemplate = await TemplateConfig.findOne({ key: 'default' });
  const needsTemplateUpgrade =
    !existingTemplate ||
    existingTemplate.companyName === 'Nexora Digital Labs' ||
    existingTemplate.fontScale === undefined ||
    !String(existingTemplate.aboutDescription || '').includes('==14 years of proven excellence==') ||
    !Array.isArray(existingTemplate.testimonials) ||
    existingTemplate.testimonials.length === 0;

  if (needsTemplateUpgrade) {
    const freshDoc = new TemplateConfig({ key: 'default' }).toObject();
    delete freshDoc._id;
    delete freshDoc.createdAt;
    delete freshDoc.updatedAt;
    await TemplateConfig.findOneAndUpdate(
      { key: 'default' },
      { $set: freshDoc },
      { new: true, upsert: true, runValidators: true }
    );
  }
};

if (require.main === module) {
  (async () => {
    try {
      await connectDB();
      await autoSeedIfEmpty();
      console.log('[Seed] Setup initialization complete (template & indexes verified).');
      process.exit(0);
    } catch (err) {
      console.error('[Seed] Failed:', err);
      process.exit(1);
    }
  })();
}

module.exports = {
  autoSeedIfEmpty,
};
