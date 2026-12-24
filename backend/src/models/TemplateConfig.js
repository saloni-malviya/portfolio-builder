const mongoose = require('mongoose');

const statSchema = new mongoose.Schema(
  {
    label: { type: String, trim: true, required: true },
    value: { type: String, trim: true, required: true },
    icon: { type: String, trim: true, default: '' },
  },
  { _id: false }
);

const servicePillarSchema = new mongoose.Schema(
  {
    title: { type: String, trim: true, required: true },
    description: { type: String, trim: true, default: '' },
    bullets: { type: [String], default: [] },
    techNote: { type: String, trim: true, default: '' },
  },
  { _id: false }
);

const techGroupSchema = new mongoose.Schema(
  {
    category: { type: String, trim: true, required: true },
    items: { type: [String], default: [] },
  },
  { _id: false }
);

const testimonialSchema = new mongoose.Schema(
  {
    quote: { type: String, trim: true, required: true },
    author: { type: String, trim: true, required: true },
    meta: { type: String, trim: true, default: '' },
    rating: { type: String, trim: true, default: '5' },
  },
  { _id: false }
);

const pillarListSchema = new mongoose.Schema(
  {
    title: { type: String, trim: true, required: true },
    bullets: { type: [String], default: [] },
  },
  { _id: false }
);

const industrySchema = new mongoose.Schema(
  {
    title: { type: String, trim: true, required: true },
    description: { type: String, trim: true, default: '' },
  },
  { _id: false }
);

const stepSchema = new mongoose.Schema(
  {
    title: { type: String, trim: true, required: true },
    description: { type: String, trim: true, default: '' },
  },
  { _id: false }
);

