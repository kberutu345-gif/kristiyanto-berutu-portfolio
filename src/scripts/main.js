// Optional Web3Forms / Formspree endpoint. Leave empty for zero-cost mailto: + 1-click copy fallback.
const CONTACT_FORM_ENDPOINT = '';

// Contact details assembled strictly at runtime (zero raw email/phone in static HTML).
const EMAIL_PARTS = ['kberutu345', 'gmail.com'];
const WA_PARTS = ['62', '813', '6411', '6115'];

function getEmailAddress() {
  return `${EMAIL_PARTS[0]}@${EMAIL_PARTS[1]}`;
}

function getWhatsAppFormatted() {
  return `+${WA_PARTS[0]} ${WA_PARTS[1]}-${WA_PARTS[2]}-${WA_PARTS[3]}`;
}

function getWhatsAppUrl() {
  return `https://wa.me/${WA_PARTS.join('')}`;
}

async function copyText(text) {
  if (navigator.clipboard && window.isSecureContext) {
    try {
      await navigator.clipboard.writeText(text);
      return true;
    } catch {
      // Fallback below
    }
  }
  const ta = document.createElement('textarea');
  ta.value = text;
  ta.setAttribute('readonly', '');
  ta.style.position = 'fixed';
  ta.style.opacity = '0';
  document.body.appendChild(ta);
  ta.select();
  let ok = false;
  try {
    ok = document.execCommand('copy');
  } catch {
    ok = false;
  }
  document.body.removeChild(ta);
  return ok;
}

function syncDynamicOriginMeta() {
  const origin = window.location.origin;
  if (!origin || origin === 'null') return;

  const canonical = document.getElementById('canonical-link');
  const ogUrl = document.getElementById('og-url-meta');
  const ogImg = document.getElementById('og-image-meta');
  const twImg = document.getElementById('twitter-image-meta');

  if (canonical) canonical.setAttribute('href', `${origin}/`);
  if (ogUrl) ogUrl.setAttribute('content', `${origin}/`);
  if (ogImg) ogImg.setAttribute('content', `${origin}/images/og-clinical-corridor.jpg`);
  if (twImg) twImg.setAttribute('content', `${origin}/images/og-clinical-corridor.jpg`);
}

function initMobileMenu() {
  const toggleBtn = document.getElementById('mobile-menu-toggle');
  const drawer = document.getElementById('mobile-nav-drawer');
  const openIcon = document.getElementById('menu-icon-open');
  const closeIcon = document.getElementById('menu-icon-close');
  if (!toggleBtn || !drawer) return;

  function setMenuState(isOpen) {
    drawer.hidden = !isOpen;
    toggleBtn.setAttribute('aria-expanded', String(isOpen));
    if (openIcon) openIcon.classList.toggle('hidden', isOpen);
    if (closeIcon) closeIcon.classList.toggle('hidden', !isOpen);
  }

  toggleBtn.addEventListener('click', () => {
    const isExpanded = toggleBtn.getAttribute('aria-expanded') === 'true';
    setMenuState(!isExpanded);
  });

  drawer.querySelectorAll('.mobile-nav-link').forEach((link) => {
    link.addEventListener('click', () => setMenuState(false));
  });

  document.addEventListener('keydown', (event) => {
    if (event.key === 'Escape' && !drawer.hidden) {
      setMenuState(false);
      toggleBtn.focus();
    }
  });
}

function initLiteYouTubeFacade() {
  const facade = document.getElementById('yt-facade-newborn');
  const triggerBtn = document.getElementById('watch-demo-btn');
  if (!facade) return;

  const videoId = facade.getAttribute('data-youtube-id');
  if (!videoId) return;

  function mountIframe() {
    if (facade.dataset.loaded === 'true') {
      facade.scrollIntoView({ behavior: 'smooth', block: 'center' });
      return;
    }
    facade.dataset.loaded = 'true';

    const iframe = document.createElement('iframe');
    iframe.src = `https://www.youtube-nocookie.com/embed/${encodeURIComponent(videoId)}?autoplay=1&rel=0`;
    iframe.title = 'Newborn Screening Follow-Up Case Engine (v6.4b) 3-Minute Demo';
    iframe.width = '560';
    iframe.height = '315';
    iframe.className = 'h-full w-full border-0';
    iframe.allow = 'accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture';
    iframe.allowFullscreen = true;
    iframe.referrerPolicy = 'strict-origin-when-cross-origin';

    facade.replaceChildren(iframe);
    facade.removeAttribute('role');
    facade.removeAttribute('tabindex');
  }

  facade.addEventListener('click', mountIframe);
  facade.addEventListener('keydown', (event) => {
    if (event.key === 'Enter' || event.key === ' ') {
      event.preventDefault();
      mountIframe();
    }
  });

  if (triggerBtn) {
    triggerBtn.addEventListener('click', mountIframe);
  }
}

function initTrackPreselect() {
  const trackSelect = document.getElementById('field-track');
  if (!trackSelect) return;

  document.querySelectorAll('[data-select-track]').forEach((trigger) => {
    trigger.addEventListener('click', () => {
      const value = trigger.getAttribute('data-select-track');
      if (value) {
        trackSelect.value = value;
      }
    });
  });
}

