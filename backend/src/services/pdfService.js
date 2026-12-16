const fs = require('fs');
const puppeteer = require('puppeteer-core');
const env = require('../config/env');
const portfolioService = require('./portfolioService');
const AppError = require('../utils/AppError');

const BROWSER_PATHS = [
  env.chromeExecutablePath,
  'C:\\Program Files\\Google\\Chrome\\Application\\chrome.exe',
  'C:\\Program Files (x86)\\Google\\Chrome\\Application\\chrome.exe',
  'C:\\Program Files (x86)\\Microsoft\\Edge\\Application\\msedge.exe',
  'C:\\Program Files\\Microsoft\\Edge\\Application\\msedge.exe',
  '/usr/bin/google-chrome',
  '/usr/bin/chromium',
].filter(Boolean);

const findBrowser = () => BROWSER_PATHS.find((p) => fs.existsSync(p)) || null;

const escapeHtml = (value = '') =>
  String(value)
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');

const resolveAssetUrl = (url = '') => {
  if (!url) return '';
  if (/^https?:\/\//i.test(url) || url.startsWith('data:')) return url;
  return `http://127.0.0.1:${env.port}${url.startsWith('/') ? url : `/${url}`}`;
};

const chunkProjects = (projects = []) => {
  if (projects.length === 0) return [[]];
  const pages = [projects.slice(0, 3)];
  for (let i = 3; i < projects.length; i += 3) {
    pages.push(projects.slice(i, i + 3));
  }
  return pages;
};

const buildFallbackHtml = (portfolio) => {
  const t = portfolio.templateData;
  const accent = t.accentColor || '#4F46E5';
  const projectPages = chunkProjects(portfolio.selectedProjects || []);
  const totalPages = 2 + projectPages.length;

  const projectPageHtml = projectPages
    .map((pageProjects, pageIdx) => {
      const isFirst = pageIdx === 0;
      const isLast = pageIdx === projectPages.length - 1;
      const startNum = pageIdx === 0 ? 1 : 4 + (pageIdx - 1) * 3;

      const cards = pageProjects
        .map((proj, idx) => {
          const thumb = (proj.images && proj.images[0]) || '';
          return `
          <div class="project-card">
            <img class="proj-thumb" src="${escapeHtml(resolveAssetUrl(thumb))}" alt="${escapeHtml(proj.title)}" />
            <div class="proj-body">
              <div class="proj-meta">Project ${String(startNum + idx).padStart(2, '0')} · ${escapeHtml(portfolio.categoryNameSnapshot)}</div>
              <h3>${escapeHtml(proj.title)}</h3>
              <p>${escapeHtml(proj.description)}</p>
              <div class="proj-foot">
                <div class="tags">${(proj.techStack || []).slice(0, 4).map((tag) => `<span>${escapeHtml(tag)}</span>`).join('')}</div>
                <div style="display:flex;gap:10px;align-items:center;">
                  ${proj.liveLink ? `<a class="yt-link" style="color:#4F46E5;" href="${escapeHtml(proj.liveLink)}">Live Link</a>` : ''}
                  ${proj.githubLink ? `<a class="yt-link" style="color:#334155;" href="${escapeHtml(proj.githubLink)}">GitHub</a>` : ''}
                  ${proj.youtubeLink ? `<a class="yt-link" href="${escapeHtml(proj.youtubeLink)}">▶ Watch Demo</a>` : ''}
                </div>
              </div>
            </div>
          </div>`;
        })
        .join('');

      return `
      <section class="page">
        <div>
          ${
            isFirst
              ? `<div class="count-banner">
                   <div>
                     <div style="font-size:11px;opacity:0.85;text-transform:uppercase;font-weight:700;">${escapeHtml(portfolio.categoryNameSnapshot)} Track Record</div>
                     <div style="font-size:18px;font-weight:700;margin-top:2px;">${escapeHtml(t.countLabel)}</div>
                   </div>
                   <div class="count-num">${escapeHtml(portfolio.displayCountText)}</div>
                 </div>
                 <h2 class="section-title" style="font-size:21px;margin-bottom:4px;">${escapeHtml(t.page3Heading)}</h2>
                 <p class="about-text" style="margin-bottom:14px;">${escapeHtml(t.page3Subheading)}</p>`
              : `<div style="margin-bottom:14px;padding-bottom:8px;border-bottom:1px solid #e2e8f0;display:flex;justify-content:space-between;">
                   <strong style="color:${accent};font-size:14px;">${escapeHtml(t.page3Heading)} (Continued)</strong>
                   <span style="font-size:12px;color:#64748b;">${escapeHtml(portfolio.displayCountText)} ${escapeHtml(portfolio.categoryNameSnapshot)}</span>
                 </div>`
          }
          ${cards}
          ${
            isLast
              ? `<div class="cta-box">
                   <div>
                     <div style="font-size:15px;font-weight:700;">${escapeHtml(t.closingTitle)}</div>
                     <div style="font-size:11px;color:#cbd5e1;margin-top:3px;">${escapeHtml(t.closingSubtitle)}</div>
                   </div>
                   <div style="text-align:right;font-size:11px;">
                     <div><strong>${escapeHtml(t.companyEmail)}</strong></div>
                     <div style="color:#cbd5e1;">${escapeHtml(t.companyPhone)}</div>
                   </div>
                 </div>`
              : ''
          }
        </div>
        <div class="footer">
          <span>${escapeHtml(t.companyName)} · Confidential Client Portfolio</span>
          <span>Page ${3 + pageIdx} of ${totalPages}</span>
        </div>
      </section>`;
    })
    .join('');

  return `<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="UTF-8" />
  <title>${escapeHtml(portfolio.portfolioTitle)}</title>
  <style>
    @page { size: A4; margin: 0; }
    * { box-sizing: border-box; margin: 0; padding: 0; }
    body { font-family: 'Segoe UI', Arial, sans-serif; color: #0f172a; background: #fff; }
    .page { width: 210mm; height: 297mm; padding: 14mm 16mm; overflow: hidden; page-break-after: always; display: flex; flex-direction: column; justify-content: space-between; border-top: 6px solid ${accent}; }
    .page:last-child { page-break-after: auto; }
    .badge { display: inline-block; padding: 5px 11px; border-radius: 999px; font-size: 10px; font-weight: 700; letter-spacing: 0.08em; color: ${accent}; background: ${accent}18; margin-bottom: 12px; }
    .brand { font-size: 22px; font-weight: 800; color: ${accent}; }
    .tagline { font-size: 12px; color: #475569; margin-top: 2px; }
    .hero-title { font-size: 32px; line-height: 1.15; font-weight: 800; color: #0f172a; margin-bottom: 10px; }
    .hero-sub { font-size: 13px; line-height: 1.55; color: #475569; margin-bottom: 16px; }
    .cover-img { width: 100%; height: 210px; object-fit: cover; border-radius: 12px; border: 1px solid #e2e8f0; margin-bottom: 16px; }
    .stats { display: grid; grid-template-columns: repeat(4, 1fr); gap: 10px; }
    .stat-box { background: #f8fafc; border: 1px solid #e2e8f0; border-radius: 10px; padding: 10px; text-align: center; }
    .stat-val { font-size: 20px; font-weight: 800; color: ${accent}; }
    .stat-lbl { font-size: 10px; color: #64748b; margin-top: 2px; }
    .section-title { font-size: 24px; font-weight: 800; margin-bottom: 8px; }
    .about-text { font-size: 12.5px; line-height: 1.6; color: #334155; margin-bottom: 14px; }
    .services { display: grid; grid-template-columns: repeat(2, 1fr); gap: 10px; }
    .service-card { border: 1px solid #e2e8f0; border-left: 4px solid ${accent}; border-radius: 10px; padding: 12px; background: #f8fafc; }
    .service-card h4 { font-size: 13px; margin-bottom: 4px; }
    .service-card p { font-size: 11px; color: #475569; line-height: 1.45; }
    .count-banner { display: flex; align-items: center; justify-content: space-between; padding: 14px 18px; border-radius: 12px; background: ${accent}; color: #fff; margin-bottom: 14px; }
    .count-num { font-size: 32px; font-weight: 900; }
    .project-card { display: grid; grid-template-columns: 205px 1fr; gap: 14px; border: 1px solid #e2e8f0; border-radius: 10px; padding: 14px; margin-bottom: 12px; height: 228px; overflow: hidden; }
    .proj-thumb { width: 205px; height: 198px; object-fit: cover; border-radius: 8px; border: 1px solid #e2e8f0; }
    .proj-body { display: flex; flex-direction: column; justify-content: space-between; overflow: hidden; }
    .proj-meta { font-size: 10.5px; font-weight: 700; color: ${accent}; text-transform: uppercase; }
    .proj-body h3 { font-size: 15px; margin: 4px 0; }
    .proj-body p { font-size: 11.5px; color: #475569; line-height: 1.5; display: -webkit-box; -webkit-line-clamp: 5; -webkit-box-orient: vertical; overflow: hidden; }
    .proj-foot { display: flex; justify-content: space-between; align-items: center; gap: 8px; }
    .tags { display: flex; flex-wrap: wrap; gap: 4px; }
    .tags span { font-size: 9.5px; padding: 2px 6px; border-radius: 999px; background: #f1f5f9; color: #334155; }
    .yt-link { font-size: 10.5px; font-weight: 700; color: #dc2626; text-decoration: none; white-space: nowrap; }
    .cta-box { margin-top: 10px; padding: 14px 16px; border-radius: 10px; background: #0f172a; color: #fff; display: flex; justify-content: space-between; align-items: center; gap: 12px; }
    .footer { border-top: 1px solid #e2e8f0; padding-top: 8px; font-size: 10.5px; color: #64748b; display: flex; justify-content: space-between; }
  </style>
</head>
<body>
  <section class="page">
    <div>
      <div style="display:flex;justify-content:space-between;align-items:flex-start;border-bottom:1px solid #e2e8f0;padding-bottom:12px;">
        <div>
          <div class="brand">${escapeHtml(t.companyName)}</div>
          <div class="tagline">${escapeHtml(t.companyTagline)}</div>
        </div>
        <div style="text-align:right;font-size:11px;color:#64748b;">
          <strong>${escapeHtml(portfolio.categoryNameSnapshot)} Portfolio</strong>
          <div>${new Date().getFullYear()} Edition</div>
        </div>
      </div>
      <div style="margin-top:22px;">
        <div class="badge">${escapeHtml(t.coverBadge)}</div>
        <h1 class="hero-title">${escapeHtml(t.coverTitle)}</h1>
        <p class="hero-sub">${escapeHtml(t.coverSubtitle)}</p>
        ${t.coverImageUrl ? `<img class="cover-img" src="${escapeHtml(resolveAssetUrl(t.coverImageUrl))}" alt="Cover" />` : ''}
        ${portfolio.clientName ? `<p style="font-size:12px;font-weight:600;margin-bottom:12px;">Prepared for: <span style="color:${accent}">${escapeHtml(portfolio.clientName)}</span></p>` : ''}
        <div class="stats">
          ${(t.stats || []).map((s) => `<div class="stat-box"><div class="stat-val">${escapeHtml(s.value)}</div><div class="stat-lbl">${escapeHtml(s.label)}</div></div>`).join('')}
        </div>
      </div>
    </div>
    <div class="footer">
      <span>${escapeHtml(t.companyEmail)} · ${escapeHtml(t.companyPhone)}</span>
      <span>Page 1 of ${totalPages}</span>
    </div>
  </section>

  <section class="page">
    <div>
      <div class="badge">COMPANY OVERVIEW</div>
      <h2 class="section-title">${escapeHtml(t.aboutTitle)}</h2>
      <p class="about-text">${escapeHtml(t.aboutDescription)}</p>
      ${t.aboutImageUrl ? `<img class="cover-img" style="height:175px;" src="${escapeHtml(resolveAssetUrl(t.aboutImageUrl))}" alt="About" />` : ''}
      <div class="services">
        ${(t.services || []).map((srv) => `<div class="service-card"><h4>${escapeHtml(srv.title)}</h4><p>${escapeHtml(srv.description)}</p></div>`).join('')}
      </div>
    </div>
    <div class="footer">
      <span>${escapeHtml(t.companyWebsite)} · ${escapeHtml(t.companyLocation)}</span>
      <span>Page 2 of ${totalPages}</span>
    </div>
  </section>

  ${projectPageHtml}
</body>
</html>`;
};

const generatePortfolioPdf = async (portfolioId) => {
  const portfolio = await portfolioService.getPortfolioById(portfolioId);
  const executablePath = findBrowser();

  if (!executablePath) {
    throw new AppError(
      'Chrome or Edge browser not found for PDF generation. Set CHROME_EXECUTABLE_PATH in .env',
      400
    );
  }

  let browser;
  try {
    browser = await puppeteer.launch({
      executablePath,
      headless: true,
      args: ['--no-sandbox', '--disable-setuid-sandbox', '--disable-gpu'],
    });

    const page = await browser.newPage();
    await page.setViewport({ width: 1240, height: 1754, deviceScaleFactor: 2 });

    const printUrl = `${env.clientUrl}/portfolios/${portfolioId}/print?pdf=true`;
    let usedFrontend = false;

    try {
      const response = await page.goto(printUrl, { waitUntil: 'networkidle0', timeout: 7000 });
      if (response && response.ok()) {
        await page.waitForSelector('[data-pdf-ready="true"]', { timeout: 5000 });
        usedFrontend = true;
      }
    } catch {
      usedFrontend = false;
    }

    if (!usedFrontend) {
      await page.setContent(buildFallbackHtml(portfolio), { waitUntil: 'networkidle0' });
    }

    const pdfBytes = await page.pdf({
      format: 'A4',
      printBackground: true,
      preferCSSPageSize: true,
      margin: { top: '0mm', right: '0mm', bottom: '0mm', left: '0mm' },
    });

    return {
      buffer: Buffer.from(pdfBytes),
      filename: `${portfolio.portfolioTitle.replace(/[^a-z0-9-_]+/gi, '_')}.pdf`,
    };
  } finally {
    if (browser) {
      await browser.close().catch(() => {});
    }
  }
};

module.exports = {
  generatePortfolioPdf,
};
