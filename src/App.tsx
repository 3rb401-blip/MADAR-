
@import url('https://fonts.googleapis.com/css2?family=Cairo:wght@400;500;600;700;800;900&family=Cinzel:wght@400;500;600;700;800&display=swap');

:root,
html[data-theme="dark"] {
  color-scheme: dark;
  --gold: #c9a45c;
  --gold-light: #e6c989;
  --page: #101010;
  --surface: #181818;
  --surface-2: #201e19;
  --surface-3: #25231e;
  --header: #111111;
  --text: #f5f2eb;
  --text-soft: #d5d1c8;
  --muted: #a7a39a;
  --border: rgba(201, 164, 92, .22);
  --border-strong: rgba(201, 164, 92, .4);
  --input: #101010;
  --shadow: 0 15px 45px rgba(0,0,0,.28);
  font-family: 'Cairo', sans-serif;
  color: var(--text);
  background: var(--page);
  font-synthesis: none;
  text-rendering: optimizeLegibility;
}

html[data-theme="light"] {
  color-scheme: light;
  --gold: #98702e;
  --gold-light: #76551f;
  --page: #f5f3ee;
  --surface: #ffffff;
  --surface-2: #eeebe3;
  --surface-3: #e7e2d7;
  --header: #fffefa;
  --text: #25231f;
  --text-soft: #514c43;
  --muted: #777166;
  --border: rgba(133, 99, 42, .22);
  --border-strong: rgba(133, 99, 42, .42);
  --input: #fff;
  --shadow: 0 15px 40px rgba(48, 39, 22, .09);
}

* {
  box-sizing: border-box;
}

html {
  scroll-behavior: smooth;
}

body {
  margin: 0;
  min-width: 320px;
  min-height: 100vh;
  background: var(--page);
  color: var(--text);
}

button,
input,
select,
textarea {
  font: inherit;
}

button {
  cursor: pointer;
}

a {
  color: inherit;
  text-decoration: none;
}

.madar-app {
  width: 100%;
  min-height: 100vh;
  overflow: hidden;
  background: var(--page);
  color: var(--text);
  transition: background .25s, color .25s;
}

.madar-app[lang="en"] {
  font-family: Arial, Helvetica, sans-serif;
}

.madar-app[lang="en"] h1,
.madar-app[lang="en"] h2,
.madar-app[lang="en"] h3,
.madar-app[lang="en"] h4,
.madar-app[lang="en"] .eyebrow,
.madar-app[lang="en"] .brand-text strong,
.madar-app[lang="en"] .brand-text small,
.madar-app[lang="en"] .catalog-page-brand,
.madar-app[lang="en"] .decoration-caption {
  font-family: 'Cinzel', Georgia, serif;
}

.madar-app[lang="en"] p,
.madar-app[lang="en"] input,
.madar-app[lang="en"] button,
.madar-app[lang="en"] select,
.madar-app[lang="en"] textarea {
  font-family: Arial, Helvetica, sans-serif;
}

.madar-app[lang="ar"] {
  font-family: 'Cairo', sans-serif;
}

.madar-app[lang="ar"] p,
.madar-app[lang="ar"] input,
.madar-app[lang="ar"] button,
.madar-app[lang="ar"] select,
.madar-app[lang="ar"] textarea {
  font-family: 'Cairo', sans-serif;
}

/* Announcement */

.announcement {
  min-height: 34px;
  display: flex;
  align-items: center;
  justify-content: center;
  gap: 9px;
  padding: 7px 15px;
  background: var(--gold);
  color: #17130c;
  font-size: 11px;
  font-weight: 700;
}

/* Header */

.header {
  position: relative;
  z-index: 10;
  background: var(--header);
  border-bottom: 1px solid var(--border);
}

.header-inner {
  max-width: 1320px;
  min-height: 86px;
  margin: auto;
  padding: 12px 35px;
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 22px;
}

/* Legacy brand styles */

.brand {
  display: inline-flex;
  align-items: center;
  gap: 11px;
  flex-shrink: 0;
}

.brand-symbol {
  width: 43px;
  height: 43px;
  display: grid;
  place-items: center;
  color: var(--gold);
  border: 1px solid var(--gold);
}

.brand-text {
  display: flex;
  flex-direction: column;
  line-height: 1.3;
}

.brand-text strong {
  font-family: 'Cinzel', Georgia, serif;
  font-size: 23px;
  letter-spacing: 3px;
  color: var(--gold-light);
}

.brand-text small {
  font-family: 'Cinzel', Georgia, serif;
  font-size: 9px;
  color: var(--muted);
  letter-spacing: 1px;
}

.navigation {
  display: flex;
  align-items: center;
  gap: 25px;
}

.navigation button,
.footer-column button {
  border: 0;
  background: transparent;
  color: var(--text-soft);
  font-size: 13px;
  transition: color .2s;
}

.navigation button:hover,
.footer-column button:hover {
  color: var(--gold-light);
}

