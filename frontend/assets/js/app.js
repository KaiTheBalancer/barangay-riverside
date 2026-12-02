const menuToggle = document.querySelector('.menu-toggle');
const primaryNav = document.querySelector('#primary-nav');

menuToggle?.addEventListener('click', () => {
  const isExpanded = menuToggle.getAttribute('aria-expanded') === 'true';
  menuToggle.setAttribute('aria-expanded', String(!isExpanded));
  primaryNav?.classList.toggle('is-open', !isExpanded);
});

primaryNav?.querySelectorAll('a').forEach((link) => {
  link.addEventListener('click', () => {
    primaryNav.classList.remove('is-open');
    menuToggle?.setAttribute('aria-expanded', 'false');
  });
});

const yearElement = document.querySelector('#current-year');
if (yearElement) {
  yearElement.textContent = String(new Date().getFullYear());
}

const mapElement = document.querySelector('#barangay-map');
const mapStatus = document.querySelector('#map-status');

if (mapElement instanceof HTMLElement) {
  if (window.L) {
    const referencePoint = [8.071943, 123.5368498];
    const map = window.L.map(mapElement, {
      scrollWheelZoom: false,
    }).setView(referencePoint, 15);

    window.L.tileLayer('https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png', {
      maxZoom: 19,
      attribution: '&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors',
    }).addTo(map);

    const pinIcon = window.L.divIcon({
      className: 'riverside-map-icon',
      html: '<span aria-hidden="true"></span>',
      iconSize: [24, 34],
      iconAnchor: [12, 32],
    });

    window.L.marker(referencePoint, {
      title: 'Riverside Elementary School, nearby map reference',
      alt: 'Nearby reference point: Riverside Elementary School',
      icon: pinIcon,
    })
      .addTo(map)
      .bindPopup('<strong>Riverside Elementary School</strong><br>Nearby landmark in Poblacion, Tambulig. This is not a verified Barangay Hall address.');

    map.on('tileerror', () => {
      if (mapStatus instanceof HTMLElement) {
        mapStatus.textContent = 'Map tiles could not be loaded. You can still open the location in OpenStreetMap.';
      }
    });

    requestAnimationFrame(() => map.invalidateSize());
  } else if (mapStatus instanceof HTMLElement) {
    const fallback = mapElement.querySelector('.map-fallback');
    if (fallback) {
      fallback.textContent = 'The interactive map could not be loaded. Use the OpenStreetMap link below to view the nearby reference point.';
    }
    mapStatus.textContent = 'The interactive map could not be loaded. Use the OpenStreetMap link to view the nearby reference point.';
  }
}

const feedbackForm = document.querySelector('#feedback-form');
const feedbackStatus = document.querySelector('#form-status');
const isGitHubPagesPreview = location.hostname.endsWith('.github.io');

if (isGitHubPagesPreview && feedbackForm instanceof HTMLFormElement && feedbackStatus instanceof HTMLElement) {
  const submitButton = feedbackForm.querySelector('button[type="submit"]');
  if (submitButton instanceof HTMLButtonElement) {
    submitButton.disabled = true;
    const buttonLabel = submitButton.querySelector('span');
    if (buttonLabel) {
      buttonLabel.textContent = 'Unavailable in preview';
    }
  }
  feedbackStatus.textContent = 'This GitHub Pages preview is static, so feedback submission is not available here.';
}

feedbackForm?.addEventListener('submit', async (event) => {
  event.preventDefault();
  if (!(feedbackForm instanceof HTMLFormElement) || !(feedbackStatus instanceof HTMLElement)) {
    return;
  }

  if (isGitHubPagesPreview) {
    feedbackStatus.textContent = 'This GitHub Pages preview is static, so feedback submission is not available here.';
    return;
  }

  const submitButton = feedbackForm.querySelector('button[type="submit"]');
  if (!(submitButton instanceof HTMLButtonElement)) {
    return;
  }

  const formData = new FormData(feedbackForm);
  const payload = Object.fromEntries(formData.entries());
  feedbackStatus.textContent = 'Sending your message…';
  feedbackStatus.classList.remove('is-error');
  submitButton.disabled = true;

  try {
    const response = await fetch('../backend/api/feedback.php', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', 'Accept': 'application/json' },
      body: JSON.stringify(payload),
    });
    const result = await response.json();

    if (!response.ok || !result.ok) {
      throw new Error(result.message || 'We could not send your message. Please try again.');
    }

    feedbackStatus.textContent = result.message;
    feedbackForm.reset();
  } catch (error) {
    feedbackStatus.textContent = error instanceof Error
      ? error.message
      : 'We could not send your message. Please try again.';
    feedbackStatus.classList.add('is-error');
  } finally {
    submitButton.disabled = false;
  }
});
