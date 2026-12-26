/* تأثيرات التمرير — نسخة اختيارية (تُحمَّل فقط عند تفعيل effects) */
(function () {
  'use strict';
  var d = document, root = d.documentElement, w = window;
  if (!('IntersectionObserver' in w) || !w.matchMedia || w.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
  root.classList.add('fx-on');

  // ===== 1. تحديد العناصر التي تظهر عند الوصول إليها =====
  function idx(el) { return Array.prototype.indexOf.call(el.parentNode.children, el); }
  function tag(selector, kind, opts) {
    opts = opts || {};
    Array.prototype.forEach.call(d.querySelectorAll(selector), function (el) {
      if (el.hasAttribute('data-fx') || el.closest('.hero, .page-hero, .mobile-panel')) return;
      el.setAttribute('data-fx', kind);
      if (opts.stagger) el.style.setProperty('--fx-i', idx(el) % opts.stagger);
      if (opts.alternate) el.style.setProperty('--fx-dir', idx(el) % 2 ? -1 : 1);
    });
  }
  tag('.section-head', 'soft');
  tag('.h-sec', 'soft');
  tag('.practice-item', 'up', { stagger: 4 });
  tag('.about-text > *', 'up', { stagger: 4 });
  tag('.facts', 'zoom');
  tag('.facts dl > div', 'up', { stagger: 6 });
  tag('.step', 'up', { stagger: 3 });
  tag('.branch', 'side', { stagger: 3, alternate: true });
  tag('.member', 'zoom', { stagger: 3 });
  tag('.branch-details', 'up');
  tag('.branch-dl > div', 'up', { stagger: 5 });
  tag('.prose > *', 'up', { stagger: 3 });
  tag('.principles > li', 'up', { stagger: 4 });
  tag('.channels > li', 'up', { stagger: 4 });
  tag('details.qa', 'up', { stagger: 6 });
  tag('.aside-box', 'up', { stagger: 3 });
  tag('.form > .field, .form > .field-row, .form > .form-note, .form > .btn-submit', 'up', { stagger: 8 });
  tag('.cta-inner > *', 'up', { stagger: 2 });
  tag('.footer-grid > *', 'up', { stagger: 4 });

  // ===== 2. عدّاد الأرقام في بيانات المكتب (مثل 27 عاماً) =====
  function countUp(dd) {
    var target = +dd.getAttribute('data-count'), num = dd.querySelector('.fx-num'), t0 = null;
    function step(t) {
      if (!t0) t0 = t;
      var p = Math.min(1, (t - t0) / 1400), e = 1 - Math.pow(1 - p, 3);
      num.textContent = Math.round(target * e);
      if (p < 1) w.requestAnimationFrame(step);
    }
    w.requestAnimationFrame(step);
  }
  Array.prototype.forEach.call(d.querySelectorAll('.facts dd'), function (dd) {
    var m = dd.textContent.match(/^(\d{1,3})(\D.*)$/);
    if (!m) return; // السنوات (مثل 1999) تبقى كما هي
    dd.setAttribute('data-count', m[1]);
    dd.innerHTML = '<span class="visually-hidden">' + dd.textContent + '</span><span aria-hidden="true"><span class="fx-num">0</span>' + m[2] + '</span>';
  });

  // ===== 3. مراقبة الظهور =====
  var io = new IntersectionObserver(function (entries) {
    entries.forEach(function (en) {
      if (!en.isIntersecting) return;
      var el = en.target;
      el.classList.add('is-in');
      io.unobserve(el);
      // بعد انتهاء الظهور: إلغاء التأخير حتى تكون حركة المرور بالفأرة فورية
      w.setTimeout(function () { el.style.transitionDelay = '0s'; }, 1800);
      Array.prototype.forEach.call(el.querySelectorAll('[data-count]'), countUp);
    });
  }, { rootMargin: '0px 0px -10% 0px', threshold: 0.12 });
  Array.prototype.forEach.call(d.querySelectorAll('[data-fx]'), function (el) { io.observe(el); });

  // ===== 4. حركات مرتبطة بالتمرير (شريط التقدم، الشريط العلوي، البارالاكس) =====
  var bar = d.createElement('div');
  bar.className = 'fx-progress'; bar.setAttribute('aria-hidden', 'true');
  d.body.appendChild(bar);
  var header = d.querySelector('.site-header');
  var hero = d.querySelector('.hero');
  var heroMap = d.querySelector('.hero-map svg');
  var heroText = d.querySelector('.hero-text');
  var cta = d.querySelector('.cta-band');
  var ticking = false;

  function frame() {
    ticking = false;
    var y = w.pageYOffset || root.scrollTop, vh = w.innerHeight;
    var max = root.scrollHeight - vh;
    bar.style.transform = 'scaleX(' + (max > 0 ? Math.min(1, y / max) : 0).toFixed(4) + ')';
    if (header) header.classList.toggle('is-scrolled', y > 24);
    if (hero) {
      var p = Math.min(1, Math.max(0, y / hero.offsetHeight));
      if (heroMap) { heroMap.style.setProperty('--fx-y', (y * 0.25).toFixed(1)); heroMap.style.setProperty('--fx-s', (1 + p * 0.08).toFixed(3)); }
      if (heroText) { heroText.style.setProperty('--fx-ty', (-y * 0.12).toFixed(1)); heroText.style.setProperty('--fx-o', (1 - p * 0.85).toFixed(3)); }
    }
    if (cta) {
      var r = cta.getBoundingClientRect();
      if (r.bottom > 0 && r.top < vh) cta.style.setProperty('--fx-cta', (1 - (r.top + r.height) / (vh + r.height)).toFixed(3));
    }
  }
  function onScroll() { if (!ticking) { ticking = true; w.requestAnimationFrame(frame); } }
  w.addEventListener('scroll', onScroll, { passive: true });
  w.addEventListener('resize', onScroll);
  frame();
})();
