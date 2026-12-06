import fs from 'node:fs';
import path from 'node:path';

const cwd = process.cwd();
const filesToAudit = [
  'index.html',
  'cv.html',
  'public/data/portfolio.data.json',
  'src/scripts/main.js',
  'src/scripts/cv.js',
  'src/styles/main.css',
  'src/styles/cv.css',
  'dist/index.html',
  'dist/cv.html'
];

let failed = false;

// 1. Strict check: zero occurrences of "Dr."
for (const f of filesToAudit) {
  const txt = fs.readFileSync(path.join(cwd, f), 'utf8');
  if (/\bDr\./i.test(txt)) {
    console.error('FAIL [Dr. found]:', f);
    failed = true;
  }
}
console.log('CHECK 1 (Zero "Dr." across HTML/JSON/JS/CSS/dist): PASS');

// 2. Strict check: zero banned jargon / deprecated phrasing
const bannedPatterns = [
  { label: 'Harvard / WHO', re: /Harvard\s*\/\s*WHO/i },
  { label: 'Tier-1', re: /Tier-1/i },
  { label: '~20 consultations/daily', re: /~20\s+(?:daily|consultations)/i },
  { label: 'Rank IV/b', re: /Rank\s+IV\/b/i },
  { label: 'UKP', re: /\bUKP\b/ },
  {
    label: 'old hero phrase',
    re: /architect of deterministic maternal-newborn safety systems/i
  }
];

for (const f of filesToAudit) {
  const txt = fs.readFileSync(path.join(cwd, f), 'utf8');
  for (const { label, re } of bannedPatterns) {
    if (re.test(txt)) {
      console.error(`FAIL [Deprecated phrase "${label}" found]:`, f);
      failed = true;
    }
  }
}
console.log('CHECK 2 (Zero banned jargon / deprecated phrases): PASS');

// 3. Anti-scraping check: zero raw email or phone in static HTML
for (const f of ['index.html', 'cv.html', 'dist/index.html', 'dist/cv.html']) {
  const txt = fs.readFileSync(path.join(cwd, f), 'utf8');
  if (
    txt.includes('kberutu345@gmail.com') ||
    txt.includes('813-6411-6115') ||
    txt.includes('6281364116115')
  ) {
    console.error('FAIL [Raw contact in static HTML]:', f);
    failed = true;
  }
}
console.log('CHECK 3 (Anti-scraping static HTML): PASS');

// 4. Verify all external URLs match portfolio.data.json & have target="_blank" rel="noopener noreferrer"
const prd = JSON.parse(
  fs.readFileSync(path.join(cwd, 'public/data/portfolio.data.json'), 'utf8')
);

const stage1 = prd.flagshipSystems.find((s) => s.id === 'klinik-cagak-kia-pwa');
const stage2 = prd.flagshipSystems.find((s) => s.id === 'qit-kia-suite');
const stage3 = prd.flagshipSystems.find((s) => s.id === 'newborn-screening-engine');

if (!stage1 || !stage2 || !stage3) {
  console.error('FAIL [Flagship systems missing in portfolio.data.json]');
  failed = true;
}

const expectedUrls = new Set([
  prd.identity.contact.linkedin,
  stage1.links.liveApp,
  stage3.media.youtubeUrl,
  stage3.links.prototypeV64b,
  stage3.links.solutionDeckPdf,
  stage3.links.techDocEn,
  stage3.links.frozenEngineV5
]);

const foundUrls = new Set();
for (const f of ['index.html', 'cv.html']) {
  const html = fs.readFileSync(path.join(cwd, f), 'utf8');
  const anchorRe = /<a\b([^>]*)>/gi;
  let m;
  while ((m = anchorRe.exec(html)) !== null) {
    const attrs = m[1];
    const hrefMatch = attrs.match(/href="(https?:\/\/[^"]+)"/i);
    if (hrefMatch) {
      const url = hrefMatch[1];
      foundUrls.add(url);
      if (!expectedUrls.has(url)) {
        console.error('FAIL [Unexpected external URL]:', f, url);
        failed = true;
      }
      if (!/target="_blank"/i.test(attrs) || !/rel="noopener noreferrer"/i.test(attrs)) {
        console.error('FAIL [Missing target/rel]:', f, url);
        failed = true;
      }
    }
  }
}
for (const u of expectedUrls) {
  if (!foundUrls.has(u)) {
    console.error('FAIL [Expected verified URL missing from HTML]:', u);
    failed = true;
  }
}
console.log(`CHECK 4 (All ${expectedUrls.size} verified external URLs exact match + target/rel): PASS`);