.header-actions {
  display: flex !important;
  align-items: center;
  justify-content: center;
  flex-shrink: 0;
  gap: 8px;
  visibility: visible !important;
}

.language-button,
.login-button,
.register-button,
.theme-button {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  gap: 7px;
  min-height: 40px;
  padding: 0 12px;
  border-radius: 4px;
  font-size: 11px;
  font-weight: 700;
  white-space: nowrap;
}

.language-button,
.login-button,
.theme-button {
  color: var(--text);
  background: transparent;
  border: 1px solid var(--border-strong);
}

.theme-button svg {
  color: var(--gold);
}

.register-button {
  background: var(--gold);
  color: #17130c;
  border: 1px solid var(--gold);
}

.register-button:hover,
.primary-button:hover {
  filter: brightness(1.08);
}

.mobile-menu-button {
  display: none;
  color: var(--gold);
  background: transparent;
  border: 0;
}

/* Hero */

.hero {
  min-height: 620px;
  position: relative;
  display: flex;
  align-items: center;
  isolation: isolate;
  overflow: hidden;
  background: #080808 !important;
  color: #fff !important;
}

/* Panoramic slideshow background */

.hero-background {
  position: absolute !important;
  inset: 0 !important;
  z-index: -2 !important;
  overflow: hidden;
  background: #080808;
}

.hero-slide {
  position: absolute;
  inset: 0;
  background-size: cover;
  background-position: center;
  background-repeat: no-repeat;
  opacity: 0;
  transform: scale(1.045);
  transition:
    opacity 1.15s ease,
    transform 7s ease;
  will-change: opacity, transform;
}

.hero-slide.active {
  opacity: 1;
  transform: scale(1);
}

.hero-background::after {
  content: "";
  position: absolute;
  inset: 0;
  z-index: 1;
  background:
    linear-gradient(
      90deg,
      rgba(0,0,0,.22) 0%,
      rgba(0,0,0,.40) 35%,
      rgba(0,0,0,.76) 68%,
      rgba(0,0,0,.90) 100%
    ),
    linear-gradient(
      0deg,
      rgba(0,0,0,.50),
      rgba(0,0,0,.08)
    );
  pointer-events: none;
}

.hero::before {
  content: "";
  position: absolute;
  inset: 0;
  z-index: -1;
  pointer-events: none;
  background:
    radial-gradient(
      ellipse at 15% 50%,
      transparent 0%,
      rgba(0,0,0,.12) 55%,
      rgba(0,0,0,.48) 100%
    );
}

.hero-content {
  width: 100%;
  max-width: 1320px;
  margin: auto;
  padding: 90px 55px 115px;
  position: relative;
  z-index: 2;
}

.hero-label {
  display: inline-flex;
  align-items: center;
  gap: 9px;
  color: var(--gold-light);
  font-size: 12px;
  margin-bottom: 24px;
}

.gold-dot {
  width: 7px;
  height: 7px;
  background: var(--gold);
  border-radius: 50%;
}

.hero h1 {
  font-size: clamp(42px,6vw,78px);
  line-height: 1.35;
  font-weight: 800;
  margin: 0;
  max-width: 650px;
  color: #fff !important;
  text-shadow: 0 3px 25px rgba(0,0,0,.55);
}

.hero h1 span {
  color: var(--gold-light);
}

.hero-description {
  max-width: 500px;
  color: rgba(255,255,255,.82) !important;
  line-height: 2.1;
  font-size: 14px;
  margin: 22px 0 30px;
}

.hero-buttons {
  display: flex;
  flex-wrap: wrap;
  gap: 12px;
}

.primary-button,
.secondary-button {
  min-height: 48px;
  padding: 0 23px;
  display: inline-flex;
  justify-content: center;
  align-items: center;
  gap: 13px;
  font-size: 13px;
  font-weight: 700;
  transition: .25s;
}

.primary-button {
  background: var(--gold);
  color: #17130c;
  border: 1px solid var(--gold);
}

.secondary-button {
  background: transparent;
  color: inherit;
  border: 1px solid var(--gold);
}

.secondary-button:hover {
  background: rgba(201,164,92,.1);
}

.hero-note {
  display: flex;
  align-items: center;
  gap: 9px;
  color: #bcb6aa;
  margin-top: 30px;
  font-size: 11px;
}

.hero-note svg {
  color: var(--gold);
}

.hero-decoration {
  display: none !important;
}

.hero-bottom {
  position: absolute;
  bottom: 25px;
  inset-inline-end: 55px;
  display: flex;
  align-items: center;
  gap: 12px;
  color: #9b9487;
  font-size: 10px;
  z-index: 3;
}

.hero-line {
  width: 65px;
  height: 1px;
  background: var(--gold);
}

/* Hero slider controls */

.hero-slider-controls {
  position: absolute;
  bottom: 24px;
  inset-inline-start: 55px;
  z-index: 4;
  display: flex;
  align-items: center;
  gap: 10px;
}

