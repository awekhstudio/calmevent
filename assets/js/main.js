(() => {
  'use strict';

  const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  const header = document.querySelector('[data-header]');
  const menuButton = document.querySelector('.menu-toggle');
  const navigation = document.querySelector('[data-navigation]');
  const yearEl = document.querySelector('[data-current-year]');

  if (yearEl) {
    yearEl.textContent = String(new Date().getFullYear());
  }

  const updateHeader = () => {
    header?.classList.toggle('is-scrolled', window.scrollY > 8);
  };
  updateHeader();
  window.addEventListener('scroll', updateHeader, { passive: true });

  const closeMenu = ({ returnFocus = false } = {}) => {
    if (!menuButton || !navigation) return;
    const wasOpen = menuButton.getAttribute('aria-expanded') === 'true';
    menuButton.setAttribute('aria-expanded', 'false');
    navigation.classList.remove('is-open');
    if (returnFocus && wasOpen) menuButton.focus();
  };

  if (menuButton && navigation) {
    menuButton.addEventListener('click', () => {
      const isOpen = menuButton.getAttribute('aria-expanded') === 'true';
      menuButton.setAttribute('aria-expanded', String(!isOpen));
      navigation.classList.toggle('is-open', !isOpen);
    });

    navigation.addEventListener('click', event => {
      if (event.target.closest('a, button')) closeMenu();
    });

    document.addEventListener('keydown', event => {
      if (event.key === 'Escape') closeMenu({ returnFocus: true });
    });

    window.matchMedia('(min-width: 48rem)').addEventListener('change', event => {
      if (event.matches) closeMenu();
    });
  }

  // Smooth scrolling
  document.querySelectorAll('a[href^="#"]').forEach(link => {
    link.addEventListener('click', event => {
      const selector = link.getAttribute('href');
      if (!selector || selector === '#') return;
      const target = document.querySelector(selector);
      if (!target) return;
      event.preventDefault();
      closeMenu();
      target.scrollIntoView({ behavior: reduceMotion ? 'auto' : 'smooth', block: 'start' });
      history.pushState(null, '', selector);
    });
  });

  // Active nav highlight
  const navLinks = [...document.querySelectorAll('.primary-nav a[href^="#"]')];
  const sections = [...document.querySelectorAll('main > section[id]')];
  if ('IntersectionObserver' in window && navLinks.length && sections.length) {
    const observer = new IntersectionObserver(entries => {
      entries.forEach(entry => {
        if (!entry.isIntersecting) return;
        navLinks.forEach(link => link.removeAttribute('aria-current'));
        document.querySelector(`.primary-nav a[href="#${entry.target.id}"]`)?.setAttribute('aria-current', 'true');
      });
    }, { rootMargin: '-25% 0px -65% 0px' });

    sections.forEach(section => observer.observe(section));
  }

  // Program schedule filter & timezone switcher
  const typeButtons = [...document.querySelectorAll('[data-session-filter]')];
  const tzButtons = [...document.querySelectorAll('[data-tz]')];
  const sessions = [...document.querySelectorAll('.session-row')];
  const timeSlots = [...document.querySelectorAll('[data-local-time]')];
  const scheduleStatus = document.querySelector('#schedule-status');

  let activeType = 'all';
  let activeTz = 'local';

  const updateStatus = visibleCount => {
    if (!scheduleStatus) return;
    const tzLabel = activeTz === 'utc' ? 'UTC' : 'Bandung (UTC+7)';
    scheduleStatus.textContent = `Showing ${visibleCount} of ${sessions.length} sessions in ${tzLabel}.`;
  };

  typeButtons.forEach(button => {
    button.addEventListener('click', () => {
      activeType = button.dataset.sessionFilter || 'all';
      typeButtons.forEach(btn => btn.setAttribute('aria-pressed', String(btn === button)));
      let visibleCount = 0;
      sessions.forEach(row => {
        const match = activeType === 'all' || row.dataset.type === activeType;
        row.hidden = !match;
        if (match) visibleCount += 1;
      });
      updateStatus(visibleCount);
    });
  });

  tzButtons.forEach(button => {
    button.addEventListener('click', () => {
      activeTz = button.dataset.tz === 'utc' ? 'utc' : 'local';
      tzButtons.forEach(btn => btn.setAttribute('aria-pressed', String(btn === button)));
      timeSlots.forEach(el => {
        el.textContent = activeTz === 'utc' ? el.dataset.utcTime : el.dataset.localTime;
      });
      const visibleCount = sessions.filter(row => !row.hidden).length;
      updateStatus(visibleCount);
    });
  });

  // Download .ics calendar file
  const icsBtn = document.querySelector('[data-download-ics]');
  const icsStatus = document.querySelector('#ics-status');
  if (icsBtn && icsStatus) {
    icsBtn.addEventListener('click', () => {
      const icsContent = [
        'BEGIN:VCALENDAR',
        'VERSION:2.0',
        'PRODID:-//Quiet Web Gathering//CalmEvent//EN',
        'BEGIN:VEVENT',
        'UID:quiet-web-2026@example.com',
        'DTSTAMP:20260727T020000Z',
        'DTSTART:20261017T020000Z',
        'DTEND:20261017T100000Z',
        'SUMMARY:Quiet Web Gathering 2026',
        'LOCATION:Bandung Creative Hall & Live Stream',
        'DESCRIPTION:One-day gathering on calm software, semantic HTML, and humane design.',
        'END:VEVENT',
        'END:VCALENDAR'
      ].join('\r\n');

      const blob = new Blob([icsContent], { type: 'text/calendar;charset=utf-8' });
      const url = URL.createObjectURL(blob);
      const link = document.createElement('a');
      link.href = url;
      link.download = 'quiet-web-gathering-2026.ics';
      document.body.appendChild(link);
      link.click();
      link.remove();
      URL.revokeObjectURL(url);
      icsStatus.textContent = 'Calendar invite (.ics) downloaded.';
    });
  }

  document.querySelectorAll('[data-print]').forEach(button => {
    button.addEventListener('click', () => window.print());
  });
})();
