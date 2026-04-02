const revealItems = document.querySelectorAll('.reveal');
const observer = new IntersectionObserver(
  (entries) => {
    entries.forEach((entry) => {
      if (entry.isIntersecting) {
        entry.target.classList.add('in-view');
      }
    });
  },
  {
    threshold: 0.15,
    rootMargin: '0px 0px -40px 0px'
  }
);

let revealCounter = 0;
revealItems.forEach((item) => {
  item.style.transitionDelay = `${revealCounter * 70}ms`;
  revealCounter += 1;
  observer.observe(item);
});

function getIconUrl(item) {
  const hostRaw = item.site || item.url;
  if (!hostRaw) {
    return '';
  }

  let hostname = hostRaw;
  try {
    if (hostRaw.includes('http')) {
      hostname = new URL(hostRaw).hostname;
    }
  } catch (error) {
    hostname = hostRaw;
  }

  hostname = hostname.replace(/^www\./, '');
  return `https://www.google.com/s2/favicons?domain=${hostname}&sz=64`;
}

function createIconElement(item) {
  const icon = getIconUrl(item);
  const link = document.createElement('a');
  link.className = 'icon-link';
  link.href = item.url || '#';
  link.title = item.name;
  link.setAttribute('aria-label', item.name);

  if (item.url && item.url.startsWith('http')) {
    link.target = '_blank';
    link.rel = 'noopener noreferrer';
  }

  const img = document.createElement('img');
  img.src = icon;
  img.alt = `${item.name} icon`;
  img.loading = 'lazy';
  link.appendChild(img);
  return link;
}

(function renderFooterIcons() {
  const content = window.SITE_CONTENT || {};
  const socialContainer = document.querySelector("[data-links='social']");
  const donationContainer = document.querySelector("[data-links='donations']");
  const copyright = document.querySelector("[data-content='site.copyright']");

  const socials = (content.links && content.links.social) || [];
  const donations = (content.links && content.links.donations) || [];

  if (socialContainer) {
    socialContainer.innerHTML = '';
    socials.forEach((item) => socialContainer.appendChild(createIconElement(item)));
  }

  if (donationContainer) {
    donationContainer.innerHTML = '';
    donations.forEach((item) => donationContainer.appendChild(createIconElement(item)));
  }

  if (copyright && content.site && content.site.copyright) {
    copyright.textContent = content.site.copyright;
  }
})();

// Replace with your GA4 Measurement ID, for example: G-ABC123XYZ9
const GA4_MEASUREMENT_ID = 'G-XXXXXXXXXX';

function initAnalytics() {
  if (!GA4_MEASUREMENT_ID || GA4_MEASUREMENT_ID === 'G-XXXXXXXXXX') {
    return;
  }

  window.dataLayer = window.dataLayer || [];
  function gtag() {
    window.dataLayer.push(arguments);
  }

  window.gtag = gtag;

  const script = document.createElement('script');
  script.async = true;
  script.src = `https://www.googletagmanager.com/gtag/js?id=${GA4_MEASUREMENT_ID}`;
  document.head.appendChild(script);

  gtag('js', new Date());
  gtag('config', GA4_MEASUREMENT_ID);
}

function trackEvent(eventName, params) {
  if (typeof window.gtag === 'function') {
    window.gtag('event', eventName, params || {});
  }
}

initAnalytics();

document.querySelectorAll('a[href^="tel:"]').forEach((node) => {
  node.addEventListener('click', () => {
    trackEvent('click_to_call', {
      event_category: 'engagement',
      event_label: node.getAttribute('href')
    });
  });
});

document.querySelectorAll('form[data-track="booking-form"]').forEach((form) => {
  form.addEventListener('submit', () => {
    trackEvent('booking_form_submit', {
      event_category: 'lead',
      event_label: window.location.pathname
    });
  });
});