.hero-slider-arrow {
  width: 36px;
  height: 36px;
  border: 1px solid rgba(255,255,255,.35);
  border-radius: 50%;
  background: rgba(0,0,0,.16);
  color: white;
  display: inline-flex;
  align-items: center;
  justify-content: center;
  backdrop-filter: blur(8px);
  cursor: pointer;
  transition: .25s ease;
}

.hero-slider-arrow:hover {
  border-color: var(--gold);
  color: var(--gold);
  background: rgba(0,0,0,.35);
}

.hero-slider-arrow svg {
  width: 16px;
  height: 16px;
}

.hero-slider-dots {
  display: flex;
  align-items: center;
  gap: 7px;
}

.hero-slider-dot {
  width: 7px;
  height: 7px;
  padding: 0;
  border: 0;
  border-radius: 50%;
  background: rgba(255,255,255,.45);
  cursor: pointer;
  transition:
    width .25s ease,
    background .25s ease;
}

.hero-slider-dot.active {
  width: 22px;
  background: var(--gold);
  border-radius: 9px;
}

/* Search */

.search-section {
  max-width: 1050px;
  margin: -42px auto 0;
  position: relative;
  z-index: 3;
  background: var(--surface);
  border: 1px solid var(--border);
  padding: 25px 30px;
  box-shadow: var(--shadow);
}

.search-heading {
  margin-bottom: 14px;
}

.search-heading span {
  color: var(--gold);
  font-size: 11px;
}

.search-heading h2 {
  margin: 3px 0 0;
  font-size: 19px;
}

.search-box {
  display: flex;
  align-items: center;
  gap: 12px;
  min-height: 58px;
  padding: 7px 12px;
  background: var(--input);
  border: 1px solid var(--border-strong);
  color: var(--gold);
}

.search-box input {
  flex: 1;
  min-width: 0;
  color: var(--text);
  background: transparent;
  outline: none;
  border: 0;
  font-size: 13px;
}

.search-box input::placeholder {
  color: var(--muted);
}

.search-button {
  padding: 10px 25px;
  background: var(--gold);
  color: #17130c;
  border: 0;
  font-weight: 800;
  font-size: 12px;
}

.clear-search {
  border: 0;
  background: transparent;
  color: var(--muted);
}

/* Sections */

.section {
  max-width: 1320px;
  margin: auto;
  padding: 100px 45px;
}

.section-heading {
  display: flex;
  justify-content: space-between;
  align-items: end;
  gap: 20px;
  margin-bottom: 40px;
}

.eyebrow {
  display: block;
  color: var(--gold);
  letter-spacing: 3px;
  font-size: 10px;
  font-weight: 700;
  margin-bottom: 12px;
}

.section-heading h2 {
  font-size: clamp(25px,3vw,37px);
  margin: 0;
  font-weight: 800;
}

.section-heading p {
  color: var(--muted);
  font-size: 13px;
  line-height: 2;
  margin: 10px 0 0;
}

.text-link {
  display: inline-flex;
  align-items: center;
  gap: 8px;
  color: var(--gold-light);
  background: transparent;
  border: 0;
  font-size: 12px;
  white-space: nowrap;
}

/* Category cards */

.category-grid {
  display: grid;
  grid-template-columns: repeat(3,minmax(0,1fr));
  gap: 20px;
}

.category-card {
  text-align: start;
  padding: 0;
  background: var(--surface);
  border: 1px solid var(--border);
  color: var(--text);
  transition: transform .25s,border-color .25s;
  overflow: hidden;
}

.category-card:hover {
  transform: translateY(-5px);
  border-color: var(--gold);
}

.category-visual {
  height: 170px;
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  gap: 12px;
  background:
    radial-gradient(ellipse at 50% 40%,rgba(201,164,92,.18),transparent 70%),
    repeating-linear-gradient(130deg,var(--surface-2),var(--surface-2) 3px,var(--surface-3) 4px);
  color: var(--gold);
}

.category-visual span {
  font-size: 48px;
}

.category-visual small {
  letter-spacing: 3px;
  color: var(--muted);
  font-size: 10px;
}

.category-card:first-child .category-visual {
  background-image:
    linear-gradient(rgba(0,0,0,.15), rgba(0,0,0,.35)),
    url("https://site.cdnfile.io/www.zahranmarbles.com/e6bcad46479f0582cad22b10980f0182.webp");
  background-size: cover;
  background-position: center;
}

.category-info {
  display: flex;
  justify-content: space-between;
  align-items: center;
  padding: 17px 20px;
}

.category-info h3 {
  margin: 0;
  font-size: 17px;
}

.category-info p {
  color: var(--muted);
  font-size: 11px;
  margin: 5px 0 0;
}

.category-info svg {
  color: var(--gold);
}

.empty-search {
  padding: 30px;
  text-align: center;
  color: var(--muted);
}

