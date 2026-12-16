const mongoose = require('mongoose');

const statSchema = new mongoose.Schema(
  {
    label: { type: String, trim: true, required: true },
    value: { type: String, trim: true, required: true },
  },
  { _id: false }
);

const servicePillarSchema = new mongoose.Schema(
  {
    title: { type: String, trim: true, required: true },
    description: { type: String, trim: true, required: true },
  },
  { _id: false }
);

const templateFields = {
  companyName: { type: String, trim: true, default: 'Nexora Digital Labs' },
  companyTagline: { type: String, trim: true, default: 'Full-Stack Web, CMS & Cloud Engineering Partner' },
  companyEmail: { type: String, trim: true, default: 'hello@nexoradigital.io' },
  companyPhone: { type: String, trim: true, default: '+91 98260 11223' },
  companyWebsite: { type: String, trim: true, default: 'https://nexoradigital.io' },
  companyLocation: { type: String, trim: true, default: 'Indore · Bengaluru · Remote' },
  accentColor: { type: String, trim: true, default: '#4F46E5' },
  coverBadge: { type: String, trim: true, default: 'COMPANY CAPABILITY DECK & PORTFOLIO' },
  coverTitle: { type: String, trim: true, default: 'Building High-Impact Digital Products That Scale' },
  coverSubtitle: {
    type: String,
    trim: true,
    default: 'A curated showcase of our engineering expertise, delivery track record, and production case studies tailored specifically for your project requirements.',
  },
  coverImageUrl: { type: String, trim: true, default: '/uploads/seed/cover-hero.svg' },
  aboutTitle: { type: String, trim: true, default: 'Who We Are & Our Engineering Approach' },
  aboutDescription: {
    type: String,
    trim: true,
    default: 'We partner with ambitious startups and enterprises to architect, design, and ship reliable web platforms, e-commerce systems, and custom applications. Every engagement follows clean modular architecture, transparent sprint milestones, and rigorous QA testing.',
  },
  aboutImageUrl: { type: String, trim: true, default: '/uploads/seed/company-overview.svg' },
  stats: {
    type: [statSchema],
    default: [
      { label: 'Years in Industry', value: '7+' },
      { label: 'Global Clients', value: '120+' },
      { label: 'On-Time Delivery', value: '98%' },
      { label: 'Dedicated Engineers', value: '35+' },
    ],
  },
  services: {
    type: [servicePillarSchema],
    default: [
      {
        title: 'Custom Web Applications',
        description: 'Scalable MERN & modern full-stack architectures built for speed, security, and maintainability.',
      },
      {
        title: 'CMS & Rapid Portals',
        description: 'Conversion-focused WordPress, WooCommerce, and headless CMS solutions easy for teams to manage.',
      },
      {
        title: 'UI/UX & Product Design',
        description: 'Clean, accessible user interfaces designed around business workflows and user retention.',
      },
      {
        title: 'API, Cloud & Ongoing Support',
        description: 'Third-party integrations, cloud deployment, performance tuning, and long-term SLA maintenance.',
      },
    ],
  },
  page3Heading: { type: String, trim: true, default: 'Featured Projects & Live Walkthroughs' },
  page3Subheading: {
    type: String,
    trim: true,
    default: 'Highlighted builds from our portfolio in this category—including visual previews and YouTube product demos.',
  },
  countLabel: { type: String, trim: true, default: 'Projects Successfully Delivered' },
  closingTitle: { type: String, trim: true, default: 'Ready to Launch Your Project With Us?' },
  closingSubtitle: {
    type: String,
    trim: true,
    default: 'Schedule a discovery call to review architecture, timeline estimates, and dedicated team options.',
  },
};

const templateConfigSchema = new mongoose.Schema(
  {
    key: {
      type: String,
      unique: true,
      default: 'default',
    },
    ...templateFields,
  },
  {
    timestamps: true,
    versionKey: false,
  }
);

module.exports = {
  TemplateConfig: mongoose.model('TemplateConfig', templateConfigSchema),
  templateFields,
};