document.querySelectorAll('a[data-track="calendar-booking"]').forEach((node) => {
  node.addEventListener('click', () => {
    trackEvent('calendar_booking_click', {
      event_category: 'lead',
      event_label: node.getAttribute('href')
    });
  });
});

function setResult(id, text) {
  const node = document.getElementById(id);
  if (node) {
    node.textContent = text;
  }
}

const needSmogButton = document.getElementById('need-smog-submit');
if (needSmogButton) {
  needSmogButton.addEventListener('click', () => {
    const renewal = document.getElementById('tool-renewal')?.value;
    const transfer = document.getElementById('tool-transfer')?.value;
    const outState = document.getElementById('tool-outstate')?.value;

    let message = 'Check your DMV notice for final requirement details.';
    if (transfer === 'yes' || outState === 'yes' || renewal === 'yes') {
      message = 'You likely need a smog check. Bring your registration notice and complete a test before registration deadlines.';
    } else if (renewal === 'no' && transfer === 'no' && outState === 'no') {
      message = 'You may not need an immediate smog test, but verify with your DMV renewal notice and BAR rules before skipping.';
    }

    setResult('need-smog-result', message);
    trackEvent('tool_need_smog_used', { event_category: 'tool', event_label: message });
  });
}

const passCheckButton = document.getElementById('pass-check-submit');
if (passCheckButton) {
  passCheckButton.addEventListener('click', () => {
    const cel = document.getElementById('tool-cel')?.value;
    const monitors = document.getElementById('tool-monitors')?.value;
    const leaks = document.getElementById('tool-leaks')?.value;
    const mods = document.getElementById('tool-mods')?.value;

    let score = 0;
    if (cel === 'no') score += 1;
    if (monitors === 'yes') score += 1;
    if (leaks === 'no') score += 1;
    if (mods === 'compliant') score += 1;

    let message = 'High risk of failing. Fix issues first and review the failed-smog guide.';
    if (score >= 3) message = 'Good chance to pass if your vehicle remains stable and ready at test time.';
    if (score === 4) message = 'Great readiness. Bring your paperwork and proceed with booking.';

    setResult('pass-check-result', message);
    trackEvent('tool_pass_check_used', { event_category: 'tool', event_label: `score_${score}` });
  });
}

const catCheckButton = document.getElementById('cat-check-submit');
if (catCheckButton) {
  catCheckButton.addEventListener('click', () => {
    const eo = document.getElementById('tool-eo')?.value.trim();
    const warranty = document.getElementById('tool-warranty')?.value;
    const install = document.getElementById('tool-install')?.value;

    let message = 'Verify fitment and EO status using the CARB catalyst database before installation.';
    if (!eo) {
      message = 'Missing EO number. High compliance risk in California. Confirm legal part before smog test.';
    } else if (warranty === 'yes' && install === 'yes') {
      message = 'Lower risk. Confirm your EO number in the CARB database and keep documentation in the vehicle file.';
    }

    setResult('cat-check-result', message);
    trackEvent('tool_cat_check_used', { event_category: 'tool', event_label: eo ? 'eo_entered' : 'eo_missing' });
  });
}

const decisionButton = document.getElementById('decision-tree-submit');
if (decisionButton) {
  decisionButton.addEventListener('click', () => {
    const failed = document.getElementById('tool-failed')?.value;
    const budget = document.getElementById('tool-budget')?.value;
    const dispute = document.getElementById('tool-dispute')?.value;

    let message = 'Start with the smog guide and book your first inspection.';
    if (failed === 'yes' && dispute === 'yes') {
      message = 'Use the Referee Program path first to review your dispute and official next steps.';
    } else if (failed === 'yes' && budget === 'no') {
      message = 'Review CAP and repair cost waiver options before approving major repairs.';
    } else if (failed === 'yes') {
      message = 'Follow the failed-smog workflow: diagnose, repair, monitor readiness, and retest.';
    }

    setResult('decision-tree-result', message);
    trackEvent('tool_failed_tree_used', { event_category: 'tool', event_label: message });
  });
}