.empty-search button {
  display: block;
  margin: 12px auto;
  color: var(--gold);
  background: transparent;
  border: 0;
}

/* Suppliers */

.suppliers-section {
  background: var(--surface-2);
  border-block: 1px solid var(--border);
}

.supplier-grid {
  display: grid;
  grid-template-columns: repeat(3,minmax(0,1fr));
  gap: 20px;
}

.supplier-card {
  padding: 32px 25px;
  background: var(--surface);
  border: 1px solid var(--border);
  transition: border-color .2s;
}

.supplier-card:hover {
  border-color: var(--gold);
}

.supplier-icon,
.feature-icon {
  width: 55px;
  height: 55px;
  display: grid;
  place-items: center;
  color: var(--gold);
  background: rgba(201,164,92,.1);
  border: 1px solid var(--border);
}

.supplier-card h3 {
  margin: 22px 0 8px;
  font-size: 18px;
}

.supplier-card p {
  color: var(--muted);
  font-size: 12px;
  line-height: 2;
  min-height: 45px;
}

.supplier-link {
  display: inline-flex;
  align-items: center;
  gap: 10px;
  margin-top: 15px;
  color: var(--gold-light);
  border: 0;
  background: transparent;
  font-size: 12px;
}

/* Features */

.centered-heading {
  justify-content: center;
  text-align: center;
}

.features-grid {
  display: grid;
  grid-template-columns: repeat(3,minmax(0,1fr));
  gap: 25px;
}

.feature-card {
  padding: 28px;
  border: 1px solid var(--border);
  background: var(--surface);
}

.feature-card h3 {
  font-size: 17px;
  margin: 20px 0 8px;
}

.feature-card p {
  color: var(--muted);
  font-size: 12px;
  line-height: 2;
  margin: 0;
}

/* Join section */

.join-section {
  position: relative;
  overflow: hidden;
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 30px;
  padding: 65px max(7%,calc((100% - 1200px)/2));
  background:
    radial-gradient(ellipse at 75% 50%,rgba(201,164,92,.17),transparent 55%),
    var(--surface-2);
  border-block: 1px solid var(--border);
}

.join-content {
  max-width: 700px;
  position: relative;
  z-index: 1;
}

.join-content h2 {
  font-size: clamp(25px,3vw,38px);
  margin: 0 0 12px;
}

.join-content p {
  color: var(--muted);
  font-size: 13px;
  line-height: 2;
  max-width: 620px;
}

.join-content .primary-button {
  margin-top: 15px;
}

.join-decoration {
  color: rgba(201,164,92,.55);
}

/* Footer */

.footer {
  background: var(--header);
  padding: 55px max(5%,calc((100% - 1250px)/2)) 20px;
  border-top: 1px solid var(--border);
}

.footer-main {
  display: grid;
  grid-template-columns: 2fr 1fr 1fr;
  gap: 40px;
  padding-bottom: 45px;
}

.footer-brand p {
  max-width: 340px;
  color: var(--muted);
  font-size: 12px;
  line-height: 2;
}

.footer-column {
  display: flex;
  flex-direction: column;
  align-items: flex-start;
  gap: 12px;
}

.footer-column h4 {
  color: var(--gold-light);
  margin: 0 0 10px;
  font-size: 14px;
}

.footer-column button {
  padding: 0;
}

.footer-bottom {
  padding-top: 20px;
  border-top: 1px solid var(--border);
  display: flex;
  justify-content: space-between;
  gap: 15px;
  color: var(--muted);
  font-size: 10px;
}

/* Separate catalog page */

.catalog-page {
  min-height: 70vh;
  background: var(--page);
}

.catalog-page-top {
  max-width: 1320px;
  margin: auto;
  padding: 24px 5% 0;
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 15px;
}

.catalog-back-button {
  display: inline-flex;
  align-items: center;
  gap: 8px;
  border: 1px solid var(--border-strong);
  border-radius: 5px;
  padding: 9px 14px;
  color: var(--text);
  background: var(--surface);
}

.catalog-page-brand {
  color: var(--gold);
  font-family: 'Cinzel',serif;
  letter-spacing: 2px;
  font-size: 12px;
}

/* Stone catalog */

.stone-catalog {
  width: 100%;
  padding: 55px 5%;
  color: var(--text);
  background:
    radial-gradient(ellipse at 50% 0%,rgba(181,137,54,.10),transparent 55%),
    var(--page);
}

.catalog-heading {
  max-width: 760px;
  margin: 0 auto 34px;
  text-align: center;
}

.catalog-eyebrow {
  color: var(--gold);
  font-size: 12px;
  letter-spacing: 3px;
  font-weight: 700;
}

.catalog-heading h2 {
  margin: 12px 0;
  color: var(--gold-light);
  font-size: clamp(28px,4vw,44px);
  font-weight: 800;
}

.catalog-heading p {
  color: var(--muted);
  line-height: 1.9;
  font-size: 15px;
}