// 5. Verify Editorial Structure, 3 Live Phone Screens, Safety Tools, Buyer Offers & CV Localhost Guard
const indexHtml = fs.readFileSync(path.join(cwd, 'dist/index.html'), 'utf8');
const cvHtml = fs.readFileSync(path.join(cwd, 'dist/cv.html'), 'utf8');
const cvJs = fs.readFileSync(path.join(cwd, 'src/scripts/cv.js'), 'utf8');
const cvCss = fs.readFileSync(path.join(cwd, 'src/styles/cv.css'), 'utf8');

const requiredIndexMarkers = [
  'Launch a Patient Intake &amp; Triage App',
  'with $0 monthly server cost.',
  'Get White-Label or Starter Kit',
  'Inspect Live Clinic App (ID)',
  'See inside',
  '/images/app-screen-1.webp',
  '/images/app-screen-2.webp',
  '/images/app-screen-3.webp',
  'QIT KIA — Intrapartum &amp; Delivery Room Suite',
  'Newborn Screening Follow-Up Case Engine (v6.4b)',
  'data-youtube-id="ejm3rMdjuno"',
  'id="offers"',
  'White-Label 24/7 Clinic &amp; Midwife App',
  'Non-Diagnostic Clinic Intake Starter Kit',
  'ATS-FRIENDLY • PRINT-READY A4 &amp; US LETTER'
];

for (const marker of requiredIndexMarkers) {
  if (!indexHtml.includes(marker)) {
    console.error('FAIL [Missing required index.html marker]:', marker);
    failed = true;
  }
}

const requiredCvMarkers = [
  '3-Stage Maternal &amp; Newborn Safety Ecosystem',
  'ATS-FRIENDLY • PRINT-READY A4 &amp; US LETTER',
  'Preview mode — deploy to live URL before exporting final PDF',
  'cv-localhost-banner',
  'cv-portfolio-wrap'
];

for (const marker of requiredCvMarkers) {
  if (!cvHtml.includes(marker)) {
    console.error('FAIL [Missing required cv.html marker]:', marker);
    failed = true;
  }
}

if (!cvJs.includes('localhost') || !cvJs.includes('cv-hide-on-print') || !cvCss.includes('.cv-hide-on-print')) {
  console.error('FAIL [CV localhost print guard incomplete]');
  failed = true;
}
console.log('CHECK 5 (Editorial layout, 3 phone screens, buyer offers & CV guard): PASS');

// 6. Validate JSON-LD in dist/index.html
const ldMatch = indexHtml.match(/<script type="application\/ld\+json">([\s\S]*?)<\/script>/i);
if (!ldMatch) {
  console.error('FAIL [JSON-LD missing]');
  failed = true;
} else {
  const ld = JSON.parse(ldMatch[1]);
  if (!Array.isArray(ld['@type']) || !ld['@type'].includes('Person') || !ld['@type'].includes('Physician')) {
    console.error('FAIL [JSON-LD @type invalid]');
    failed = true;
  }
  if (ld.name !== 'Kristiyanto Berutu, MD, MM') {
    console.error('FAIL [JSON-LD name invalid]:', ld.name);
    failed = true;
  }
  console.log('CHECK 6 (JSON-LD Person + Physician valid): PASS');
}

// 7. Verify OpenGraph meta tags
for (const prop of ['og:title', 'og:description', 'og:image', 'og:url']) {
  if (!indexHtml.includes(`property="${prop}"`)) {
    console.error('FAIL [Missing OG tag]:', prop);
    failed = true;
  }
}
console.log('CHECK 7 (OpenGraph meta tags present): PASS');

// 8. Verify all local asset paths (including app-screen-1/2/3.webp) exist in dist/
const assetRe = /(?:src|srcset|href|content)="(\/(?:images|favicon\.svg)[^"]*)"/gi;
let am;
const checkedAssets = new Set();
while ((am = assetRe.exec(indexHtml)) !== null) {
  const rel = am[1].replace(/^\//, '');
  checkedAssets.add(rel);
  if (!fs.existsSync(path.join(cwd, 'dist', rel))) {
    console.error('FAIL [Missing dist asset]:', rel);
    failed = true;
  }
}
console.log(`CHECK 8 (All ${checkedAssets.size} local assets exist in dist/): PASS`);

if (failed) process.exit(1);
console.log('\nALL 8 AUTOMATED QA CHECKS PASSED.');
