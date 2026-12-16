const Category = require('../models/Category');
const Project = require('../models/Project');
const Portfolio = require('../models/Portfolio');
const { TemplateConfig } = require('../models/TemplateConfig');
const { ensureSeedAssets } = require('./seedAssets');
const connectDB = require('../config/db');

const SAMPLE_CATEGORIES = [
  {
    name: 'MERN Stack',
    description: 'MongoDB, Express.js, React.js, and Node.js full-stack web applications and SaaS platforms.',
    accentColor: '#4F46E5',
  },
  {
    name: 'WordPress',
    description: 'Custom themes, WooCommerce stores, Elementor builds, and high-speed enterprise CMS websites.',
    accentColor: '#0284C7',
  },
  {
    name: 'Mobile App Development',
    description: 'Cross-platform iOS & Android applications built with React Native and Flutter.',
    accentColor: '#059669',
  },
];

const buildSampleProjects = (categoryMap) => {
  const mernId = categoryMap.get('MERN Stack');
  const wpId = categoryMap.get('WordPress');
  const mobileId = categoryMap.get('Mobile App Development');

  const mernProjects = [
    {
      title: 'FinFlow Enterprise Billing & Subscription SaaS',
      description: 'Multi-tenant invoicing, GST compliance, automated Stripe/Razorpay webhooks, and real-time revenue analytics dashboard.',
      techStack: ['MongoDB', 'Express', 'React', 'Node.js', 'Redis'],
      images: [
        { url: '/uploads/seed/mern-thumb.svg', publicId: null },
        { url: '/uploads/seed/mern-alt.svg', publicId: null },
      ],
      youtubeLink: 'https://www.youtube.com/watch?v=dQw4w9WgXcQ',
      liveLink: 'https://finflow-demo.example.com',
      githubLink: 'https://github.com/example/finflow-saas',
      isFeatured: true,
    },
    {
      title: 'MediSync Telehealth & Appointment Portal',
      description: 'Doctor scheduling engine, WebRTC video consultations, digital prescriptions, and HIPAA-aware patient record portal.',
      techStack: ['React', 'Node.js', 'Express', 'MongoDB', 'Socket.io'],
      images: [
        { url: '/uploads/seed/mern-alt.svg', publicId: null },
        { url: '/uploads/seed/mern-thumb.svg', publicId: null },
      ],
      youtubeLink: 'https://www.youtube.com/watch?v=ysz5S6PUM-U',
      liveLink: 'https://medisync-demo.example.com',
      githubLink: 'https://github.com/example/medisync-portal',
      isFeatured: true,
    },
    {
      title: 'LogiTrack Fleet & Warehouse Management System',
      description: 'Live shipment tracking, barcode inventory scanning, driver dispatch alerts, and automated dispatch PDF manifests.',
      techStack: ['MongoDB', 'Express', 'React', 'Tailwind', 'Node.js'],
      images: [{ url: '/uploads/seed/mern-thumb.svg', publicId: null }],
      youtubeLink: 'https://www.youtube.com/watch?v=jNQXAC9IVRw',
      liveLink: 'https://logitrack-demo.example.com',
      githubLink: 'https://github.com/example/logitrack-wms',
      isFeatured: true,
    },
    {
      title: 'LearnSphere LMS & Live Cohort Platform',
      description: 'Course builder, HLS video streaming, quiz grading engine, student progress analytics, and automated certificate PDFs.',
      techStack: ['React', 'Node.js', 'MongoDB', 'AWS S3', 'Express'],
      images: [{ url: '/uploads/seed/mern-alt.svg', publicId: null }],
      youtubeLink: 'https://www.youtube.com/watch?v=ScMzIvxBSi4',
      liveLink: 'https://learnsphere-demo.example.com',
      githubLink: 'https://github.com/example/learnsphere-lms',
      isFeatured: true,
    },
    {
      title: 'PropPulse Real Estate CRM & Listing Hub',
      description: 'Interactive map property search, agent lead pipeline, automated WhatsApp follow-ups, and broker commission tracker.',
      techStack: ['MERN', 'Mapbox', 'Redux Toolkit', 'Node.js'],
      images: [{ url: '/uploads/seed/mern-thumb.svg', publicId: null }],
      youtubeLink: 'https://www.youtube.com/watch?v=aqz-KE-bpKQ',
      liveLink: 'https://proppulse-demo.example.com',
      githubLink: 'https://github.com/example/proppulse-crm',
      isFeatured: true,
    },
    ...Array.from({ length: 10 }, (_, idx) => ({
      title: `MERN Enterprise Module #${idx + 6} — Custom Workflow Portal`,
      description: `Production MERN web application featuring role-based dashboards, automated reporting, REST APIs, and responsive UI (Build ${idx + 6}).`,
      techStack: ['MongoDB', 'Express', 'React', 'Node.js'],
      images: [
        {
          url: idx % 2 === 0 ? '/uploads/seed/mern-alt.svg' : '/uploads/seed/mern-thumb.svg',
          publicId: null,
        },
      ],
      youtubeLink: 'https://www.youtube.com/watch?v=dQw4w9WgXcQ',
      liveLink: `https://mern-module-${idx + 6}.example.com`,
      githubLink: `https://github.com/example/mern-module-${idx + 6}`,
      isFeatured: false,
    })),
  ].map((p) => ({ ...p, category: mernId }));

  const wpProjects = [
    {
      title: 'LuxeAura D2C WooCommerce Storefront',
      description: 'Custom WooCommerce theme with ultra-fast checkout, dynamic variant swatches, loyalty points, and 96 PageSpeed score.',
      techStack: ['WordPress', 'WooCommerce', 'ACF Pro', 'PHP 8'],
      images: [{ url: '/uploads/seed/wp-thumb.svg', publicId: null }],
      youtubeLink: 'https://www.youtube.com/watch?v=ysz5S6PUM-U',
      liveLink: 'https://luxeaura-demo.example.com',
      githubLink: 'https://github.com/example/luxeaura-theme',
      isFeatured: true,
    },
    {
      title: 'ApexLaw Corporate & Consultation Portal',
      description: 'Multilingual legal advisory website with appointment booking, downloadable case briefs, and SEO schema architecture.',
      techStack: ['WordPress', 'Elementor Pro', 'WPML', 'Custom Post Types'],
      images: [{ url: '/uploads/seed/wp-thumb.svg', publicId: null }],
      youtubeLink: 'https://www.youtube.com/watch?v=ScMzIvxBSi4',
      liveLink: 'https://apexlaw-demo.example.com',
      githubLink: '',
      isFeatured: true,
    },
    {
      title: 'VerveFit Gym & Membership Hub',
      description: 'Paid membership tiers, trainer schedules, class booking calendar, and automated Stripe recurring billing.',
      techStack: ['WordPress', 'MemberPress', 'WooCommerce', 'REST API'],
      images: [{ url: '/uploads/seed/wp-thumb.svg', publicId: null }],
      youtubeLink: 'https://www.youtube.com/watch?v=jNQXAC9IVRw',
      liveLink: 'https://vervefit-demo.example.com',
      githubLink: '',
      isFeatured: true,
    },
    {
      title: 'GreenHarvest Organic Marketplace',
      description: 'Multi-vendor farm-to-table store with pincode delivery checker, subscription vegetable boxes, and vendor payouts.',
      techStack: ['WordPress', 'Dokan', 'WooCommerce', 'Custom Plugins'],
      images: [{ url: '/uploads/seed/wp-thumb.svg', publicId: null }],
      youtubeLink: 'https://www.youtube.com/watch?v=aqz-KE-bpKQ',
      liveLink: 'https://greenharvest-demo.example.com',
      githubLink: '',
      isFeatured: true,
    },
    {
      title: 'Wanderlust Boutique Travel Agency Site',
      description: 'Custom itinerary builder, seasonal package filtering, inquiry CRM sync, and high-resolution destination galleries.',
      techStack: ['WordPress', 'ACF', 'Gutenberg Blocks', 'SEO'],
      images: [{ url: '/uploads/seed/wp-thumb.svg', publicId: null }],
      youtubeLink: 'https://www.youtube.com/watch?v=dQw4w9WgXcQ',
      liveLink: 'https://wanderlust-demo.example.com',
      githubLink: '',
      isFeatured: true,
    },
    {
      title: 'EduSpark University Admissions Portal',
      description: 'Dynamic course directory, online inquiry forms, campus virtual tour embed, and alumni stories portal.',
      techStack: ['WordPress', 'Custom Theme', 'Gravity Forms'],
      images: [{ url: '/uploads/seed/wp-thumb.svg', publicId: null }],
      youtubeLink: 'https://www.youtube.com/watch?v=ysz5S6PUM-U',
      liveLink: 'https://eduspark-demo.example.com',
      githubLink: '',
      isFeatured: false,
    },
    {
      title: 'CraftHome Interior Design Showcase',
      description: 'Portfolio gallery with room-type filters, cost estimator widget, and lead capture automation.',
      techStack: ['WordPress', 'Elementor', 'WP Rocket'],
      images: [{ url: '/uploads/seed/wp-thumb.svg', publicId: null }],
      youtubeLink: 'https://www.youtube.com/watch?v=ScMzIvxBSi4',
      liveLink: 'https://crafthome-demo.example.com',
      githubLink: '',
      isFeatured: false,
    },
  ].map((p) => ({ ...p, category: wpId }));

  const mobileProjects = [
    {
      title: 'QuickBite Hyperlocal Food Delivery App',
      description: 'Customer, rider, and restaurant mobile apps with live GPS tracking, UPI payments, and push notifications.',
      techStack: ['React Native', 'Firebase', 'Node.js', 'Google Maps'],
      images: [{ url: '/uploads/seed/mobile-thumb.svg', publicId: null }],
      youtubeLink: 'https://www.youtube.com/watch?v=aqz-KE-bpKQ',
      liveLink: 'https://quickbite-demo.example.com',
      githubLink: 'https://github.com/example/quickbite-app',
      isFeatured: true,
    },
    {
      title: 'PulsePay Expense & Budget Companion',
      description: 'Biometric login, automated receipt OCR scanning, smart category budgets, and encrypted cloud sync.',
      techStack: ['Flutter', 'Dart', 'REST API', 'SQLite'],
      images: [{ url: '/uploads/seed/mobile-thumb.svg', publicId: null }],
      youtubeLink: 'https://www.youtube.com/watch?v=dQw4w9WgXcQ',
      liveLink: 'https://pulsepay-demo.example.com',
      githubLink: 'https://github.com/example/pulsepay-flutter',
      isFeatured: true,
    },
    {
      title: 'RideSafe EV Scooter Companion App',
      description: 'BLE smart lock integration, battery telemetry dashboard, nearby charging station locator, and trip logs.',
      techStack: ['React Native', 'BLE', 'TypeScript', 'Node.js'],
      images: [{ url: '/uploads/seed/mobile-thumb.svg', publicId: null }],
      youtubeLink: 'https://www.youtube.com/watch?v=jNQXAC9IVRw',
      liveLink: 'https://ridesafe-demo.example.com',
      githubLink: 'https://github.com/example/ridesafe-ev',
      isFeatured: true,
    },
    {
      title: 'ZenMind Guided Meditation & Sleep App',
      description: 'Offline audio caching, daily streak reminders, personalized mood check-ins, and in-app subscriptions.',
      techStack: ['Flutter', 'RevenueCat', 'Firebase'],
      images: [{ url: '/uploads/seed/mobile-thumb.svg', publicId: null }],
      youtubeLink: 'https://www.youtube.com/watch?v=ysz5S6PUM-U',
      liveLink: 'https://zenmind-demo.example.com',
      githubLink: 'https://github.com/example/zenmind-app',
      isFeatured: true,
    },
  ].map((p) => ({ ...p, category: mobileId }));

  return [...mernProjects, ...wpProjects, ...mobileProjects];
};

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

  const templateCount = await TemplateConfig.countDocuments({ key: 'default' });
  if (templateCount === 0) {
    await TemplateConfig.create({ key: 'default' });
  }

  const existingProjects = await Project.find().limit(1).lean();
  const needsReseed =
    (await Category.countDocuments()) === 0 ||
    (existingProjects.length > 0 && (!existingProjects[0].images || existingProjects[0].images.length === 0));

  if (!needsReseed) {
    // Use native collection to strip legacy clientName after removing it from Mongoose schema
    await Project.collection.updateMany(
      { clientName: { $exists: true } },
      { $unset: { clientName: '' } }
    );
    return;
  }

  console.log('[Seed] Initializing starter categories and multi-image projects...');
  await Category.deleteMany({});
  await Project.deleteMany({});

  const createdCategories = await Category.create(SAMPLE_CATEGORIES);
  const categoryMap = new Map(createdCategories.map((cat) => [cat.name, cat._id]));
  const sampleProjects = buildSampleProjects(categoryMap);
  await Project.insertMany(sampleProjects);
  console.log(`[Seed] Seeded ${createdCategories.length} categories and ${sampleProjects.length} projects.`);
};

if (require.main === module) {
  (async () => {
    try {
      await connectDB();
      await Category.deleteMany({});
      await Project.deleteMany({});
      await TemplateConfig.deleteMany({});
      await autoSeedIfEmpty();
      console.log('[Seed] Manual seed complete.');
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