const templateFields = {
  // Typography & Global Theme
  fontScale: { type: Number, default: 100, min: 80, max: 120 },
  accentColor: { type: String, trim: true, default: '#0066CC' },
  portfolioFooterLabel: { type: String, trim: true, default: 'Web Development Portfolio' },

  // Brand & Contact
  companyName: { type: String, trim: true, default: 'Walking Dreamz Technologies' },
  companyTagline: {
    type: String,
    trim: true,
    default: 'Delivering Excellence in Web Development Since 2012',
  },
  companyEmail: { type: String, trim: true, default: 'kishore@walkingdreamz.com' },
  companyPhone: { type: String, trim: true, default: '+91-7000961866' },
  companyWebsite: { type: String, trim: true, default: 'www.walkingdreamz.com' },
  companyLocation: { type: String, trim: true, default: '2 Prabhu Nagar, Indore, Madhya Pradesh, India' },
  backCoverLocation: { type: String, trim: true, default: 'Indore, Madhya Pradesh, India' },
  freelancerUrl: { type: String, trim: true, default: 'https://www.freelancer.com/u/Walkingdreams' },

  // Page 1: Cover
  coverBadge: { type: String, trim: true, default: '' },
  coverTitle: { type: String, trim: true, default: 'WALKING DREAMZ TECHNOLOGIES' },
  coverSubtitle: {
    type: String,
    trim: true,
    default: 'Delivering Excellence in Web Development Since 2012',
  },
  coverImageUrl: { type: String, trim: true, default: '/uploads/seed/cover-hero.svg' },
  stats: {
    type: [statSchema],
    default: [
      { value: '300+', label: 'Projects Completed' },
      { value: '99.99%', label: 'Client Satisfaction' },
      { value: '14+', label: 'Years of Excellence' },
      { value: 'Top 3%', label: 'Global Recognition' },
    ],
  },

  // Page 2: Executive Summary
  aboutTitle: { type: String, trim: true, default: 'Executive Summary' },
  aboutDescription: {
    type: String,
    trim: true,
    default:
      '**Walking Dreamz Technologies** is a leading IT service provider based in Indore, India, with over ==14 years of proven excellence== in web development, software engineering, and digital transformation.',
  },
  aboutSecondaryDescription: {
    type: String,
    trim: true,
    default:
      'Founded in 2012 by **Mr. Kishore Gurjar**, we have grown from a startup to a trusted technology partner for businesses across the globe, with a team of **25+ highly skilled developers** working in a professional 8-hour workday, 5-days-a-week environment.',
  },
  aboutImageUrl: { type: String, trim: true, default: '/uploads/seed/company-overview.svg' },
  missionTitle: { type: String, trim: true, default: 'Our Mission' },
  missionDescription: {
    type: String,
    trim: true,
    default:
      'At Walking Dreamz, we believe that **"THOUGHT TECHNOLOGY CHANGES LIVES."** Our mission is to revolutionize traditional businesses by introducing cutting-edge technology solutions that solve real business problems and drive digital transformation.',
  },
  summaryStats: {
    type: [statSchema],
    default: [
      { value: '300+', label: 'Projects Completed' },
      { value: '195', label: 'Verified Reviews' },
      { value: '25+', label: 'Expert Developers' },
    ],
  },
  achievementsTitle: { type: String, trim: true, default: 'Key Achievements' },
  achievements: {
    type: [String],
    default: [
      '**300+ Projects Completed** across multiple industries and technologies',
      '**99.99% Client Satisfaction** rating maintained over 5 years',
      '**Top 3% Developer Recognition** on Freelancer.com platform',
      '**Preferred Freelancer Badge** for consistent quality and reliability',
      '**195 Verified Reviews** from satisfied clients worldwide',
      '**Featured Projects** on Shark Tank India (Kyari.co, TitanCapital.vc)',
    ],
  },

  // Page 3: Technology Stack
  techStackTitle: { type: String, trim: true, default: 'Technology Stack' },
  techStackSubtitle: {
    type: String,
    trim: true,
    default:
      'Walking Dreamz Technologies specializes in modern, scalable, and secure web development using industry-leading technologies:',
  },
  techGroups: {
    type: [techGroupSchema],
    default: [
      {
        category: 'Frontend Technologies',
        items: ['HTML5 & CSS3', 'JavaScript (ES6+)', 'React.js', 'Vue.js', 'Angular', 'Responsive Design', 'Bootstrap', 'Tailwind CSS'],
      },
      {
        category: 'Backend Technologies',
        items: ['PHP & Laravel', 'Node.js', 'Express.js', 'Golang', 'Python', 'Django & Flask', 'Java', 'CodeIgniter'],
      },
      {
        category: 'CMS & E-commerce Platforms',
        items: ['WordPress', 'Shopify', 'WooCommerce', 'PrestaShop', 'Joomla', 'Magento', 'Custom CMS', 'Headless CMS'],
      },
      {
        category: 'Database & Cloud Technologies',
        items: ['MySQL', 'PostgreSQL', 'MongoDB', 'Redis', 'AWS', 'Google Cloud', 'Azure', 'Docker'],
      },
    ],
  },
  specializedSkillsTitle: { type: String, trim: true, default: 'Specialized Skills' },
  specializedSkills: {
    type: [String],
    default: [
      '**RESTful API Development** - Scalable, secure API architecture',
      '**Microservices Architecture** - Modular, independently deployable services',
      '**Progressive Web Apps (PWA)** - App-like web experiences',
      '**AI/ML Integration** - Intelligent features and automation',
      '**IoT Integration** - Biometric systems, weighing machines, sensors',
      '**Payment Gateway Integration** - Stripe, PayPal, Razorpay, and more',
      '**DevOps & CI/CD** - Automated testing and deployment pipelines',
    ],
  },

  // Page 4: Service Offerings
  servicesTitle: { type: String, trim: true, default: 'Service Offerings' },
  services: {
    type: [servicePillarSchema],
    default: [
      {
        title: 'Custom Web Development',
        description: '',
        bullets: [
          'Custom web application architecture',
          'Scalable, secure solutions',
          'Responsive design for all devices',
          'SEO-optimized code structure',
          'API integration',
        ],
        techNote: 'Tech: React, Vue, Angular, Node.js, PHP, Laravel, Python, Golang',
      },
      {
        title: 'WordPress Development',
        description: '',
        bullets: [
          'Custom theme development',
          'Plugin development',
          'WooCommerce solutions',
          'Performance optimization',
          'Security hardening',
        ],
        techNote: 'Tech: WordPress, PHP, WooCommerce, REST API',
      },
      {
        title: 'E-commerce Solutions',
        description: '',
        bullets: [
          'Custom e-commerce platforms',
          'Shopify store development',
          'Payment gateway integration',
          'Multi-vendor marketplaces',
          'Inventory management',
        ],
        techNote: 'Tech: Shopify, WooCommerce, PrestaShop, Custom PHP/Node.js',
      },
      {
        title: 'API Development & Integration',
        description: '',
        bullets: [
          'RESTful API architecture',
          'GraphQL implementation',
          'Third-party integration',
          'Authentication & security',
          'API documentation',
        ],
        techNote: 'Tech: Node.js, Express.js, Golang, PHP Laravel, Python',
      },
      {
        title: 'Cloud Hosting & Deployment',
        description: '',
        bullets: [
          'AWS, GCP, Azure setup',
          'Load balancing',
          'Auto-scaling configuration',
          'CI/CD pipelines',
          'Monitoring & alerts',
        ],
        techNote: 'Tech: AWS, Google Cloud, Azure, Docker, Kubernetes',
      },
      {
        title: 'Maintenance & Support',
        description: '',
        bullets: [
          'Security updates & patches',
          'Performance monitoring',
          'Bug fixes & troubleshooting',
          'Content updates',
          '24/7 uptime monitoring',
        ],
        techNote: 'All platforms and technologies supported',
      },
    ],
  },

  // Pages 5–8: Featured Projects Section
  page3Heading: { type: String, trim: true, default: 'Featured Projects' },
  page3Subheading: {
    type: String,
    trim: true,
    default: '',
  },
  countLabel: { type: String, trim: true, default: 'Projects Completed' },

  // Pages 9–10: Client Testimonials
  testimonialsTitle: { type: String, trim: true, default: 'Client Testimonials' },
  testimonialsSubtitle: {
    type: String,
    trim: true,
    default: "Our clients' success is the best testament to our capabilities. Here are verified testimonials from satisfied clients across the globe:",
  },
  testimonials: {
    type: [testimonialSchema],
    default: [
      {
        rating: '5',
        quote: 'Perfect, good job, my project was delivery on time with the right level of quality!',
        author: 'Emmanuel D. - Boissy-Saint-Léger, France',
        meta: 'Payment SDK for e-shop | €2,150 EUR | PHP, JavaScript, Shopify',
      },
      {
        rating: '5',
        quote: 'Easy to work with, clear communications',
        author: 'Tomas D. - Gällstad, Sweden',
        meta: 'WordPress portal plugin | $1,800 USD | PHP, WordPress, Website Design',
      },
      {
        rating: '5',
        quote: 'Thnx for the great Job',
        author: 'Yannick A. - Almuñecar, Spain',
        meta: 'Java to PHP Conversion | €1,850 EUR | PHP, Java, MySQL',
      },
      {
        rating: '5',
        quote:
          "Thanks to the professional skills and operational work, a team of 'Walking Dreamz Technologies' worked for our needs and translate them into a very high quality, modern and most importantly accessible and understandable product www.drivemeto.org. We would also like to commend the work of the coordinator Mr. Kishore, who throughout the work on the project has provided us with a complete assistance in solving the problems we have, and Mr. Bhupendra for quality work on programming of our website.",
        author: 'Alexander K. - Bangkok, Thailand',
        meta: 'Transportation Website | $2,088 USD | PHP, Website Design, MySQL',
      },
      {
        rating: '5',
        quote: 'Kishore G. is very reliable professional. I am very satisfied with his work.',
        author: 'Adrian D. - Hamilton, Canada',
        meta: 'WordPress / WooCommerce Auto Parts | $3,369 CAD | PHP, WordPress, WooCommerce',
      },
      {
        rating: '5',
        quote: 'Great team to work with. Communication and desire to fulfill the task until full customer satisfaction.',
        author: 'Rafayel K. - Plovdiv, Bulgaria',
        meta: 'PrestaShop Delivery Modules | €700 EUR | PHP, eCommerce, PrestaShop',
      },
    ],
  },

  // Page 11: Why Choose Walking Dreamz Technologies
  whyChooseTitle: { type: String, trim: true, default: 'Why Choose Walking Dreamz Technologies' },
  whyChooseStats: {
    type: [statSchema],
    default: [
      { value: '14+', label: 'Years of Excellence' },
      { value: '99.99%', label: 'Client Satisfaction' },
      { value: 'Top 3%', label: 'Elite Recognition' },
    ],
  },
  whyChoosePillars: {
    type: [pillarListSchema],
    default: [
      {
        title: 'Proven Track Record',
        bullets: [
          '300+ projects completed successfully',
          'Founded in 2012, stable and reliable',
          'Experience across diverse industries',
          'Deep understanding of technologies',
        ],
      },
      {
        title: 'Elite Developer Recognition',
        bullets: [
          'Preferred Freelancer badge',
          'Top 3% of developers globally',
          'Verified achievement on Freelancer.com',
          'Access to top-tier talent',
        ],
      },
      {
        title: 'Exceptional Quality',
        bullets: [
          '195 verified five-star reviews',
          '99.99% positive rating over 5 years',
          'Consistent delivery of high-quality work',
          'Real client testimonials',
        ],
      },
      {
        title: 'Transparent Communication',
        bullets: [
          'English proficiency for clarity',
          'Regular updates throughout project',
          'Multiple communication channels',
          'Response within 24 hours',
        ],
      },
      {
        title: 'Competitive Pricing',
        bullets: [
          '40-60% lower than US/European agencies',
          'No compromise on quality',
          'Transparent pricing, no hidden costs',
          'Flexible payment terms',
        ],
      },
      {
        title: 'Cutting-Edge Technology',
        bullets: [
          'Modern tech stack (MERN, Golang)',
          'Cloud computing expertise (AWS, GCP)',
          'AI/ML integration capabilities',
          'Future-proof solutions',
        ],
      },
    ],
  },

  // Page 12: Professional Work Environment
  workEnvironmentTitle: { type: String, trim: true, default: 'Professional Work Environment' },
  workEnvironmentSubtitle: {
    type: String,
    trim: true,
    default: 'Our team works in a professional **8-hour workday, 5-days-a-week** environment, ensuring:',
  },
  workEnvironmentPoints: {
    type: [String],
    default: [
      'Consistent work quality without burnout',
      'Predictable timelines and deliverables',
      'Sustainable long-term partnerships',
      'Team stability and low turnover',
    ],
  },

  // Page 13: Industries We Serve
  industriesTitle: { type: String, trim: true, default: 'Industries We Serve' },
  industries: {
    type: [industrySchema],
    default: [
      { title: 'E-commerce & Retail', description: 'Large-scale online stores, dropshipping, multi-vendor marketplaces, payment integration' },
      { title: 'Healthcare & Medical', description: 'Patient management, telemedicine, healthcare data, HIPAA compliance' },
      { title: 'Finance & Banking', description: 'Payment systems, AEPS Switch, banking transactions, secure authentication' },
      { title: 'Education & E-learning', description: 'LMS platforms, online courses, student information systems, virtual classrooms' },
      { title: 'Real Estate', description: 'Property listings, management systems, virtual tours, CRM integration' },
      { title: 'Hospitality & Tourism', description: 'Hotel booking, restaurant ordering, tour packages, reservation systems' },
      { title: 'Logistics & Supply Chain', description: 'Transportation management, delivery tracking, warehouse systems, fleet management' },
      { title: 'Entertainment & Media', description: 'Content management, streaming platforms, gaming, social networking' },
      { title: 'IoT & Machine Integration', description: 'Biometric systems, weighing machines, sensor data, industrial IoT' },
      { title: 'Fintech & Investment', description: 'Investment portfolios, trading systems, cryptocurrency, financial analytics' },
      { title: 'Corporate Services', description: 'Corporate websites, business portals, CRM systems, ERP integration' },
      { title: 'Fashion & Beauty', description: 'E-commerce platforms, brand websites, product catalogs, dropshipping' },
    ],
  },

  // Page 14: Featured Client Projects by Industry
  featuredClientsTitle: { type: String, trim: true, default: 'Featured Client Projects by Industry' },
  featuredClientsByIndustry: {
    type: [String],
    default: [
      '**E-commerce:** Aayeu.com (F TV Dubai), Kyari.co (Shark Tank India), Novavii.com (Elle Awards)',
      '**Venture Capital:** TitanCapital.vc (Shark Tank Judge, Snapdeal Founder)',
      '**Transportation:** drivemeto.org (Modern, accessible platform)',
      '**Finance:** Aria Crypto Fund (AI-powered trading), Banking AEPS Switch',
      '**Gaming:** MGC World (15k+ concurrent players, Malaysia)',
    ],
  },

  // Page 15: Let's Build Your Next Digital Solution
  closingTitle: { type: String, trim: true, default: "Let's Build Your Next Digital Solution" },
  closingSubtitle: {
    type: String,
    trim: true,
    default:
      "At Walking Dreamz Technologies, we're ready to transform your vision into reality. Whether you need a simple website, complex e-commerce platform, or custom web application, our team has the expertise and experience to deliver exceptional results.",
  },
  ctaBoxTitle: { type: String, trim: true, default: 'Ready to Get Started?' },
  ctaBoxSubtitle: {
    type: String,
    trim: true,
    default: 'We offer a free initial consultation to understand your requirements, provide technical guidance, and offer a transparent project estimate.',
  },

  // Page 16: What to Expect & Why Reach Out & Your Success is Our Mission
  whatToExpectTitle: { type: String, trim: true, default: 'What to Expect' },
  whatToExpectSteps: {
    type: [stepSchema],
    default: [
      { title: '1. Consultation Call', description: 'Discuss your project goals and requirements with our team' },
      { title: '2. Technical Assessment', description: 'Evaluate feasibility and recommend best solutions' },
      { title: '3. Proposal & Timeline', description: 'Detailed project scope, timeline, and transparent pricing' },
      { title: '4. Project Kickoff', description: 'Begin development with clear milestones and regular updates' },
    ],
  },
  whyReachOutTitle: { type: String, trim: true, default: 'Why Reach Out?' },
  whyReachOutPoints: {
    type: [String],
    default: [
      '**Free Consultation** - No-cost initial discussion about your project',
      '**Quick Response** - Typically respond within 24 hours (often same day)',
      '**Transparent Pricing** - Clear, honest project estimates with no hidden costs',
      '**Flexible Engagement** - Project-based, hourly, or retainer arrangements',
      '**Proven Track Record** - 14 years, 300+ projects, 99.99% satisfaction',
    ],
  },
  missionBannerTitle: { type: String, trim: true, default: 'Your Success is Our Mission' },
  missionBannerText: {
    type: String,
    trim: true,
    default:
      "At Walking Dreamz Technologies, we don't just build websites and applications - we build partnerships. Your success is our success, and we're committed to delivering solutions that drive your business forward.",
  },
  missionBannerCta: { type: String, trim: true, default: "Let's start the conversation today." },

  // Page 17: Back Cover
  backCoverTagline: { type: String, trim: true, default: 'Your Trusted Technology Partner Since 2012' },
  backCoverClosing: { type: String, trim: true, default: "Let's Build Something Amazing Together" },
  backCoverStats: {
    type: [statSchema],
    default: [
      { value: 'Top 3%', label: 'Global Developer Recognition', icon: 'crown' },
      { value: '195', label: 'Verified Five-Star Reviews', icon: 'star' },
      { value: 'Preferred', label: 'Freelancer Badge', icon: 'trophy' },
      { value: '25+', label: 'Expert Developers', icon: 'users' },
    ],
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
