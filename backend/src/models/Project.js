const mongoose = require('mongoose');

const imageSchema = new mongoose.Schema(
  {
    url: { type: String, required: true, trim: true },
    publicId: { type: String, default: null },
  },
  { _id: false }
);

const projectSchema = new mongoose.Schema(
  {
    title: {
      type: String,
      required: [true, 'Project title is required'],
      trim: true,
      maxlength: [2000, 'Project title cannot exceed 2000 characters'],
    },
    category: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Category',
      required: [true, 'Category is required'],
      index: true,
    },
    highlights: {
      type: [String],
      default: [],
    },
    challenge: {
      type: String,
      trim: true,
      default: '',
      maxlength: [15000, 'Challenge cannot exceed 15000 characters'],
    },
    solution: {
      type: String,
      trim: true,
      default: '',
      maxlength: [15000, 'Solution cannot exceed 15000 characters'],
    },
    results: {
      type: [String],
      default: [],
    },
    clientQuote: {
      type: String,
      trim: true,
      default: '',
      maxlength: [5000, 'Client quote cannot exceed 5000 characters'],
    },
    // Preserved as legacy / combined summary fallback
    description: {
      type: String,
      trim: true,
      default: '',
      maxlength: [20000, 'Project description cannot exceed 20000 characters'],
    },
    techStack: {
      type: [String],
      default: [],
    },
    images: {
      type: [imageSchema],
      validate: {
        validator: (arr) => Array.isArray(arr) && arr.length > 0,
        message: 'At least one project image is required',
      },
    },
    youtubeLink: {
      type: String,
      trim: true,
      default: '',
    },
    liveLink: {
      type: String,
      trim: true,
      default: '',
    },
    githubLink: {
      type: String,
      trim: true,
      default: '',
    },
    isFeatured: {
      type: Boolean,
      default: false,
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

projectSchema.index({ category: 1, isDeleted: 1, isFeatured: -1, createdAt: -1 });

module.exports = mongoose.model('Project', projectSchema);
