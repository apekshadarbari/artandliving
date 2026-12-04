// ── CLOUDFLARE WEB ANALYTICS (cookieless — no consent banner needed) ──
// One-time setup: sign in to Cloudflare (free) → Web Analytics → "Add a site" →
// enter apekshadarbari.com → copy the token → paste it below in place of
// PASTE_CLOUDFLARE_TOKEN. It stays inert (no tracking) until a real token is set.
(function () {
  var CF_TOKEN = '511802b794d1465fa2cfd59a5c23c4d1';
  if (CF_TOKEN === 'PASTE_CLOUDFLARE_TOKEN') return;
  var s = document.createElement('script');
  s.defer = true;
  s.src = 'https://static.cloudflareinsights.com/beacon.min.js';
  s.setAttribute('data-cf-beacon', JSON.stringify({ token: CF_TOKEN }));
  document.head.appendChild(s);
})();

// ── SHOP SWITCH ──
// The Squarespace shop is not public yet. Links to it are in the markup but hidden
// (li.shop-link). At go live, change SHOP_LIVE to true: one edit shows Shop and hides
// From the Studio in the menu and footer on every page. The address itself is written in each page's
// Shop link; if the subdomain is not connected, replace https://shop.apekshadarbari.com
// with the Squarespace address (search the site for "shop.apekshadarbari.com").
const SHOP_LIVE = true;
if (SHOP_LIVE) {
  document.querySelectorAll('li.shop-link').forEach(li => { li.style.display = ''; });
  // Shop takes the place of From the Studio in the menu and footer.
  document.querySelectorAll('li.studio-link').forEach(li => { li.style.display = 'none'; });
}

// Nav scroll behaviour
const nav = document.querySelector('nav');
const updateNav = () => nav?.classList.toggle('scrolled', window.scrollY > 40);
window.addEventListener('scroll', updateNav, { passive: true });
updateNav();

// Mobile hamburger
const hamburger = document.querySelector('.hamburger');
const navLinks = document.querySelector('.nav-links');

function setMobileMenu(open) {
  navLinks?.classList.toggle('open', open);
  // nav.scrolled applies backdrop-filter, which turns <nav> into a containing block for
  // position:fixed descendants — that traps the full-viewport menu overlay inside nav's
  // small header-height box instead of covering the screen. menu-open switches the blur
  // off for as long as the menu is open (see css/style.css, nav.menu-open).
  nav?.classList.toggle('menu-open', open);
  hamburger?.setAttribute('aria-expanded', String(open));
  const spans = hamburger?.querySelectorAll('span') ?? [];
  if (open) {
    spans[0].style.transform = 'rotate(45deg) translate(5px, 5px)';
    spans[1].style.opacity = '0';
    spans[2].style.transform = 'rotate(-45deg) translate(5px, -5px)';
  } else {
    spans[0].style.transform = '';
    spans[1].style.opacity = '';
    spans[2].style.transform = '';
  }
}

hamburger?.addEventListener('click', () => {
  setMobileMenu(!navLinks?.classList.contains('open'));
});

// hamburger is a <div role="button">, not a real <button> — divs don't fire click on
// Enter/Space the way native buttons do, so without this, keyboard/switch-control users
// can tab to the menu but can't actually open it.
hamburger?.addEventListener('keydown', (e) => {
  if (e.key === 'Enter' || e.key === ' ' || e.key === 'Spacebar') {
    e.preventDefault();
    setMobileMenu(!navLinks?.classList.contains('open'));
  }
});

// Close mobile nav on link click
document.querySelectorAll('.nav-links a').forEach(a => {
  a.addEventListener('click', () => setMobileMenu(false));
});

// Intersection Observer for fade-up
const observer = new IntersectionObserver((entries) => {
  entries.forEach(e => {
    if (e.isIntersecting) {
      e.target.classList.add('visible');
      observer.unobserve(e.target);
    }
  });
}, { threshold: 0.12 });

