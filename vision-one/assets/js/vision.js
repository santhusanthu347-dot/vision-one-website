/* ============================================================
   VISION ONE — shared site behaviour
   Header · mobile menu · reveal · counters · modal · carousel
   · success-story filter + case modal · industry explorer
   · form validation · floating contact · back to top
   ============================================================ */
(function () {
  'use strict';
  var reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  /* ---------- Header scroll state + back to top ---------- */
  var header = document.querySelector('.site-header');
  var backToTop = document.querySelector('.back-to-top');
  function onScroll() {
    if (header) header.classList.toggle('is-scrolled', window.scrollY > 32);
    if (backToTop) backToTop.classList.toggle('show', window.scrollY > 640);
  }
  window.addEventListener('scroll', onScroll, { passive: true });
  onScroll();
  if (backToTop) {
    backToTop.addEventListener('click', function () {
      window.scrollTo({ top: 0, behavior: reduceMotion ? 'auto' : 'smooth' });
    });
  }

  /* ---------- Mobile menu ---------- */
  var burger = document.querySelector('.hamburger');
  var menu = document.querySelector('.mobile-menu');
  function closeMenu() {
    if (!burger || !menu) return;
    burger.classList.remove('is-open');
    menu.classList.remove('is-open');
    burger.setAttribute('aria-expanded', 'false');
    document.body.style.overflow = '';
  }
  if (burger && menu) {
    burger.addEventListener('click', function () {
      var open = burger.classList.toggle('is-open');
      menu.classList.toggle('is-open', open);
      burger.setAttribute('aria-expanded', open ? 'true' : 'false');
      document.body.style.overflow = open ? 'hidden' : '';
    });
    menu.querySelectorAll('a, button').forEach(function (el) {
      el.addEventListener('click', closeMenu);
    });
  }

  /* ---------- Active nav link ---------- */
  (function () {
    var page = (window.location.pathname.split('/').pop() || 'index.html').toLowerCase();
    if (page === '') page = 'index.html';
    document.querySelectorAll('.nav-links a, .mobile-menu nav a').forEach(function (a) {
      var href = (a.getAttribute('href') || '').toLowerCase();
      if (href === page) a.classList.add('active');
    });
  })();

  /* ---------- Scroll reveal ---------- */
  var revealEls = document.querySelectorAll('.reveal');
  if ('IntersectionObserver' in window && revealEls.length && !reduceMotion) {
    var io = new IntersectionObserver(function (entries) {
      entries.forEach(function (e) {
        if (e.isIntersecting) { e.target.classList.add('is-visible'); io.unobserve(e.target); }
      });
    }, { threshold: 0.12, rootMargin: '0px 0px -50px 0px' });
    revealEls.forEach(function (el) { io.observe(el); });
  } else {
    revealEls.forEach(function (el) { el.classList.add('is-visible'); });
  }

  /* ---------- Animated counters ---------- */
  var counters = document.querySelectorAll('[data-count]');
  function runCounter(el) {
    var target = parseFloat(el.getAttribute('data-count'));
    var dur = 1500, start = null;
    function step(ts) {
      if (start === null) start = ts;
      var p = Math.min((ts - start) / dur, 1);
      var eased = 1 - Math.pow(1 - p, 3);
      el.textContent = Math.round(target * eased).toLocaleString('en-IN');
      if (p < 1) requestAnimationFrame(step);
      else el.textContent = target.toLocaleString('en-IN');
    }
    requestAnimationFrame(step);
  }
  if ('IntersectionObserver' in window && counters.length && !reduceMotion) {
    var cio = new IntersectionObserver(function (entries) {
      entries.forEach(function (e) {
        if (e.isIntersecting) { runCounter(e.target); cio.unobserve(e.target); }
      });
    }, { threshold: 0.6 });
    counters.forEach(function (el) { cio.observe(el); });
  } else {
    counters.forEach(function (el) { el.textContent = el.getAttribute('data-count'); });
  }

  /* ---------- Smooth in-page anchors ---------- */
  document.querySelectorAll('a[href^="#"]').forEach(function (a) {
    var href = a.getAttribute('href');
    if (!href || href.length < 2) return;
    a.addEventListener('click', function (e) {
      var t = document.querySelector(href);
      if (!t) return;
      e.preventDefault();
      var y = t.getBoundingClientRect().top + window.scrollY - 92;
      window.scrollTo({ top: y, behavior: reduceMotion ? 'auto' : 'smooth' });
    });
  });

  /* ---------- Current year ---------- */
  document.querySelectorAll('[data-year]').forEach(function (el) {
    el.textContent = new Date().getFullYear();
  });

  /* ---------- Graceful image fallback ---------- */
  document.querySelectorAll('img').forEach(function (img) {
    img.addEventListener('error', function () {
      var p = img.parentElement;
      img.style.display = 'none';
      if (p) p.style.background = 'linear-gradient(135deg, #0F1B33, #0A1326)';
    }, { once: true });
  });

  /* ---------- FAQ accordion ---------- */
  document.querySelectorAll('.faq-item').forEach(function (item) {
    var q = item.querySelector('.faq-q');
    var a = item.querySelector('.faq-a');
    if (!q || !a) return;
    q.setAttribute('aria-expanded', 'false');
    q.addEventListener('click', function () {
      var open = item.classList.contains('is-open');
      document.querySelectorAll('.faq-item.is-open').forEach(function (o) {
        if (o !== item) {
          o.classList.remove('is-open');
          o.querySelector('.faq-a').style.maxHeight = null;
          o.querySelector('.faq-q').setAttribute('aria-expanded', 'false');
        }
      });
      if (open) {
        item.classList.remove('is-open');
        a.style.maxHeight = null;
        q.setAttribute('aria-expanded', 'false');
      } else {
        item.classList.add('is-open');
        a.style.maxHeight = a.scrollHeight + 'px';
        q.setAttribute('aria-expanded', 'true');
      }
    });
  });

  /* ---------- Modal system ---------- */
  var lastFocus = null;
  function openModal(modal) {
    if (!modal) return;
    lastFocus = document.activeElement;
    modal.classList.add('is-open');
    document.body.classList.add('modal-open');
    var f = modal.querySelector('input, select, textarea, button');
    if (f) setTimeout(function () { f.focus(); }, 300);
  }
  function closeModal(modal) {
    if (!modal) return;
    modal.classList.remove('is-open');
    document.body.classList.remove('modal-open');
    if (lastFocus && lastFocus.focus) lastFocus.focus();
  }
  document.querySelectorAll('[data-modal-open]').forEach(function (btn) {
    btn.addEventListener('click', function (e) {
      var m = document.getElementById(btn.getAttribute('data-modal-open'));
      if (m) { e.preventDefault(); openModal(m); }
    });
  });
  document.querySelectorAll('.modal-overlay').forEach(function (ov) {
    ov.addEventListener('click', function (e) { if (e.target === ov) closeModal(ov); });
    ov.querySelectorAll('[data-modal-close]').forEach(function (b) {
      b.addEventListener('click', function () { closeModal(ov); });
    });
  });
  document.addEventListener('keydown', function (e) {
    if (e.key === 'Escape') {
      document.querySelectorAll('.modal-overlay.is-open').forEach(closeModal);
      if (menu && menu.classList.contains('is-open')) closeMenu();
    }
  });
  window.VOModal = { open: openModal, close: closeModal };

  /* ---------- Testimonial carousel ---------- */
  (function () {
    var track = document.querySelector('.carousel-track');
    if (!track || track.children.length < 2) return;
    var slides = Array.prototype.slice.call(track.children);
    var total = slides.length;
    var dotsWrap = document.querySelector('.carousel-dots');
    var prev = document.querySelector('.carousel-arrow.prev');
    var next = document.querySelector('.carousel-arrow.next');
    var root = document.querySelector('.carousel');
    var index = 0, timer = null;

    if (dotsWrap) {
      slides.forEach(function (_, i) {
        var d = document.createElement('button');
        d.type = 'button';
        d.setAttribute('aria-label', 'Show testimonial ' + (i + 1));
        if (i === 0) d.classList.add('active');
        d.addEventListener('click', function () { go(i); restart(); });
        dotsWrap.appendChild(d);
      });
    }
    function go(i) {
      index = (i + total) % total;
      track.style.transform = 'translateX(-' + index * 100 + '%)';
      if (dotsWrap) Array.prototype.forEach.call(dotsWrap.children, function (d, j) {
        d.classList.toggle('active', j === index);
      });
    }
    function start() { if (!reduceMotion) timer = setInterval(function () { go(index + 1); }, 6500); }
    function stop() { if (timer) { clearInterval(timer); timer = null; } }
    function restart() { stop(); start(); }
    if (next) next.addEventListener('click', function () { go(index + 1); restart(); });
    if (prev) prev.addEventListener('click', function () { go(index - 1); restart(); });
    if (root) {
      root.addEventListener('mouseenter', stop);
      root.addEventListener('mouseleave', start);
      root.addEventListener('focusin', stop);
      root.addEventListener('focusout', start);
    }
    go(0); start();
  })();

  /* ---------- Success story filter + case modal ---------- */
  (function () {
    var btns = document.querySelectorAll('.filter-btn');
    var items = document.querySelectorAll('.case-item');
    if (btns.length && items.length) {
      btns.forEach(function (btn) {
        btn.addEventListener('click', function () {
          btns.forEach(function (b) { b.classList.remove('active'); b.setAttribute('aria-pressed', 'false'); });
          btn.classList.add('active');
          btn.setAttribute('aria-pressed', 'true');
          var f = btn.getAttribute('data-filter');
          items.forEach(function (item) {
            var match = f === 'all' || item.getAttribute('data-category') === f;
            if (match) {
              item.classList.remove('hide');
              requestAnimationFrame(function () {
                item.style.opacity = '1';
                item.style.transform = 'none';
              });
            } else {
              item.style.opacity = '0';
              item.style.transform = 'translateY(12px) scale(.97)';
              setTimeout(function () { if (item.style.opacity === '0') item.classList.add('hide'); }, 380);
            }
          });
        });
      });
      var hash = window.location.hash.replace('#', '');
      if (hash) {
        var t = document.querySelector('.filter-btn[data-filter="' + hash + '"]');
        if (t) t.click();
      }
    }

    var modal = document.getElementById('caseModal');
    var cards = document.querySelectorAll('.case-card[data-title]');
    if (!modal || !cards.length) return;
    var img = modal.querySelector('[data-cm-img]');
    var tags = modal.querySelector('[data-cm-tags]');
    var title = modal.querySelector('[data-cm-title]');
    var challenge = modal.querySelector('[data-cm-challenge]');
    var approach = modal.querySelector('[data-cm-approach]');
    var solution = modal.querySelector('[data-cm-solution]');
    var outcome = modal.querySelector('[data-cm-outcome]');
    cards.forEach(function (card) {
      card.addEventListener('click', function (e) {
        e.preventDefault();
        var d = card.dataset;
        if (img) { img.src = d.img || ''; img.alt = d.title || ''; }
        if (title) title.textContent = d.title || '';
        if (challenge) challenge.textContent = d.challenge || '';
        if (approach) approach.textContent = d.approach || '';
        if (solution) solution.textContent = d.solution || '';
        if (outcome) outcome.textContent = d.outcome || '';
        if (tags) {
          tags.innerHTML = '';
          [d.industry, d.discipline].forEach(function (t) {
            if (!t) return;
            var s = document.createElement('span');
            s.textContent = t;
            tags.appendChild(s);
          });
        }
        openModal(modal);
      });
    });
  })();

  /* ---------- Industry explorer ---------- */
  (function () {
    var root = document.querySelector('.explorer');
    if (!root) return;
    var navItems = Array.prototype.slice.call(root.querySelectorAll('.explorer-nav-item'));
    var panels = Array.prototype.slice.call(root.querySelectorAll('.explorer-panel'));
    var filters = Array.prototype.slice.call(root.querySelectorAll('.explorer-filter button'));

    function show(target) {
      panels.forEach(function (p) { p.hidden = p.getAttribute('data-panel') !== target; });
      navItems.forEach(function (i) {
        var on = i.getAttribute('data-target') === target;
        i.classList.toggle('active', on);
        i.setAttribute('aria-selected', on ? 'true' : 'false');
      });
    }
    navItems.forEach(function (item) {
      item.addEventListener('click', function () { show(item.getAttribute('data-target')); });
    });
    filters.forEach(function (btn) {
      btn.addEventListener('click', function () {
        filters.forEach(function (b) { b.classList.remove('active'); });
        btn.classList.add('active');
        var cat = btn.getAttribute('data-cat');
        var first = null;
        navItems.forEach(function (item) {
          var match = cat === 'all' || item.getAttribute('data-cat') === cat;
          item.style.display = match ? '' : 'none';
          if (match && !first) first = item;
        });
        if (first && !first.classList.contains('active')) show(first.getAttribute('data-target'));
      });
    });
    var hash = window.location.hash.replace('#', '');
    if (hash) {
      var m = navItems.filter(function (i) { return i.getAttribute('data-target') === hash; })[0];
      if (m) { show(hash); m.scrollIntoView({ block: 'nearest' }); }
    }
  })();

  /* ---------- Form validation ---------- */
  var EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
  var PHONE_RE = /^[+]?[\d\s().-]{7,18}$/;
  function wrap(el) { return el.closest('.field'); }

  function setupForm(form, rules, messages, onSuccess) {
    if (!form) return;
    var status = form.querySelector('.form-status');
    var submit = form.querySelector('button[type="submit"]');

    function validate(el) {
      var rule = rules[el.name];
      if (!rule) return true;
      var ok = rule(el.value);
      var w = wrap(el);
      var err = w ? w.querySelector('.field-error') : null;
      if (w) w.classList.toggle('has-error', !ok);
      if (err) err.textContent = ok ? '' : (messages[el.name] || 'Please check this field.');
      return ok;
    }
    Array.prototype.forEach.call(form.elements, function (el) {
      if (!el.name || !rules[el.name]) return;
      el.addEventListener('blur', function () { validate(el); });
      el.addEventListener('input', function () {
        var w = wrap(el);
        if (w && w.classList.contains('has-error')) validate(el);
      });
    });
    form.addEventListener('submit', function (e) {
      e.preventDefault();
      var valid = true;
      Array.prototype.forEach.call(form.elements, function (el) {
        if (el.name && rules[el.name] && !validate(el)) valid = false;
      });
      if (status) status.classList.remove('success', 'error', 'show');
      if (!valid) {
        if (status) {
          status.textContent = 'Please correct the highlighted fields before sending.';
          status.classList.add('error', 'show');
        }
        var fe = form.querySelector('.has-error input, .has-error select, .has-error textarea');
        if (fe) fe.focus();
        return;
      }
      if (submit) { submit.classList.add('is-loading'); submit.disabled = true; }
      setTimeout(function () {
        if (submit) { submit.classList.remove('is-loading'); submit.disabled = false; }
        if (status) {
          status.textContent = 'Thank you — your message has reached Vision One. A consultant will respond within one business day.';
          status.classList.add('success', 'show');
        }
        form.reset();
        if (onSuccess) onSuccess();
        if (status) status.scrollIntoView({ behavior: reduceMotion ? 'auto' : 'smooth', block: 'center' });
      }, 950);
    });
  }

  setupForm(document.getElementById('contact-form'), {
    fullName: function (v) { return v.trim().length >= 2; },
    workEmail: function (v) { return EMAIL_RE.test(v.trim()); },
    phone: function (v) { return PHONE_RE.test(v.trim()); },
    company: function (v) { return v.trim().length >= 2; },
    industry: function (v) { return v.trim() !== ''; },
    service: function (v) { return v.trim() !== ''; },
    projectType: function (v) { return v.trim() !== ''; },
    message: function (v) { return v.trim().length >= 12; }
  }, {
    fullName: 'Please enter your full name.',
    workEmail: 'Enter a valid work email address.',
    phone: 'Enter a valid phone number.',
    company: 'Please enter your company name.',
    industry: 'Please select an industry.',
    service: 'Please select a service.',
    projectType: 'Please select a project type.',
    message: 'Tell us a little more (at least 12 characters).'
  });

  setupForm(document.getElementById('popup-form'), {
    name: function (v) { return v.trim().length >= 2; },
    email: function (v) { return EMAIL_RE.test(v.trim()); },
    phone: function (v) { return v.trim() === '' || PHONE_RE.test(v.trim()); },
    service: function (v) { return v.trim() !== ''; },
    message: function (v) { return v.trim().length >= 8; }
  }, {
    name: 'Please enter your name.',
    email: 'Enter a valid email address.',
    phone: 'Enter a valid phone number.',
    service: 'Please select a service.',
    message: 'Please add a short message.'
  }, function () {
    var m = document.getElementById('consultModal');
    if (m) setTimeout(function () { window.VOModal.close(m); }, 2800);
  });
})();
