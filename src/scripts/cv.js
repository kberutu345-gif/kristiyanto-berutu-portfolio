const EMAIL_PARTS = ['kberutu345', 'gmail.com'];

function isLocalPreviewHost(hostname) {
  return hostname === 'localhost' || hostname === '127.0.0.1' || hostname === '::1';
}

function hydrateCvLinks() {
  const email = `${EMAIL_PARTS[0]}@${EMAIL_PARTS[1]}`;
  const emailLink = document.getElementById('cv-email-link');
  if (emailLink) {
    emailLink.textContent = email;
    emailLink.setAttribute('href', `mailto:${email}`);
  }

  const portfolioLink = document.getElementById('cv-portfolio-link');
  const portfolioWrap = document.getElementById('cv-portfolio-wrap');
  const localhostBanner = document.getElementById('cv-localhost-banner');
  const origin = window.location.origin;
  const hostname = window.location.hostname;
  const isLocal = isLocalPreviewHost(hostname);

  if (isLocal) {
    if (localhostBanner) {
      localhostBanner.hidden = false;
    }
    if (portfolioWrap) {
      portfolioWrap.classList.add('cv-hide-on-print');
    }
  }

  if (portfolioLink && origin && origin !== 'null') {
    const displayHost = origin.replace(/^https?:\/\//, '');
    portfolioLink.textContent = displayHost;
    portfolioLink.setAttribute('href', `${origin}/`);
  }
}

function initPrintButton() {
  const printBtn = document.getElementById('print-cv-btn');
  if (!printBtn) return;
  printBtn.addEventListener('click', () => {
    window.print();
  });
}

document.addEventListener('DOMContentLoaded', () => {
  hydrateCvLinks();
  initPrintButton();
});