.catalog-filters {
  display: grid;
  grid-template-columns: minmax(220px,2fr) 1fr 1fr;
  gap: 12px;
  max-width: 1050px;
  margin: 0 auto 22px;
}

.catalog-search,
.catalog-filters select {
  min-width: 0;
  min-height: 50px;
  padding: 0 16px;
  display: flex;
  align-items: center;
  gap: 10px;
  border: 1px solid var(--border-strong);
  border-radius: 10px;
  background: var(--surface);
  color: var(--text);
}

.catalog-search svg {
  flex-shrink: 0;
  color: var(--gold);
}

.catalog-search input {
  width: 100%;
  min-width: 0;
  border: 0;
  outline: 0;
  background: transparent;
  color: var(--text);
  font: inherit;
}

.catalog-search input::placeholder {
  color: var(--muted);
}

.catalog-filters select {
  width: 100%;
  font: inherit;
  cursor: pointer;
}

.catalog-filters select:focus,
.catalog-search:focus-within {
  border-color: var(--gold);
  outline: 1px solid var(--border);
}

.catalog-results {
  max-width: 1050px;
  margin: 0 auto 18px;
  color: var(--gold);
  font-size: 13px;
}

.catalog-results span {
  display: inline-flex;
  align-items: center;
  gap: 8px;
}

.stone-grid {
  display: grid;
  grid-template-columns: repeat(3,minmax(0,1fr));
  gap: 22px;
  max-width: 1250px;
  margin: 0 auto;
}

.stone-card {
  min-width: 0;
  overflow: hidden;
  border: 1px solid var(--border);
  border-radius: 14px;
  background: var(--surface);
  transition: transform .3s,border-color .3s;
}

.stone-card:hover {
  transform: translateY(-5px);
  border-color: var(--border-strong);
}

.stone-card-image {
  position: relative;
  height: 220px;
  overflow: hidden;
  background: var(--surface-2);
}

.stone-card-image img {
  width: 100%;
  height: 100%;
  display: block;
  object-fit: cover;
  transition: transform .5s;
}

.stone-card:hover .stone-card-image img {
  transform: scale(1.05);
}

.stone-image-placeholder {
  width: 100%;
  height: 100%;
  display: grid;
  place-items: center;
  color: var(--gold);
  background:
    radial-gradient(circle,rgba(201,164,92,.14),transparent 65%),
    var(--surface-2);
}

.stone-category-tag {
  position: absolute;
  top: 13px;
  inset-inline-start: 13px;
  padding: 6px 12px;
  border: 1px solid var(--border-strong);
  border-radius: 30px;
  background: var(--page);
  color: var(--gold-light);
  font-size: 11px;
}

.stone-card-content {
  padding: 19px;
}

.stone-card-content h3 {
  margin: 0 0 5px;
  color: var(--gold-light);
  font-size: 21px;
}

.stone-english {
  margin: 0 0 17px;
  color: var(--muted);
  font-size: 13px;
}

.stone-detail {
  display: flex;
  align-items: center;
  gap: 8px;
  margin: 10px 0;
  color: var(--text-soft);
  font-size: 13px;
}

.stone-detail svg {
  flex-shrink: 0;
  color: var(--gold);
}

.stone-description {
  color: var(--muted);
  font-size: 13px;
  line-height: 1.8;
}

.stone-card-footer {
  margin-top: 17px;
  padding-top: 13px;
  border-top: 1px solid var(--border);
  color: var(--gold);
  font-size: 12px;
}

.catalog-status {
  padding: 35px 15px;
  text-align: center;
  color: var(--gold);
}

/* Authentication modal */

.madar-auth-overlay {
  position: fixed;
  inset: 0;
  z-index: 9999;
  display: flex;
  align-items: center;
  justify-content: center;
  padding: 18px;
  background: rgba(0,0,0,.72);
  backdrop-filter: blur(8px);
  overflow-y: auto;
}

.madar-auth-modal {
  position: relative;
  width: min(100%,470px);
  max-height: calc(100vh - 36px);
  overflow-y: auto;
  padding: 34px 28px 25px;
  border: 1px solid var(--border-strong);
  border-radius: 19px;
  background: var(--surface);
  color: var(--text);
  box-shadow: 0 25px 90px rgba(0,0,0,.3);
}

.madar-auth-close {
  position: absolute;
  top: 15px;
  inset-inline-start: 15px;
  display: grid;
  place-items: center;
  width: 36px;
  height: 36px;
  border: 1px solid var(--border);
  border-radius: 50%;
  background: transparent;
  color: var(--text);
  cursor: pointer;
}

.madar-auth-brand {
  color: var(--gold-light);
  text-align: center;
  font-family: 'Cinzel',serif;
  font-size: 27px;
  font-weight: 800;
  letter-spacing: 5px;
}

