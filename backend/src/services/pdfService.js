const fs = require('fs');
const path = require('path');
const puppeteer = require('puppeteer-core');
const env = require('../config/env');
const portfolioService = require('./portfolioService');
const AppError = require('../utils/AppError');
const { escapeHtml, formatRichHtml, stripRichText } = require('../utils/richText');
const { paginateSingleProject } = require('../utils/projectPagination');

const COMPANY_LOGO_FILE = path.resolve(__dirname, '../../uploads/seed/company-logo.jpg');
const COMPANY_LOGO_DATA_URI = fs.existsSync(COMPANY_LOGO_FILE)
  ? `data:image/jpeg;base64,${fs.readFileSync(COMPANY_LOGO_FILE).toString('base64')}`
  : null;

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
const hasText = (val = '') => stripRichText(val).length > 0;

const resolveAssetUrl = (url = '') => {
  if (!url) return '';
  if (/^https?:\/\//i.test(url) || url.startsWith('data:')) return url;
  return `http://127.0.0.1:${env.port}${url.startsWith('/') ? url : `/${url}`}`;
};

const paginateTestimonials = (testimonials = []) => {
  if (!testimonials || testimonials.length === 0) return [[]];
  const pages = [];
  let current = [];
  let usedHeight = 0;

  testimonials.forEach((review) => {
    const plainQuote = stripRichText(review?.quote || '');
    const lines = Math.max(1, Math.ceil(plainQuote.length / 76));
    const hasMeta = stripRichText(review?.meta || '').length > 0;
    const itemH = 68 + lines * 20 + (hasMeta ? 18 : 0);
    const maxBudget = pages.length === 0 ? 875 : 915;
    const gap = current.length > 0 ? 12 : 0;

    if (current.length > 0 && usedHeight + gap + itemH > maxBudget) {
      pages.push(current);
      current = [review];
      usedHeight = itemH;
    } else {
      current.push(review);
      usedHeight += gap + itemH;
    }
  });

  if (current.length > 0) pages.push(current);
  return pages;
};

const buildFallbackHtml = (portfolio) => {
  const t = portfolio.templateData || {};
  const accent = t.accentColor || '#0066CC';
  const fontScale = Number(t.fontScale) || 100;
  const sz = (px) => `${((px * fontScale) / 100).toFixed(2)}px`;
  const footerLabel = t.portfolioFooterLabel || 'Web Development Portfolio';
  const logoSrc = COMPANY_LOGO_DATA_URI || resolveAssetUrl('/uploads/seed/company-logo.jpg');
  const coverLogoHtml = logoSrc
    ? `<div class="cover-logo"><img src="${escapeHtml(logoSrc)}" alt="${escapeHtml(stripRichText(t.companyName || 'Company Logo'))}" /></div>`
    : '';
  const categoryName = portfolio.categoryNameSnapshot || 'Web Development';
  const projects = (portfolio.selectedProjects || []).length > 0 ? portfolio.selectedProjects : [null];
  const testimonialPages = paginateTestimonials(t.testimonials || []);

  let pageNum = 4;
  const footer = (num) => `
    <div class="footer">
      <span>${escapeHtml(stripRichText(t.companyName))} | ${formatRichHtml(footerLabel)}</span>
      <span>Page ${num}</span>
    </div>`;

  const projectPagesHtml = projects
    .flatMap((proj, idx) => {
      const parts = paginateSingleProject(proj, {
        isFirstProjectSection: idx === 0,
        fontScale,
        categoryName,
        editMode: false,
      });

      return parts.map((part, partIdx) => {
        pageNum += 1;
        const pNum = pageNum;
        const isVeryFirst = idx === 0 && partIdx === 0;
        if (!proj) {
          return `<section class="page" style="padding:8.5mm 14mm;"><div style="flex:1;padding-bottom:12px;">${isVeryFirst ? `<h2 class="sec-h">${formatRichHtml(t.page3Heading || 'Featured Projects')}</h2>` : ''}<p style="color:#64748b;font-size:${sz(14)};">No projects selected.</p></div>${footer(pNum)}</section>`;
        }

        const isTight = part.fitMode === 'tight';
        const imgs = (proj.images || []).slice(0, 3);
        const defaultImgH = isTight ? 145 : 165;
        const rawImgH = Number(proj.imageHeight);
        const imgHeight =
          Number.isFinite(rawImgH) && rawImgH > 0
            ? Math.max(90, Math.min(250, Math.round(rawImgH)))
            : defaultImgH;
        const imgFit = proj.imageFit === 'cover' ? 'cover' : 'contain';
        const highlights =
          proj.highlights && proj.highlights.filter(hasText).length > 0
            ? proj.highlights.filter(hasText)
            : [categoryName];

        const safeLiveUrl =
          proj.liveLink && /^https?:\/\//i.test(String(proj.liveLink).trim())
            ? String(proj.liveLink).trim()
            : '';
        const sideLinksHtml =
          proj.githubLink || proj.youtubeLink
            ? `<div style="display:flex;align-items:center;gap:6px;flex-shrink:0;">${
                proj.githubLink
                  ? `<a href="${escapeHtml(proj.githubLink)}" target="_blank" rel="noreferrer" style="background:#f1f5f9;color:#334155;font-size:${sz(11)};font-weight:600;padding:2px 8px;border-radius:4px;text-decoration:none;">GitHub</a>`
                  : ''
              }${
                proj.youtubeLink
                  ? `<a href="${escapeHtml(proj.youtubeLink)}" target="_blank" rel="noreferrer" style="background:#fef2f2;color:#dc2626;font-size:${sz(11)};font-weight:600;padding:2px 8px;border-radius:4px;text-decoration:none;">Demo</a>`
                  : ''
              }</div>`
            : '';

        const techGridHtml = (() => {
          if (!part.techPart || part.techPart.items.length === 0) return '';
          const slice = part.techPart.items;
          const totalCount = part.techPart.isContinued ? part.techPart.totalTechCount : slice.length;
          const cols = slice.length < 4 ? slice.length : 4;
          const gridStyle =
            totalCount > 12
              ? 'display:flex;flex-wrap:wrap;gap:6px;margin-top:8px;'
              : `display:grid;grid-template-columns:repeat(${cols},1fr);gap:${totalCount > 8 ? '6px' : '8px'};margin-top:8px;`;
          const cellStyle =
            totalCount > 12
              ? `background:#f8fafc;border:1px solid #e2e8f0;border-radius:6px;padding:4px 10px;text-align:center;font-size:${sz(11)};line-height:1.25;`
              : `background:#f8fafc;border:1px solid #e2e8f0;border-radius:6px;padding:${totalCount > 8 ? (isTight ? '4px' : '6px') : (isTight ? '7px' : '11px')} 8px;text-align:center;font-size:${sz(totalCount > 8 ? 11.5 : 12)};line-height:1.25;display:flex;align-items:center;justify-content:center;`;
          return `<div><h4 class="sub-h">Technologies Used</h4><div style="${gridStyle}">${slice
            .map(({ tech }) => `<div style="${cellStyle}">${formatRichHtml(tech)}</div>`)
            .join('')}</div></div>`;
        })();

        const headerHtml = part.showHeader
          ? `${imgs.length > 0 ? `<div class="img-grid cols-${imgs.length}" style="height:${imgHeight}px;${imgFit === 'contain' ? 'background:#f8fafc;padding:4px;border:1px solid #e2e8f0;border-radius:8px;' : ''}">${imgs.map((src) => `<img src="${escapeHtml(resolveAssetUrl(src))}" style="object-fit:${imgFit};" />`).join('')}</div>` : ''}
            <div style="display:flex;align-items:flex-start;justify-content:space-between;gap:12px;">
              <h3 style="color:${accent};font-size:${sz(20)};margin:0;">${
                safeLiveUrl
                  ? `<a class="case-title-link" href="${escapeHtml(safeLiveUrl)}" target="_blank" rel="noreferrer">${formatRichHtml(proj.title)}</a>`
                  : formatRichHtml(proj.title)
              }</h3>
              ${sideLinksHtml}
            </div>
            <div class="tags">${highlights.map((h) => `<span class="tag">${formatRichHtml(h)}</span>`).join('')}</div>`
          : '';

        return `
      <section class="page" style="padding:8.5mm 14mm;">
        <div style="flex:1;display:flex;flex-direction:column;padding-bottom:12px;">
          ${isVeryFirst ? `<h2 class="sec-h">${formatRichHtml(t.page3Heading || 'Featured Projects')}</h2>` : ''}
          <div class="case-card" style="${isTight ? 'padding:16px;gap:8px;' : part.isDense ? 'padding:18px;gap:9px;' : 'padding:22px;gap:14px;'}">
            ${headerHtml}
            ${part.challengePart ? `<div><h4 class="sub-h">Challenge</h4><p class="body-p" style="white-space:pre-line;">${formatRichHtml(part.challengePart.html)}</p></div>` : ''}
            ${part.solutionPart ? `<div><h4 class="sub-h">Solution</h4><p class="body-p" style="white-space:pre-line;">${formatRichHtml(part.solutionPart.html)}</p></div>` : ''}
            ${techGridHtml}
            ${part.resultsPart ? `<div>${!part.resultsPart.isContinued ? '<h4 class="sub-h">Results</h4>' : ''}<ul class="bullets">${part.resultsPart.items.map(({ text }) => `<li>${formatRichHtml(text)}</li>`).join('')}</ul></div>` : ''}
            ${part.showQuote ? `<div class="quote-box" style="${part.isContinuation ? 'margin-top:8px;' : 'margin-top:auto;'}${isTight ? 'padding:12px 14px;' : ''}"><div style="color:#f59e0b;">★★★★★</div><p>${formatRichHtml(proj.clientQuote)}</p></div>` : ''}
          </div>
        </div>
        ${footer(pNum)}
      </section>`;
      });
    })
    .join('');

  const reviewPagesHtml = testimonialPages
    .map((reviews, rIdx) => {
      pageNum += 1;
      const pNum = pageNum;
      const isFirst = rIdx === 0;
      const isLast = rIdx === testimonialPages.length - 1;
      return `
      <section class="page" style="padding:10mm 14mm;">
        <div style="flex:1;padding-bottom:10px;">
          ${isFirst ? `<h2 class="sec-h" style="margin-bottom:12px;">${formatRichHtml(t.testimonialsTitle || 'Client Testimonials')}</h2><p class="body-p" style="margin-bottom:14px;">${formatRichHtml(t.testimonialsSubtitle || '')}</p>` : ''}
          ${reviews.map((rev) => `<div class="quote-box" style="margin-top:0;margin-bottom:12px;padding:12px 15px;"><div style="color:#f59e0b;">★★★★★</div><p style="margin:5px 0;font-size:${sz(13)};line-height:1.5;">"${formatRichHtml(rev.quote)}"</p><div style="color:${accent};font-weight:700;font-size:${sz(14)};">${formatRichHtml(rev.author)}</div><div style="color:#64748b;font-size:${sz(12)};">${formatRichHtml(rev.meta || '')}</div></div>`).join('')}
        </div>
        ${footer(pNum)}
      </section>`;
    })
    .join('');

  const whyPageNum = ++pageNum;
  const indPageNum = ++pageNum;
  const ctaPageNum = ++pageNum;
  const expectPageNum = ++pageNum;

  return `<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="UTF-8" />
  <title>${escapeHtml(portfolio.portfolioTitle)}</title>
  <link rel="preconnect" href="https://fonts.googleapis.com" />
  <link rel="preconnect" href="https://fonts.gstatic.com" crossorigin />
  <link href="https://fonts.googleapis.com/css2?family=Inter:wght@400;500;600;700;800&family=Lato:wght@400;700;900&family=Merriweather:wght@400;700;900&family=Montserrat:wght@400;500;600;700;800&family=Open+Sans:wght@400;600;700;800&family=Playfair+Display:wght@400;600;700;800&family=Plus+Jakarta+Sans:wght@400;500;600;700;800&family=Poppins:wght@400;500;600;700;800&family=Roboto:wght@400;500;700;900&display=swap" rel="stylesheet" />
  <style>
    @page { size: A4; margin: 0; }
    * { box-sizing: border-box; margin: 0; padding: 0; }
    body { font-family: 'Tahoma', 'Segoe UI', Verdana, Arial, sans-serif; color: #0f172a; background: #fff; font-size: ${sz(13.5)}; }
    .page { width: 210mm; height: 297mm; padding: 12mm 14mm; page-break-after: always; display: flex; flex-direction: column; justify-content: space-between; overflow: hidden; }
    .page:last-child { page-break-after: auto; }
    .cover { background: linear-gradient(150deg, ${accent}, #1845A6); color: #fff; text-align: center; justify-content: space-between; padding: 12.7mm 15mm 9mm; }
    .cover-logo { width: 90px; height: 90px; border-radius: 9999px; background: #fff; padding: 3px; box-shadow: 0 8px 22px rgba(0,0,0,0.2); border: 3px solid rgba(255,255,255,0.28); margin: 0 auto 20px; overflow: hidden; display: flex; align-items: center; justify-content: center; }
    .cover-logo img { width: 100%; height: 100%; object-fit: cover; border-radius: 9999px; display: block; transform: scale(1.03); }
    .cover-grid { display: grid; grid-template-columns: repeat(2, 1fr); gap: 22px; width: 580px; margin: 44px auto 0; }
    .glass { background: rgba(255,255,255,0.15); border: 1px solid rgba(255,255,255,0.18); border-radius: 12px; padding: 34px 18px; }
    .sec-h { font-size: ${sz(30)}; font-weight: 800; color: ${accent}; border-bottom: 3px solid ${accent}; padding-bottom: 8px; margin-bottom: 18px; }
    .callout { background: #f8fafc; border-left: 4px solid ${accent}; padding: 18px 20px; border-radius: 0 8px 8px 0; font-size: ${sz(16)}; line-height: 1.6; }
    .blue-stats { display: grid; grid-template-columns: repeat(3, 1fr); gap: 16px; margin: 24px 0; }
    .blue-stat { background: linear-gradient(150deg, ${accent}, #1845A6); color: #fff; border-radius: 12px; padding: 30px 12px; text-align: center; }
    .page-summary .callout { padding: 24px 22px; line-height: 1.65; }
    .page-summary .body-p { line-height: 1.65; }
    .page-summary .blue-stats { margin: 32px 0 30px; }
    .page-summary .blue-stat { padding: 36px 12px; }
    .page-summary .bullets { line-height: 1.45; }
    .page-summary .bullets li { margin-bottom: 13px; }
    .page-summary .bullets li:last-child { margin-bottom: 0; }
    .tech-grid { display: grid; grid-template-columns: repeat(4, 1fr); gap: 9px; margin-top: 8px; }
    .tech-cell { background: #f8fafc; border: 1px solid #e2e8f0; border-radius: 6px; padding: 9px 6px; text-align: center; font-size: ${sz(12.5)}; }
    .page-tech .tech-grid { gap: 10px; margin-top: 0; }
    .page-tech .tech-cell { padding: 10px 6px; }
    .page-tech h4.sub-h { margin: 0 0 8px; }
    .page-tech .bullets { line-height: 1.42; }
    .page-tech .bullets li { margin-bottom: 10px; }
    .page-tech .bullets li:last-child { margin-bottom: 0; }
    .srv-grid { display: grid; grid-template-columns: repeat(2, 1fr); gap: 16px; }
    .srv-card { border: 1px solid #e2e8f0; border-radius: 10px; padding: 16px; }
    .case-card { border: 1px solid #cbd5e1; border-radius: 12px; padding: 22px; flex: 1; display: flex; flex-direction: column; gap: 14px; }
    .case-title-link { color: inherit; text-decoration: none; }
    .case-title-link:hover { text-decoration: underline; opacity: 0.85; }
    .img-grid { display: grid; grid-template-rows: minmax(0, 1fr); gap: 6px; height: 165px; margin-bottom: 0; overflow: hidden; }
    .img-grid.cols-1 { grid-template-columns: 1fr; }
    .img-grid.cols-2 { grid-template-columns: repeat(2, 1fr); }
    .img-grid.cols-3 { grid-template-columns: repeat(3, 1fr); }
    .img-grid img { width: 100%; height: 100%; min-height: 0; min-width: 0; object-fit: contain; border-radius: 6px; }
    .tags { display: flex; flex-wrap: wrap; gap: 6px; margin-bottom: 0; }
    .tag { background: #e0f2fe; color: ${accent}; font-size: ${sz(12)}; font-weight: 700; padding: 4px 10px; border-radius: 6px; }
    .sub-h { font-size: ${sz(15)}; font-weight: 700; margin: 10px 0 4px; }
    .case-card .sub-h { margin-top: 0; font-size: ${sz(16)}; }
    .body-p { font-size: ${sz(13.5)}; color: #334155; line-height: 1.55; }
    .case-card .body-p { font-size: ${sz(15)}; line-height: 1.48; }
    .bullets { padding-left: 18px; font-size: ${sz(13)}; color: #334155; line-height: 1.6; list-style-type: disc; }
    .bullets li::marker { color: ${accent}; }
    .case-card .bullets { font-size: ${sz(15)}; line-height: 1.45; }
    .quote-box { background: #f8fafc; border-left: 4px solid #10b981; border-radius: 0 8px 8px 0; padding: 14px 16px; margin-top: 8px; font-size: ${sz(12.5)}; font-style: italic; }
    .case-card .quote-box { font-size: ${sz(13.5)}; }
    .ind-grid { display: grid; grid-template-columns: repeat(3, 1fr); gap: 15px; }
    .ind-card { background: #f8fafc; border-left: 3px solid ${accent}; border-radius: 0 8px 8px 0; padding: 15px 16px; min-height: 142px; }
    .page-why .bullets li { margin-bottom: 6px; }
    .page-ind .bullets li { margin-bottom: 8px; }
    .page-expect .bullets li { margin-bottom: 13px; }
    .footer { border-top: 1px solid #cbd5e1; padding-top: 10px; font-size: ${sz(11)}; color: #64748b; display: flex; justify-content: space-between; }
  </style>
</head>
<body>
  <section class="page cover" style="justify-content:flex-start;">
    <div>
      ${coverLogoHtml}
      <h1 style="font-size:${sz(44)};font-weight:800;text-transform:uppercase;line-height:1.35;">${formatRichHtml(t.coverTitle || t.companyName)}</h1>
      <p style="margin-top:20px;font-size:${sz(20)};">${formatRichHtml(t.coverSubtitle || t.companyTagline)}</p>
      <div class="cover-grid">
        ${(t.stats || []).slice(0, 4).map((s) => `<div class="glass"><div style="font-size:${sz(40)};font-weight:800;">${formatRichHtml(s.value)}</div><div style="font-size:${sz(14)};margin-top:10px;">${formatRichHtml(s.label)}</div></div>`).join('')}
      </div>
    </div>
    <div style="flex:1;display:flex;align-items:center;justify-content:center;">
      <div style="font-size:${sz(16.5)};line-height:1.45;">
        <div style="font-size:${sz(18.5)};"><strong>${formatRichHtml(t.companyName)}</strong></div>
        <div>${formatRichHtml(t.companyLocation)}</div>
        <div>${formatRichHtml(t.companyPhone)} | ${formatRichHtml(t.companyEmail)}</div>
        <div>${formatRichHtml(t.companyWebsite)}</div>
      </div>
    </div>
  </section>

  <section class="page page-summary" style="padding:10mm 14mm;">
    <div style="flex:1;padding-bottom:10px;">
      <h2 class="sec-h" style="margin-bottom:20px;">${formatRichHtml(t.aboutTitle || 'Executive Summary')}</h2>
      <div class="callout"><p>${formatRichHtml(t.aboutDescription || '')}</p><p style="margin-top:14px;">${formatRichHtml(t.aboutSecondaryDescription || '')}</p></div>
      <h3 class="sub-h" style="margin-top:24px;margin-bottom:8px;font-size:${sz(19.5)};">${formatRichHtml(t.missionTitle || 'Our Mission')}</h3>
      <p class="body-p" style="font-size:${sz(14)};">${formatRichHtml(t.missionDescription || '')}</p>
      <div class="blue-stats">${(t.summaryStats || []).slice(0, 3).map((s) => `<div class="blue-stat"><div style="font-size:${sz(41.5)};font-weight:800;">${formatRichHtml(s.value)}</div><div style="font-size:${sz(14)};margin-top:12px;">${formatRichHtml(s.label)}</div></div>`).join('')}</div>
      <h3 class="sub-h" style="margin-top:0;margin-bottom:14px;font-size:${sz(19.5)};">${formatRichHtml(t.achievementsTitle || 'Key Achievements')}</h3>
      <ul class="bullets" style="font-size:${sz(14)};">${(t.achievements || []).filter(hasText).map((a) => `<li>${formatRichHtml(a)}</li>`).join('')}</ul>
    </div>
    ${footer(2)}
  </section>

  <section class="page page-tech" style="padding:9mm 14mm;">
    <div style="flex:1;padding-bottom:10px;">
      <h2 class="sec-h" style="margin-bottom:14px;">${formatRichHtml(t.techStackTitle || 'Technology Stack')}</h2>
      <p class="body-p" style="margin-bottom:16px;line-height:1.55;font-size:${sz(14)};">${formatRichHtml(t.techStackSubtitle || '')}</p>
      ${(t.techGroups || []).map((g) => `<div style="margin-bottom:16px;"><h4 class="sub-h" style="font-size:${sz(17.5)};">${formatRichHtml(g.category)}</h4><div class="tech-grid">${(g.items || []).filter(hasText).map((item) => `<div class="tech-cell">${formatRichHtml(item)}</div>`).join('')}</div></div>`).join('')}
      <h3 class="sub-h" style="color:${accent};font-size:${sz(19.5)};margin-top:18px;margin-bottom:10px;">${formatRichHtml(t.specializedSkillsTitle || 'Specialized Skills')}</h3>
      <ul class="bullets" style="font-size:${sz(14)};">${(t.specializedSkills || []).filter(hasText).map((s) => `<li>${formatRichHtml(s)}</li>`).join('')}</ul>
    </div>
    ${footer(3)}
  </section>

  <section class="page">
    <div>
      <h2 class="sec-h">${formatRichHtml(t.servicesTitle || 'Service Offerings')}</h2>
      <div class="srv-grid">
        ${(t.services || []).map((srv) => `<div class="srv-card"><h4 style="color:${accent};font-size:${sz(16)};margin-bottom:8px;">${formatRichHtml(srv.title)}</h4><ul class="bullets">${(srv.bullets || []).filter(hasText).map((b) => `<li>${formatRichHtml(b)}</li>`).join('')}</ul>${hasText(srv.techNote) ? `<div style="color:${accent};font-size:${sz(16)};font-weight:700;margin-top:10px;">${formatRichHtml(srv.techNote)}</div>` : ''}</div>`).join('')}
      </div>
    </div>
    ${footer(4)}
  </section>

  ${projectPagesHtml}
  ${reviewPagesHtml}

  <section class="page page-why" style="padding:10mm 14mm;">
    <div style="flex:1;display:flex;flex-direction:column;padding-bottom:10px;">
      <h2 class="sec-h" style="margin-bottom:18px;">${formatRichHtml(t.whyChooseTitle || 'Why Choose Walking Dreamz Technologies')}</h2>
      <div class="blue-stats" style="margin:0 0 26px;">${(t.whyChooseStats || []).slice(0, 3).map((s) => `<div class="blue-stat" style="padding:28px 12px;"><div style="font-size:${sz(36)};font-weight:800;">${formatRichHtml(s.value)}</div><div style="font-size:${sz(13.5)};margin-top:8px;">${formatRichHtml(s.label)}</div></div>`).join('')}</div>
      <div class="srv-grid" style="gap:22px 34px;">${(t.whyChoosePillars || []).map((p) => `<div><h4 class="sub-h" style="font-size:${sz(16.5)};margin:0 0 7px;">${formatRichHtml(p.title)}</h4><ul class="bullets" style="line-height:1.45;">${(p.bullets || []).filter(hasText).map((b) => `<li>${formatRichHtml(b)}</li>`).join('')}</ul></div>`).join('')}</div>
      <div style="margin-top:32px;background:#f8fafc;border-left:4px solid ${accent};border-radius:0 10px 10px 0;padding:22px 24px;">
        <h3 style="font-size:${sz(18)};font-weight:700;color:#0f172a;margin:0 0 8px;">${formatRichHtml(t.workEnvironmentTitle || 'Professional Work Environment')}</h3>
        <p class="body-p" style="margin:0 0 12px;font-size:${sz(13.5)};">${formatRichHtml(t.workEnvironmentSubtitle || '')}</p>
        <ul class="bullets" style="font-size:${sz(13.5)};padding-left:18px;line-height:1.5;">${(t.workEnvironmentPoints || []).filter(hasText).map((pt) => `<li>${formatRichHtml(pt)}</li>`).join('')}</ul>
      </div>
    </div>
    ${footer(whyPageNum)}
  </section>

  <section class="page page-ind" style="padding:10mm 14mm;">
    <div style="flex:1;display:flex;flex-direction:column;padding-bottom:10px;">
      <h2 class="sec-h" style="margin-bottom:18px;">${formatRichHtml(t.industriesTitle || 'Industries We Serve')}</h2>
      <div class="ind-grid">${(t.industries || []).map((i) => `<div class="ind-card"><h4 style="color:${accent};font-size:${sz(15.5)};margin-bottom:6px;">${formatRichHtml(i.title)}</h4><p style="font-size:${sz(13.5)};color:#334155;line-height:1.48;">${formatRichHtml(i.description)}</p></div>`).join('')}</div>
      <div style="margin-top:36px;background:#f8fafc;border:1px solid #e2e8f0;border-radius:10px;padding:22px 24px;">
        <h3 style="font-size:${sz(18)};font-weight:700;color:#0f172a;margin:0 0 12px;">${formatRichHtml(t.featuredClientsTitle || 'Featured Client Projects by Industry')}</h3>
        <ul class="bullets" style="font-size:${sz(13.5)};line-height:1.45;">${(t.featuredClientsByIndustry || []).filter(hasText).map((line) => `<li>${formatRichHtml(line)}</li>`).join('')}</ul>
      </div>
    </div>
    ${footer(indPageNum)}
  </section>

  <section class="page" style="padding:10mm 14mm;">
    <div style="flex:1;display:flex;flex-direction:column;padding-bottom:14px;">
      <h2 class="sec-h" style="margin-bottom:14px;">${formatRichHtml(t.closingTitle || "Let's Build Your Next Digital Solution")}</h2>
      <p class="body-p" style="margin:0 0 56px;font-size:${sz(15)};line-height:1.7;">${formatRichHtml(t.closingSubtitle || '')}</p>
      <div style="background:linear-gradient(150deg,${accent},#1845A6);color:#fff;border-radius:12px;padding:46px 36px;text-align:center;">
        <h3 style="font-size:${sz(28)};margin-bottom:12px;">${formatRichHtml(t.ctaBoxTitle || 'Ready to Get Started?')}</h3>
        <p style="font-size:${sz(14.5)};margin:0 auto 28px;max-width:500px;line-height:1.6;">${formatRichHtml(t.ctaBoxSubtitle || '')}</p>
        <div style="background:rgba(255,255,255,0.15);border:1px solid rgba(255,255,255,0.15);border-radius:12px;padding:26px 28px;text-align:left;width:100%;max-width:480px;margin:0 auto;font-size:${sz(15)};line-height:2;">
          <div><strong>Email:</strong> ${formatRichHtml(t.companyEmail)}</div>
          <div><strong>Phone:</strong> ${formatRichHtml(t.companyPhone)}</div>
          <div><strong>Website:</strong> ${formatRichHtml(t.companyWebsite)}</div>
          <div><strong>Office:</strong> ${formatRichHtml(t.companyLocation)}</div>
        </div>
        ${hasText(t.freelancerUrl) ? `<div style="margin-top:28px;font-size:${sz(14.5)};"><strong>Freelancer.com Profile (Top 3% Verified):</strong><br/>${formatRichHtml(t.freelancerUrl)}</div>` : ''}
      </div>
    </div>
    ${footer(ctaPageNum)}
  </section>

  <section class="page page-expect" style="padding:9mm 14mm;">
    <div style="flex:1;display:flex;flex-direction:column;padding-bottom:10px;">
      <h2 class="sec-h" style="margin-bottom:18px;">${formatRichHtml(t.whatToExpectTitle || 'What to Expect')}</h2>
      <div class="srv-grid" style="gap:16px;">${(t.whatToExpectSteps || []).map((st) => `<div class="srv-card" style="padding:20px;"><strong style="color:${accent};font-size:${sz(16.5)};">${formatRichHtml(st.title)}</strong><p class="body-p" style="margin-top:6px;font-size:${sz(14)};">${formatRichHtml(st.description)}</p></div>`).join('')}</div>
      <h3 class="sub-h" style="font-size:${sz(20)};margin-top:28px;margin-bottom:12px;">${formatRichHtml(t.whyReachOutTitle || 'Why Reach Out?')}</h3>
      <ul class="bullets" style="font-size:${sz(14.5)};line-height:1.48;">${(t.whyReachOutPoints || []).filter(hasText).map((pt) => `<li>${formatRichHtml(pt)}</li>`).join('')}</ul>
      <div style="margin-top:28px;background:#f8fafc;border:1px solid #e2e8f0;border-radius:12px;padding:28px 30px;text-align:center;">
        <div style="color:${accent};font-weight:700;font-size:${sz(19)};">${formatRichHtml(t.missionBannerTitle || 'Your Success is Our Mission')}</div>
        <p class="body-p" style="margin:12px auto 0;max-width:540px;font-size:${sz(14.5)};line-height:1.7;">${formatRichHtml(t.missionBannerText || '')}</p>
        <div style="color:${accent};font-weight:700;font-size:${sz(16)};margin-top:16px;">${formatRichHtml(t.missionBannerCta || '')}</div>
      </div>
    </div>
    ${footer(expectPageNum)}
  </section>

  <section class="page cover" style="justify-content:flex-start;">
    <div>
      ${coverLogoHtml}
      <h2 style="font-size:${sz(44)};font-weight:800;text-transform:uppercase;line-height:1.35;">${formatRichHtml(t.coverTitle || t.companyName)}</h2>
      <p style="margin-top:20px;font-size:${sz(20)};">${formatRichHtml(t.backCoverTagline || '')}</p>
      <div class="cover-grid">
        ${(t.backCoverStats || []).slice(0, 4).map((s, idx) => {
          const iconType = s.icon || ['crown', 'star', 'trophy', 'users'][idx] || '';
          const iconHtml =
            iconType === 'crown'
              ? '<svg width="28" height="28" viewBox="0 0 24 24" fill="rgba(252,211,77,0.25)" stroke="#fcd34d" stroke-width="2.1" stroke-linecap="round" stroke-linejoin="round" style="flex-shrink:0;"><path d="M11.562 3.266a.5.5 0 0 1 .876 0L15.39 8.87a1 1 0 0 0 1.516.294L21.183 5.5a.5.5 0 0 1 .798.519l-2.834 10.246a1 1 0 0 1-.956.734H5.81a1 1 0 0 1-.957-.734L2.02 6.02a.5.5 0 0 1 .798-.519l4.276 3.664a1 1 0 0 0 1.516-.294z"/><path d="M5 21h14"/></svg>'
              : iconType === 'star'
                ? '<span style="color:#fbbf24;">★</span>'
                : iconType === 'trophy'
                  ? '<span style="color:#fcd34d;">🏆</span>'
                  : iconType === 'users'
                    ? '<svg width="28" height="28" viewBox="0 0 24 24" fill="rgba(252,211,77,0.2)" stroke="#fcd34d" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" style="flex-shrink:0;"><path d="M16 21v-2a4 4 0 0 0-4-4H6a4 4 0 0 0-4 4v2"/><circle cx="9" cy="7" r="4"/><path d="M22 21v-2a4 4 0 0 0-3-3.87"/><path d="M16 3.13a4 4 0 0 1 0 7.75"/></svg>'
                    : '';
          return `<div class="glass" style="display:flex;flex-direction:column;align-items:center;justify-content:center;padding:30px 18px;"><div style="font-size:${sz(36)};font-weight:800;display:flex;align-items:center;justify-content:center;gap:10px;">${iconHtml}<span>${formatRichHtml(s.value)}</span></div><div style="font-size:${sz(14)};margin-top:10px;">${formatRichHtml(s.label)}</div></div>`;
        }).join('')}
      </div>
    </div>
    <div style="flex:1;display:flex;align-items:center;justify-content:center;">
      <div style="font-size:${sz(14.5)};line-height:1.7;">
        <div style="font-size:${sz(22)};font-weight:700;margin-bottom:10px;">${formatRichHtml(t.backCoverClosing || '')}</div>
        <div style="display:inline-flex;flex-direction:column;align-items:flex-start;text-align:left;gap:4px;">
          <div>${formatRichHtml(t.companyEmail)}</div>
          <div>${formatRichHtml(t.companyPhone)}</div>
          <div>${formatRichHtml(t.companyWebsite)}</div>
          <div>${formatRichHtml(t.backCoverLocation || t.companyLocation)}</div>
        </div>
      </div>
    </div>
  </section>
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
      await browser.close().catch(() => { });
    }
  }
};

module.exports = {
  generatePortfolioPdf,
};