document.querySelectorAll('.fade-up').forEach(el => observer.observe(el));

// Email form (Flodesk embed placeholder)
document.querySelectorAll('.email-form').forEach(form => {
  form.addEventListener('submit', (e) => {
    e.preventDefault();
    const input = form.querySelector('input');
    if (input?.value) {
      form.innerHTML = '<p style="font-family: var(--font-display); font-style: italic; color: var(--teal); font-size: 1.1rem;">You\'re in. Talk soon. ✦</p>';
    }
  });
});

// Contact form (Netlify Forms; AJAX so we can show an inline confirmation).
// Posts to the form's own path so it works regardless of which host/URL the visitor is on.
const contactForm = document.querySelector('.contact-form');
contactForm?.addEventListener('submit', (e) => {
  e.preventDefault();
  const body = new URLSearchParams(new FormData(contactForm)).toString();
  fetch(window.location.pathname, {
    method: 'POST',
    headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
    body: body
  })
    .then((res) => {
      if (!res.ok) throw new Error('HTTP ' + res.status);
      contactForm.innerHTML = '<p style="font-family: var(--font-display); font-style: italic; color: var(--teal); font-size: 1.2rem; padding: 2rem 0;">Your message landed. I\'ll be in touch.</p>';
    })
    .catch(() => {
      contactForm.innerHTML = '<p style="font-family: var(--font-display); font-style: italic; color: var(--clay); font-size: 1.2rem; padding: 2rem 0;">Something went wrong sending this. Please email me directly at <a href="mailto:apeksha@apekshadarbari.com" style="color: var(--clay); text-decoration: underline;">apeksha@apekshadarbari.com</a> and I\'ll get right back to you.</p>';
    });
});