.madar-auth-subtitle {
  margin: 2px 0 22px;
  color: var(--gold);
  text-align: center;
  font-size: 12px;
}

.madar-auth-modal h2 {
  margin: 0;
  color: var(--text);
  text-align: center;
  font-size: 24px;
}

.madar-auth-description {
  margin: 9px 0 22px;
  color: var(--muted);
  text-align: center;
  font-size: 13px;
  line-height: 1.8;
}

.madar-auth-tabs {
  display: grid;
  grid-template-columns: 1fr 1fr;
  gap: 7px;
  padding: 5px;
  margin-bottom: 20px;
  border-radius: 11px;
  background: var(--surface-2);
}

.madar-auth-tabs button {
  min-height: 42px;
  border: 0;
  border-radius: 8px;
  background: transparent;
  color: var(--text-soft);
  cursor: pointer;
}

.madar-auth-tabs button.active {
  background: var(--gold);
  color: #17130b;
  font-weight: 700;
}

.madar-auth-form {
  display: grid;
  gap: 15px;
}

.madar-auth-form > label {
  display: grid;
  gap: 8px;
  color: var(--text);
  font-size: 13px;
}

.madar-auth-form input:not([type="checkbox"]) {
  box-sizing: border-box;
  width: 100%;
  min-height: 46px;
  padding: 0 13px;
  border: 1px solid var(--border);
  border-radius: 9px;
  outline: none;
  background: var(--input);
  color: var(--text);
  font: inherit;
  text-align: start;
}

.madar-auth-form input:focus {
  border-color: var(--gold);
  box-shadow: 0 0 0 3px rgba(198,161,91,.12);
}

.madar-password-wrap {
  position: relative;
}

.madar-password-wrap input {
  padding-inline-end: 47px !important;
}

.madar-password-wrap button {
  position: absolute;
  top: 50%;
  inset-inline-end: 9px;
  display: grid;
  place-items: center;
  transform: translateY(-50%);
  border: 0;
  background: transparent;
  color: var(--gold);
  cursor: pointer;
}

.madar-account-options {
  min-width: 0;
  padding: 13px;
  border: 1px solid var(--border);
  border-radius: 10px;
}

.madar-account-options legend {
  padding: 0 7px;
  color: var(--text);
  font-size: 13px;
}

.madar-account-grid {
  display: grid;
  grid-template-columns: 1fr 1fr;
  gap: 9px;
}

.madar-account-grid label {
  display: flex;
  align-items: center;
  gap: 8px;
  min-height: 39px;
  padding: 0 9px;
  border: 1px solid var(--border);
  border-radius: 8px;
  color: var(--text-soft);
  font-size: 13px;
  cursor: pointer;
}

.madar-account-grid label.selected {
  border-color: var(--gold);
  background: rgba(198,161,91,.12);
  color: var(--gold-light);
}

.madar-account-grid input {
  accent-color: var(--gold);
}

.madar-forgot-password {
  justify-self: start;
  border: 0;
  background: transparent;
  color: var(--gold-light);
  cursor: pointer;
  font: inherit;
  font-size: 12px;
}

.madar-auth-error,
.madar-auth-success {
  padding: 11px 12px;
  border-radius: 8px;
  font-size: 13px;
  line-height: 1.7;
}

.madar-auth-error {
  border: 1px solid rgba(225,90,90,.35);
  background: rgba(225,70,70,.1);
  color: #c83d3d;
}

.madar-auth-success {
  border: 1px solid rgba(91,190,132,.35);
  background: rgba(91,190,132,.1);
  color: #21834a;
}

