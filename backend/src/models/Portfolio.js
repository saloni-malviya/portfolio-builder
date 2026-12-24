const mongoose = require('mongoose');
const { templateFields } = require('./TemplateConfig');

const projectSnapshotSchema = new mongoose.Schema(
  {
    projectId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Project',
      required: true,
    },
    title: { type: String, required: true, trim: true },
    highlights: { type: [String], default: [] },
    challenge: { type: String, default: '', trim: true },
    solution: { type: String, default: '', trim: true },
    results: { type: [String], default: [] },
    clientQuote: { type: String, default: '', trim: true },
    description: { type: String, default: '', trim: true },
    techStack: { type: [String], default: [] },
    images: { type: [String], default: [] },
    imageHeight: { type: Number, default: null, min: 80, max: 260 },
    imageFit: { type: String, enum: ['contain', 'cover'], default: 'contain' },
    youtubeLink: { type: String, default: '', trim: true },
    liveLink: { type: String, default: '', trim: true },
    githubLink: { type: String, default: '', trim: true },
    isFeatured: { type: Boolean, default: false },
  },
  { _id: false }
);

const portfolioSchema = new mongoose.Schema(
  {
    portfolioTitle: {
      type: String,
      required: [true, 'Portfolio title is required'],
      trim: true,
      maxlength: [140, 'Portfolio title cannot exceed 140 characters'],
    },
    shareId: {
      type: String,
      unique: true,
      index: true,
      trim: true,
    },
    isPublished: {
      type: Boolean,
      default: true,
    },
    category: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Category',
      required: [true, 'Category is required'],
      index: true,
    },
    categoryNameSnapshot: {
      type: String,
      required: true,
      trim: true,
    },
    totalProjectsInCategory: {
      type: Number,
      required: true,
      min: 0,
    },
    displayCountText: {
      type: String,
      required: true,
      trim: true,
    },
    featuredLimit: {
      type: Number,
      default: 5,
      min: 1,
      max: 20,
    },
    selectedProjects: {
      type: [projectSnapshotSchema],
      default: [],
    },
    templateData: {
      type: new mongoose.Schema(templateFields, { _id: false }),
      required: true,
    },
    isDeleted: {
      type: Boolean,
      default: false,
      index: true,
    },
    deletedAt: {
      type: Date,
      default: null,
    },
  },
  {
    timestamps: true,
    versionKey: false,
  }
);

module.exports = mongoose.model('Portfolio', portfolioSchema);
