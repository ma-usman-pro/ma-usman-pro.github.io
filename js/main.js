'use strict';

// ── PAGE LOAD FADE 
window.addEventListener('load', () => {
  document.body.style.opacity = '1';
});

// ── DYNAMIC FOOTER YEAR
const yearEl = document.getElementById('currentYear');
if (yearEl) {
  yearEl.textContent = new Date().getFullYear();
}

// ── CURSOR (only on non-touch devices)
const isTouch = window.matchMedia('(hover: none), (pointer: coarse)').matches;

if (!isTouch && !window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
  const cursor = document.getElementById('cursor');
  const trail  = document.getElementById('cursorTrail');
  let trailX = 0, trailY = 0;
  let cursorX = 0, cursorY = 0;
  let isMoving = false;

  document.addEventListener('mousemove', e => {
    cursorX = e.clientX;
    cursorY = e.clientY;
    
    // Throttle cursor updates with requestAnimationFrame for performance
    if (!isMoving) {
      isMoving = true;
      requestAnimationFrame(() => {
        cursor.style.left = cursorX + 'px';
        cursor.style.top  = cursorY + 'px';
        isMoving = false;
      });
    }
  });

  function animateTrail() {
    trailX += (cursorX - trailX) * 0.18;
    trailY += (cursorY - trailY) * 0.18;
    trail.style.left = trailX + 'px';
    trail.style.top  = trailY + 'px';
    requestAnimationFrame(animateTrail);
  }
  animateTrail();

  document.addEventListener('mouseleave', () => {
    cursor.style.opacity = '0';
    trail.style.opacity  = '0';
  });
  document.addEventListener('mouseenter', () => {
    cursor.style.opacity = '1';
    trail.style.opacity  = '0.4';
  });
}

// ── NAVBAR SCROLL
const nav = document.getElementById('nav');
window.addEventListener('scroll', () => {
  nav.classList.toggle('scrolled', window.scrollY > 60);
}, { passive: true });


// ── MOBILE NAV
const hamburger  = document.getElementById('hamburger');
const mobileNav  = document.getElementById('mobileNav');
const mobileLinks = document.querySelectorAll('.mobile-link');

hamburger.addEventListener('click', () => {
  const isOpen = hamburger.classList.toggle('open');
  mobileNav.classList.toggle('open');
  hamburger.setAttribute('aria-expanded', isOpen);
  mobileNav.setAttribute('aria-hidden', !isOpen);
  document.body.style.overflow = isOpen ? 'hidden' : '';
});

mobileLinks.forEach(link => {
  link.addEventListener('click', () => {
    hamburger.classList.remove('open');
    mobileNav.classList.remove('open');
    hamburger.setAttribute('aria-expanded', 'false');
    mobileNav.setAttribute('aria-hidden', 'true');
    document.body.style.overflow = '';
  });
});


// ── SCROLL REVEAL OBSERVER
const revealEls = document.querySelectorAll(
  '.skill-card, .project-card, .about-left, .about-right, .reveal-up, .reveal-fade'
);
const observer = new IntersectionObserver(entries => {
  entries.forEach(entry => {
    if (entry.isIntersecting) {
      entry.target.classList.add('visible');
      observer.unobserve(entry.target);
    }
  });
}, { threshold: 0.12, rootMargin: '0px 0px -60px 0px' });
revealEls.forEach(el => observer.observe(el));


// ── COUNTER ANIMATION
function animateCounter(el) {
  const target   = parseInt(el.getAttribute('data-target'), 10);
  const duration = 1500;
  const step     = target / (duration / 16);
  let current    = 0;

  const update = () => {
    current += step;
    if (current >= target) { el.textContent = target; return; }
    el.textContent = Math.floor(current);
    requestAnimationFrame(update);
  };
  update();
}

const statNums = document.querySelectorAll('.stat-num-counter');
const counterObserver = new IntersectionObserver(entries => {
  entries.forEach(entry => {
    if (entry.isIntersecting) {
      animateCounter(entry.target);
      counterObserver.unobserve(entry.target);
    }
  });
}, { threshold: 0.5 });
statNums.forEach(el => counterObserver.observe(el));


// ── ACTIVE NAV LINK SPY (Updated for Accessibility)
const sections = document.querySelectorAll('section[id]');
const navLinks  = document.querySelectorAll('.nav-link, .mobile-link');
const spyObserver = new IntersectionObserver(entries => {
  entries.forEach(entry => {
    if (entry.isIntersecting) {
      navLinks.forEach(link => {
        const isActive = link.getAttribute('href') === '#' + entry.target.id;
        link.classList.toggle('active', isActive);
        
        // Accessibility attribute for active state
        if (isActive) {
          link.setAttribute('aria-current', 'page');
        } else {
          link.removeAttribute('aria-current');
        }
      });
    }
  });
}, { threshold: 0.4 });
sections.forEach(s => spyObserver.observe(s));


// ── CONTACT FORM 
const FORMSPREE_ID = 'mzdkklnk'; 

const contactForm = document.getElementById('contactForm');
const formStatus  = document.getElementById('formStatus');

contactForm.addEventListener('submit', async e => {
  e.preventDefault();
  const btn = contactForm.querySelector('button[type="submit"]');
  btn.textContent = 'Sending…';
  btn.disabled = true;
  formStatus.style.color = '';

  if (FORMSPREE_ID === 'YOUR_FORM_ID') {
    await new Promise(r => setTimeout(r, 800));
    formStatus.textContent = '⚠ Set your Formspree ID in main.js to enable real email sending.';
    btn.textContent = 'Send Message ✦';
    btn.disabled = false;
    return;
  }

  try {
    const data = new FormData(contactForm);
    const res  = await fetch(`https://formspree.io/f/${FORMSPREE_ID}`, { 
      method:  'POST',
      body:    data,
      headers: { 'Accept': 'application/json' }
    });

    if (res.ok) {
      formStatus.textContent = '✦ Message sent! I\'ll be in touch soon.';
      contactForm.reset();
    } else {
      formStatus.style.color = 'var(--accent-hot)';
      formStatus.textContent = '✦ Something went wrong. Please try emailing me directly.';
    }
  } catch {
    formStatus.style.color = 'var(--accent-hot)';
    formStatus.textContent = '✦ Network error. Please email me directly.';
  }

  btn.textContent = 'Send Message ✦';
  btn.disabled = false;
  setTimeout(() => { formStatus.textContent = ''; formStatus.style.color = ''; }, 6000);
});


// ── SMOOTH ANCHOR LINKS
document.querySelectorAll('a[href^="#"]').forEach(link => {
  link.addEventListener('click', e => {
    const target = document.querySelector(link.getAttribute('href'));
    if (target) {
      e.preventDefault();
      target.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }
  });
});


// ── TILT EFFECT ON CARDS (desktop only)
if (!isTouch && !window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
  document.querySelectorAll('.project-card').forEach(card => {
    card.addEventListener('mousemove', e => {
      const rect = card.getBoundingClientRect();
      const x = (e.clientX - rect.left) / rect.width  - 0.5;
      const y = (e.clientY - rect.top)  / rect.height - 0.5;
      card.style.transform = `translateY(-3px) rotateX(${-y * 4}deg) rotateY(${x * 4}deg)`;
      card.style.transition = 'transform 0.05s ease';
    });
    card.addEventListener('mouseleave', () => {
      card.style.transform = '';
      card.style.transition = 'transform 0.4s ease, border-color 0.3s, box-shadow 0.3s, background 0.3s';
    });
  });
}