// ── MAILING LIST POPUP ──
// Two states, remembered per browser session (sessionStorage):
//   1. (no state)   → shown: small card in the bottom corner (never full-screen)
//   2. 'minimized'  → card was minimised: just the little tab button
// State persists across page loads within the same session, so a minimised
// visitor stays minimised as they browse.
(function () {
  const FLODESK_URL = 'https://apekshadarbari.myflodesk.com/vcpbvahwo6';
  const SESSION_KEY = 'mailPopupState'; // 'minimized'

  // Inject styles
  const style = document.createElement('style');
  style.textContent = `
    #mail-popup {
      position: fixed;
      bottom: 2rem;
      right: 2rem;
      z-index: 9999;
      width: 340px;
      max-width: calc(100vw - 2.5rem);
      max-height: calc(100vh - 4rem);
      overflow-y: auto;
      background: #f2e0d7;
      padding: 2rem;
      box-shadow: 0 8px 40px rgba(0,0,0,0.25);
      transform: translateY(20px);
      opacity: 0;
      pointer-events: none;
      transition: opacity 0.4s ease, transform 0.4s ease;
    }
    #mail-popup.visible {
      opacity: 1;
      transform: translateY(0);
      pointer-events: all;
    }
    @media (max-width: 480px) {
      #mail-popup { right: 1.25rem; bottom: 1.25rem; }
      #mail-tab { right: 1.25rem; bottom: 1.25rem; }
    }
    #mail-popup-eyebrow {
      font-family: 'Nunito Sans', sans-serif;
      font-size: 0.82rem;
      letter-spacing: 0.14em;
      text-transform: uppercase;
      color: #176572;
      margin-bottom: 0.75rem;
      display: block;
    }
    #mail-popup h3 {
      font-family: 'Playfair Display', Georgia, serif;
      font-weight: 400;
      font-size: 1.35rem;
      color: #35394c;
      line-height: 1.3;
      margin-bottom: 0.85rem;
    }
    #mail-popup p {
      font-family: 'Nunito Sans', sans-serif;
      font-size: 0.875rem;
      color: #6b6b6b;
      line-height: 1.65;
      margin-bottom: 1.5rem;
    }
    #mail-popup-cta {
      display: inline-block;
      background: #e57c5f;
      color: #fff;
      font-family: 'Nunito Sans', sans-serif;
      font-size: 0.78rem;
      letter-spacing: 0.1em;
      text-transform: uppercase;
      padding: 0.75rem 1.75rem;
      text-decoration: none;
      transition: background 0.2s ease;
      border: none;
      cursor: pointer;
    }
    #mail-popup-cta:hover { background: #d4694d; }
    #mail-popup-minimize {
      position: absolute;
      top: 0.75rem;
      right: 0.9rem;
      background: none;
      border: none;
      color: rgba(53,57,76,0.45);
      font-size: 1.2rem;
      cursor: pointer;
      line-height: 1;
      padding: 0.25rem;
      transition: color 0.2s ease;
    }
    #mail-popup-minimize:hover { color: #35394c; }
    #mail-tab {
      position: fixed;
      bottom: 2rem;
      right: 2rem;
      z-index: 9999;
      background: #e57c5f;
      color: #fff;
      font-family: 'Nunito Sans', sans-serif;
      font-size: 0.72rem;
      letter-spacing: 0.1em;
      text-transform: uppercase;
      padding: 0.6rem 1.1rem;
      cursor: pointer;
      display: flex;
      align-items: center;
      gap: 0.5rem;
      box-shadow: 0 4px 20px rgba(0,0,0,0.2);
      transform: translateY(8px);
      opacity: 0;
      pointer-events: none;
      transition: opacity 0.3s ease, transform 0.3s ease, background 0.2s ease;
    }
    #mail-tab.visible {
      opacity: 1;
      transform: translateY(0);
      pointer-events: all;
    }
    #mail-tab:hover { background: #d4694d; }
    #mail-tab svg { flex-shrink: 0; }
  `;
  document.head.appendChild(style);

  // Build small corner popup
  const popup = document.createElement('div');
  popup.id = 'mail-popup';
  popup.setAttribute('role', 'dialog');
  popup.setAttribute('aria-label', 'Join the circle');
  popup.innerHTML = `
    <button id="mail-popup-minimize" aria-label="Minimise">&#x2715;</button>
    <span id="mail-popup-eyebrow">Join the circle</span>
    <h3>Letters from<br>the studio (my newsletter).</h3>
    <p>Letters on my art, creativity, neurodivergence, what women carry, upcoming workshops, resources, and what we are building together. You'll only hear from me when there's something worth saying.</p>
    <a id="mail-popup-cta" href="${FLODESK_URL}" target="_blank" rel="noopener noreferrer">Join the circle</a>
  `;

  // Build minimised tab
  const tab = document.createElement('div');
  tab.id = 'mail-tab';
  tab.setAttribute('role', 'button');
  tab.setAttribute('aria-label', 'Open mailing list sign-up');
  tab.innerHTML = `
    <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><rect x="2" y="4" width="20" height="16" rx="2"/><path d="m2 7 10 7 10-7"/></svg>
    Join the circle
  `;

  document.body.appendChild(popup);
  document.body.appendChild(tab);

  function showPopup() {
    popup.classList.add('visible');
    tab.classList.remove('visible');
  }

  function minimisePopup() {
    popup.classList.remove('visible');
    tab.classList.add('visible');
    sessionStorage.setItem(SESSION_KEY, 'minimized');
  }

  // Restore whatever state the visitor left things at this session.
  const savedState = sessionStorage.getItem(SESSION_KEY);
  if (savedState === 'minimized') {
    setTimeout(() => tab.classList.add('visible'), 800);
  } else {
    setTimeout(showPopup, 3000);
  }

  document.getElementById('mail-popup-minimize').addEventListener('click', minimisePopup);
  tab.addEventListener('click', () => {
    sessionStorage.removeItem(SESSION_KEY);
    showPopup();
  });
})();