.madar-auth-submit {
  display: flex;
  align-items: center;
  justify-content: center;
  gap: 9px;
  min-height: 48px;
  margin-top: 3px;
  border: 0;
  border-radius: 9px;
  background: linear-gradient(110deg,#d2b16d,#a9823e);
  color: #17130b;
  font: inherit;
  font-weight: 800;
  cursor: pointer;
}

.madar-auth-submit:disabled,
.madar-auth-close:disabled {
  opacity: .6;
  cursor: not-allowed;
}

.madar-auth-spinner {
  animation: madar-auth-spin 1s linear infinite;
}

@keyframes madar-auth-spin {
  to {
    transform: rotate(360deg);
  }
}

.madar-auth-terms {
  margin: 17px 0 0;
  color: var(--muted);
  text-align: center;
  font-size: 11px;
  line-height: 1.7;
}

.madar-auth-modal[lang="en"] {
  direction: ltr;
  text-align: left;
  font-family: Arial, Helvetica, sans-serif;
}

.madar-auth-modal[lang="ar"] {
  direction: rtl;
  text-align: right;
  font-family: 'Cairo', sans-serif;
}

.madar-auth-modal[lang="en"] input,
.madar-auth-modal[lang="en"] button,
.madar-auth-modal[lang="en"] label {
  font-family: Arial, Helvetica, sans-serif;
}

/* =========================================
   MADAR — FINAL BRAND LOCKUP
   Logo + Text / RTL + LTR
========================================= */

.header .brand,
.footer .brand {
  display: inline-flex;
  align-items: center;
  justify-content: flex-start;
  min-width: 0;
  flex-shrink: 0;
  text-decoration: none;
}

.brand-lockup {
  display: inline-flex;
  flex-direction: row;
  align-items: center;
  justify-content: flex-start;
  gap: 12px;
  min-width: 0;
  max-width: 100%;
  white-space: nowrap;
}

.brand-logo {
  display: block !important;
  width: 122px !important;
  height: 54px !important;
  max-width: 100%;
  object-fit: contain !important;
  object-position: center;
  flex: 0 0 auto;
  margin: 0;
}

.brand-copy {
  display: flex;
  flex-direction: column;
  align-items: flex-start;
  justify-content: center;
  gap: 3px;
  min-width: 0;
  line-height: 1.35;
  text-align: start;
}

.brand-copy strong {
  display: block;
  margin: 0;
  color: var(--text);
  font-family: 'Cinzel', Georgia, serif;
  font-size: 15px;
  font-weight: 700;
  line-height: 1.35;
  letter-spacing: 1.3px;
}

.brand-arabic-name {
  display: block;
  color: var(--text-soft);
  font-family: 'Cairo', sans-serif;
  font-size: 10px;
  line-height: 1.35;
  font-weight: 600;
}

.brand-copy small {
  display: block;
  margin: 0;
  color: var(--gold);
  font-family: 'Cinzel', Georgia, serif;
  font-size: 9px;
  font-weight: 500;
  line-height: 1.5;
  letter-spacing: 1px;
}

.brand-ar,
.brand-lockup.brand-ar {
  direction: rtl;
}

.brand-ar .brand-copy {
  align-items: flex-start;
  text-align: right;
}

.brand-en,
.brand-lockup.brand-en {
  direction: ltr;
}

.brand-en .brand-copy {
  align-items: flex-start;
  text-align: left;
}

.brand-en .brand-copy strong,
.brand-en .brand-copy small {
  font-family: 'Cinzel', Georgia, serif;
}

.header .brand {
  margin: 0;
}

.header .brand-lockup {
  gap: 10px;
}

.header .brand-logo {
  width: 122px !important;
  height: 54px !important;
}

.footer-brand .brand {
  margin-bottom: 14px;
}

.footer-brand .brand-lockup {
  gap: 11px;
}

.footer-brand .brand-logo {
  width: 118px !important;
  height: 52px !important;
}

/* Header actions */

.theme-button,
.language-button {
  display: inline-flex !important;
  align-items: center;
  justify-content: center;
  gap: 7px;
  min-height: 40px;
  padding: 0 12px;
  border: 1px solid var(--border);
  border-radius: 7px;
  background: var(--surface);
  color: var(--text);
  white-space: nowrap;
  visibility: visible !important;
  opacity: 1 !important;
  transition: .2s ease;
}

.theme-button:hover,
.language-button:hover {
  border-color: var(--gold);
  color: var(--gold-light);
  background: var(--surface-2);
}

.theme-button svg,
.language-button svg {
  flex-shrink: 0;
}

/* =========================================
   RESPONSIVE
========================================= */

@media (max-width: 1050px) {
  .navigation {
    gap: 14px;
  }

  .header-inner {
    padding: 12px 20px;
    gap: 14px;
  }

  .hero-decoration {
    inset-inline-start: 1%;
    transform: translateY(-50%) scale(.8);
  }

  .hero-content {
    padding-inline: 35px;
  }

  .header .brand-lockup {
    gap: 8px;
  }

  .header .brand-logo {
    width: 105px !important;
    height: 48px !important;
  }
}

@media (max-width: 760px) {
  .announcement {
    font-size: 10px;
  }

  .header-inner {
    min-height: 70px;
    padding: 10px 15px;
    gap: 7px;
  }

  .mobile-menu-button {
    display: inline-flex;
    align-items: center;
    justify-content: center;
    order: 3;
  }

  .header .brand {
    min-width: 0;
    margin: 0 !important;
  }

  .header .brand-lockup {
    gap: 6px;
  }

  .header .brand-logo {
    width: 79px !important;
    height: 40px !important;
  }

  .header .brand-copy {
    gap: 2px;
  }

  .header .brand-copy strong {
    font-size: 10px;
    letter-spacing: .7px;
  }

  .header .brand-copy .brand-arabic-name {
    font-size: 8px;
  }

  .header .brand-copy small {
    font-size: 6px;
    letter-spacing: .45px;
  }

  .navigation {
    display: none;
    position: absolute;
    top: 100%;
    inset-inline: 0;
    padding: 20px;
    background: var(--header);
    border-bottom: 1px solid var(--border);
    flex-direction: column;
    align-items: stretch;
    gap: 18px;
  }

  .navigation.open {
    display: flex;
  }

  .navigation button {
    text-align: start;
    padding: 5px;
  }

  .header-actions {
    gap: 5px;
  }

  .theme-button,
  .language-button {
    min-width: 36px;
    min-height: 36px;
    padding: 0 8px;
  }

  .theme-button span {
    display: none;
  }

  .login-button {
    display: none;
  }

  .register-button {
    min-height: 35px;
    padding: 0 9px;
    font-size: 10px;
  }

  .hero {
    min-height: 590px;
  }

  .hero-content {
    padding: 70px 22px 100px;
  }

  .hero h1 {
    font-size: 46px;
  }

  .hero-description {
    font-size: 12px;
    max-width: 380px;
  }

  .hero-slider-controls {
    inset-inline-start: 22px;
    bottom: 23px;
  }

  .hero-slider-arrow {
    width: 32px;
    height: 32px;
  }

  .hero-slider-dots {
    gap: 6px;
  }

  .hero-bottom {
    inset-inline-end: 22px;
  }

  .search-section {
    margin: -30px 15px 0;
    padding: 20px 15px;
  }

  .search-box {
    gap: 7px;
    padding: 6px;
  }

  .search-box input {
    font-size: 11px;
  }

  .search-button {
    padding: 10px 15px;
  }

  .section {
    padding: 65px 18px;
  }

  .section-heading {
    align-items: flex-start;
  }

  .section-heading h2 {
    font-size: 25px;
  }

  .section-heading p {
    font-size: 11px;
  }

  .category-grid {
    grid-template-columns: repeat(2,minmax(0,1fr));
    gap: 12px;
  }

  .category-visual {
    height: 125px;
  }

  .category-info {
    padding: 12px;
  }

  .category-info h3 {
    font-size: 14px;
  }

  .category-info p {
    font-size: 10px;
  }

  .supplier-grid,
  .features-grid {
    grid-template-columns: 1fr;
  }

  .supplier-card {
    padding: 23px;
  }

  .features-grid {
    gap: 12px;
  }

  .feature-card {
    padding: 22px;
  }

  .join-section {
    padding: 50px 22px;
  }

  .join-decoration {
    display: none;
  }

  .footer {
    padding: 40px 20px 20px;
  }

  .footer-main {
    grid-template-columns: 1fr 1fr;
    gap: 30px 20px;
  }

  .footer-brand {
    grid-column: 1/-1;
  }

  .footer-bottom {
    flex-direction: column;
    line-height: 2;
  }

  .stone-grid {
    grid-template-columns: repeat(2,minmax(0,1fr));
  }

  .catalog-filters {
    grid-template-columns: 1fr 1fr;
  }

  .catalog-search {
    grid-column: 1/-1;
  }

  .footer-brand .brand-logo {
    width: 108px !important;
    height: 47px !important;
  }
}

@media (max-width: 560px) {
  .stone-catalog {
    padding: 42px 16px;
  }

  .stone-grid {
    grid-template-columns: 1fr;
    gap: 16px;
  }

  .catalog-filters {
    grid-template-columns: 1fr;
  }

  .catalog-search {
    grid-column: auto;
  }

  .stone-card-image {
    height: 210px;
  }

  .catalog-page-top {
    padding: 18px 16px 0;
  }

  .catalog-page-brand {
    font-size: 10px;
    letter-spacing: 1px;
  }
}

@media (max-width: 480px) {
  .madar-auth-modal {
    padding: 30px 18px 22px;
  }

  .madar-account-grid {
    grid-template-columns: 1fr 1fr;
  }
}

@media (max-width: 380px) {
  .header-inner {
    padding: 10px 9px;
    gap: 5px;
  }

  .header .brand-lockup {
    gap: 4px;
  }

  .header .brand-logo {
    width: 68px !important;
    height: 36px !important;
  }

  .header .brand-copy strong {
    font-size: 8px;
    letter-spacing: .35px;
  }

  .header .brand-copy .brand-arabic-name {
    font-size: 7px;
  }

  .header .brand-copy small {
    font-size: 5.5px;
    letter-spacing: .25px;
  }

  .hero h1 {
    font-size: 39px;
  }

  .category-grid {
    gap: 9px;
  }
}

/* Light theme: cinematic hero remains readable */

html[data-theme="light"] .hero,
html[data-theme="light"] .hero h1,
html[data-theme="light"] .hero h2,
html[data-theme="light"] .hero p {
  color: #fff !important;
}

html[data-theme="light"] .hero {
  background-color: #080808 !important;
}

html[data-theme="light"] .hero-description {
  color: rgba(255,255,255,.82) !important;
}

html[data-theme="light"] .hero-note {
  color: #bcb6aa;
}

/* Accessibility */

@media (prefers-reduced-motion: reduce) {
  html {
    scroll-behavior: auto;
  }

  .hero-slide,
  .hero-slider-dot,
  .category-card,
  .stone-card {
    transition: none !important;
  }
}
