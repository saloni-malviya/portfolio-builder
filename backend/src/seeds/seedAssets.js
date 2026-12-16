const fs = require('fs/promises');
const path = require('path');

const SEED_DIR = path.resolve(__dirname, '../../uploads/seed');

const buildCoverSvg = (title, subtitle, accent = '#4F46E5', secondary = '#0EA5E9') => `
<svg xmlns="http://www.w3.org/2000/svg" width="960" height="520" viewBox="0 0 960 520">
  <defs>
    <linearGradient id="bg" x1="0%" y1="0%" x2="100%" y2="100%">
      <stop offset="0%" stop-color="#0F172A"/>
      <stop offset="55%" stop-color="#1E293B"/>
      <stop offset="100%" stop-color="${accent}"/>
    </linearGradient>
    <linearGradient id="card" x1="0%" y1="0%" x2="100%" y2="100%">
      <stop offset="0%" stop-color="${accent}" stop-opacity="0.22"/>
      <stop offset="100%" stop-color="${secondary}" stop-opacity="0.28"/>
    </linearGradient>
  </defs>
  <rect width="960" height="520" rx="24" fill="url(#bg)"/>
  <circle cx="820" cy="95" r="140" fill="${accent}" opacity="0.25"/>
  <circle cx="140" cy="430" r="170" fill="${secondary}" opacity="0.18"/>
  <rect x="64" y="64" width="832" height="392" rx="18" fill="url(#card)" stroke="#94A3B8" stroke-opacity="0.25"/>
  <rect x="100" y="108" width="160" height="28" rx="14" fill="${accent}"/>
  <text x="180" y="127" text-anchor="middle" fill="#FFFFFF" font-family="Segoe UI, Arial, sans-serif" font-size="13" font-weight="700">${subtitle}</text>
  <text x="100" y="205" fill="#F8FAFC" font-family="Segoe UI, Arial, sans-serif" font-size="38" font-weight="800">${title}</text>
  <text x="100" y="246" fill="#CBD5E1" font-family="Segoe UI, Arial, sans-serif" font-size="18">Enterprise Architecture · Clean Code · High Performance</text>
  <rect x="100" y="295" width="230" height="112" rx="12" fill="#0F172A" fill-opacity="0.65" stroke="#475569"/>
  <rect x="355" y="295" width="230" height="112" rx="12" fill="#0F172A" fill-opacity="0.65" stroke="#475569"/>
  <rect x="610" y="295" width="250" height="112" rx="12" fill="#0F172A" fill-opacity="0.65" stroke="#475569"/>
  <text x="122" y="340" fill="${secondary}" font-family="Segoe UI, Arial, sans-serif" font-size="26" font-weight="800">99.9%</text>
  <text x="122" y="370" fill="#94A3B8" font-family="Segoe UI, Arial, sans-serif" font-size="14">Production Uptime</text>
  <text x="377" y="340" fill="#34D399" font-family="Segoe UI, Arial, sans-serif" font-size="26" font-weight="800">2.4x</text>
  <text x="377" y="370" fill="#94A3B8" font-family="Segoe UI, Arial, sans-serif" font-size="14">Faster Delivery</text>
  <text x="632" y="340" fill="#FBBF24" font-family="Segoe UI, Arial, sans-serif" font-size="26" font-weight="800">100%</text>
  <text x="632" y="370" fill="#94A3B8" font-family="Segoe UI, Arial, sans-serif" font-size="14">Client Transparency</text>
</svg>`.trim();

const buildProjectThumbSvg = (label, category, accent = '#4F46E5') => `
<svg xmlns="http://www.w3.org/2000/svg" width="640" height="400" viewBox="0 0 640 400">
  <defs>
    <linearGradient id="pbg" x1="0%" y1="0%" x2="100%" y2="100%">
      <stop offset="0%" stop-color="#0F172A"/>
      <stop offset="100%" stop-color="${accent}"/>
    </linearGradient>
  </defs>
  <rect width="640" height="400" rx="16" fill="url(#pbg)"/>
  <circle cx="560" cy="65" r="95" fill="#FFFFFF" opacity="0.08"/>
  <rect x="34" y="34" width="572" height="332" rx="14" fill="#FFFFFF" fill-opacity="0.08" stroke="#FFFFFF" stroke-opacity="0.22"/>
  <rect x="56" y="60" width="140" height="26" rx="13" fill="#FFFFFF" fill-opacity="0.18"/>
  <text x="126" y="77" text-anchor="middle" fill="#FFFFFF" font-family="Segoe UI, Arial, sans-serif" font-size="12" font-weight="700">${category}</text>
  <text x="56" y="145" fill="#FFFFFF" font-family="Segoe UI, Arial, sans-serif" font-size="26" font-weight="800">${label}</text>
  <rect x="56" y="185" width="320" height="14" rx="7" fill="#E2E8F0" fill-opacity="0.35"/>
  <rect x="56" y="210" width="240" height="14" rx="7" fill="#E2E8F0" fill-opacity="0.22"/>
  <rect x="56" y="260" width="160" height="72" rx="10" fill="#0F172A" fill-opacity="0.55"/>
  <rect x="232" y="260" width="160" height="72" rx="10" fill="#0F172A" fill-opacity="0.55"/>
  <rect x="408" y="260" width="176" height="72" rx="10" fill="#0F172A" fill-opacity="0.55"/>
</svg>`.trim();

const ensureSeedAssets = async () => {
  await fs.mkdir(SEED_DIR, { recursive: true });

  const assets = [
    {
      filename: 'cover-hero.svg',
      content: buildCoverSvg('Engineering Digital Excellence', 'PORTFOLIO DECK', '#4F46E5', '#38BDF8'),
    },
    {
      filename: 'company-overview.svg',
      content: buildCoverSvg('Agile Squads & Proven Process', 'COMPANY OVERVIEW', '#0F766E', '#2DD4BF'),
    },
    {
      filename: 'mern-thumb.svg',
      content: buildProjectThumbSvg('Full-Stack MERN Platform', 'MERN STACK', '#4F46E5'),
    },
    {
      filename: 'mern-alt.svg',
      content: buildProjectThumbSvg('Real-Time Cloud SaaS', 'MERN STACK', '#2563EB'),
    },
    {
      filename: 'wp-thumb.svg',
      content: buildProjectThumbSvg('Custom WordPress Portal', 'WORDPRESS', '#0284C7'),
    },
    {
      filename: 'mobile-thumb.svg',
      content: buildProjectThumbSvg('Cross-Platform Mobile App', 'MOBILE APP', '#059669'),
    },
  ];

  await Promise.all(
    assets.map((asset) =>
      fs.writeFile(path.join(SEED_DIR, asset.filename), asset.content, 'utf8')
    )
  );
};

module.exports = {
  ensureSeedAssets,
};