function initContactActions() {
  const copyEmailBtn = document.getElementById('copy-email-btn');
  const copyEmailLabel = document.getElementById('copy-email-label');
  const emailToast = document.getElementById('email-toast');

  if (copyEmailBtn && copyEmailLabel && emailToast) {
    let toastTimer = null;
    copyEmailBtn.addEventListener('click', async () => {
      const email = getEmailAddress();
      const ok = await copyText(email);
      copyEmailLabel.textContent = email;
      emailToast.textContent = ok ? 'Copied!' : 'Shown';
      emailToast.setAttribute('data-visible', 'true');

      if (toastTimer) window.clearTimeout(toastTimer);
      toastTimer = window.setTimeout(() => {
        emailToast.setAttribute('data-visible', 'false');
      }, 2400);
    });
  }

  const revealWaBtn = document.getElementById('reveal-wa-btn');
  const revealWaLabel = document.getElementById('reveal-wa-label');
  const revealWaHint = document.getElementById('reveal-wa-hint');

  if (revealWaBtn && revealWaLabel && revealWaHint) {
    revealWaBtn.addEventListener('click', () => {
      const isRevealed = revealWaBtn.getAttribute('data-revealed') === 'true';
      if (!isRevealed) {
        revealWaBtn.setAttribute('data-revealed', 'true');
        revealWaLabel.textContent = getWhatsAppFormatted();
        revealWaHint.textContent = 'Open WhatsApp ↗';
        revealWaBtn.setAttribute('aria-label', `Open WhatsApp chat with ${getWhatsAppFormatted()}`);
        return;
      }
      window.open(getWhatsAppUrl(), '_blank', 'noopener,noreferrer');
    });
  }
}

function initCollaborationForm() {
  const form = document.getElementById('collaboration-form');
  const feedback = document.getElementById('form-feedback');
  const feedbackText = document.getElementById('form-feedback-text');
  const fallbackActions = document.getElementById('form-fallback-actions');
  const copyInquiryBtn = document.getElementById('copy-inquiry-btn');
  const openMailtoBtn = document.getElementById('open-mailto-btn');
  const submitBtn = document.getElementById('form-submit-btn');

  if (!form || !feedback || !feedbackText || !fallbackActions || !copyInquiryBtn || !openMailtoBtn || !submitBtn) {
    return;
  }

  let latestInquiryPlainText = '';

  function showFeedback(message, { isError = false, showFallback = false, mailtoHref = '#' } = {}) {
    feedback.hidden = false;
    feedback.classList.toggle('border-amber-600/35', isError);
    feedback.classList.toggle('bg-amber-50', isError);
    feedback.classList.toggle('text-amber-950', isError);
    feedback.classList.toggle('border-emerald-clinical/30', !isError);
    feedback.classList.toggle('bg-emerald-soft', !isError);
    feedback.classList.toggle('text-ink', !isError);
    feedbackText.textContent = message;
    fallbackActions.hidden = !showFallback;
    if (showFallback) {
      openMailtoBtn.setAttribute('href', mailtoHref);
    }
  }

  copyInquiryBtn.addEventListener('click', async () => {
    if (!latestInquiryPlainText) return;
    const ok = await copyText(latestInquiryPlainText);
    const original = copyInquiryBtn.textContent;
    copyInquiryBtn.textContent = ok ? 'Inquiry Copied!' : 'Copy Failed';
    window.setTimeout(() => {
      copyInquiryBtn.textContent = original;
    }, 2200);
  });

  form.addEventListener('submit', async (event) => {
    event.preventDefault();

    const data = new FormData(form);
    if (String(data.get('_gotcha') || '').trim() !== '') {
      form.reset();
      return;
    }

    const name = String(data.get('name') || '').trim();
    const organization = String(data.get('organization') || '').trim();
    const track = String(data.get('track') || 'White-Label 24/7 Clinic & Midwife PWA (Indonesia)').trim();
    const message = String(data.get('message') || '').trim();

    if (!name || !organization || !message) {
      showFeedback('Please fill in Name, Clinic / Agency, and Brief Scope before sending.', {
        isError: true,
        showFallback: false
      });
      return;
    }

    const email = getEmailAddress();
    const subject = `[Async Brief] ${track} — ${organization}`;
    const bodyLines = [
      `Name: ${name}`,
      `Clinic / Agency: ${organization}`,
      `Offer / Track: ${track}`,
      '',
      'Written Brief:',
      message
    ];
    const bodyText = bodyLines.join('\n');
    latestInquiryPlainText = `To: ${email}\nSubject: ${subject}\n\n${bodyText}`;
    const mailtoHref = `mailto:${email}?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(bodyText)}`;

    if (CONTACT_FORM_ENDPOINT) {
      submitBtn.disabled = true;
      submitBtn.textContent = 'Sending...';
      try {
        const res = await fetch(CONTACT_FORM_ENDPOINT, {
          method: 'POST',
          headers: { 'Content-Type': 'application/json', Accept: 'application/json' },
          body: JSON.stringify({ name, organization, track, message })
        });
        if (res.ok) {
          form.reset();
          showFeedback('Thank you. Your async written brief has been sent.', {
            isError: false,
            showFallback: false
          });
          submitBtn.disabled = false;
          submitBtn.textContent = 'Send Written Brief';
          return;
        }
      } catch {
        // Fall through cleanly to mailto + copy fallback
      }
      submitBtn.disabled = false;
      submitBtn.textContent = 'Send Written Brief';
    }

    showFeedback(
      `Your email draft to ${email} is ready. If your mail app did not open automatically, use "Open Email Draft" or "1-Click Copy Inquiry Text" below.`,
      { isError: false, showFallback: true, mailtoHref }
    );

    window.location.href = mailtoHref;
  });
}

document.addEventListener('DOMContentLoaded', () => {
  syncDynamicOriginMeta();
  initMobileMenu();
  initLiteYouTubeFacade();
  initTrackPreselect();
  initContactActions();
  initCollaborationForm();
});
