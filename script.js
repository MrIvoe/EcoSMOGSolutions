const navToggle = document.querySelector('.nav-toggle');
const nav = document.querySelector('nav');

// Replace with your real GA4 Measurement ID, for example: G-ABC123XYZ9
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

if (navToggle && nav) {
  navToggle.addEventListener('click', () => {
    nav.classList.toggle('open');
  });
}

const yearNode = document.querySelector('[data-year]');
if (yearNode) {
  yearNode.textContent = new Date().getFullYear();
}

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
