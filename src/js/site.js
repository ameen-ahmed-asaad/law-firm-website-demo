(function () {
  'use strict';
  var doc = document;

  // Mobile menu
  var toggle = doc.querySelector('[data-menu-open]');
  var panel = doc.getElementById('mobile-panel');
  var closeBtn = doc.querySelector('[data-menu-close]');
  function openMenu() {
    panel.classList.add('open');
    panel.removeAttribute('inert');
    toggle.setAttribute('aria-expanded', 'true');
    doc.body.style.overflow = 'hidden';
    requestAnimationFrame(function () { closeBtn.focus(); });
  }
  function closeMenu() {
    panel.classList.remove('open');
    panel.setAttribute('inert', '');
    toggle.setAttribute('aria-expanded', 'false');
    doc.body.style.overflow = '';
    toggle.focus();
  }
  if (toggle && panel && closeBtn) {
    toggle.addEventListener('click', openMenu);
    closeBtn.addEventListener('click', closeMenu);
    panel.addEventListener('keydown', function (e) {
      if (e.key === 'Escape') closeMenu();
      if (e.key === 'Tab') {
        var f = panel.querySelectorAll('a[href], button');
        var first = f[0], last = f[f.length - 1];
        if (e.shiftKey && doc.activeElement === first) { e.preventDefault(); last.focus(); }
        else if (!e.shiftKey && doc.activeElement === last) { e.preventDefault(); first.focus(); }
      }
    });
  }

  // Desktop "branches" disclosure
  doc.querySelectorAll('.nav-sub-toggle').forEach(function (btn) {
    var menu = doc.getElementById(btn.getAttribute('aria-controls'));
    function set(open) {
      btn.setAttribute('aria-expanded', String(open));
      menu.classList.toggle('open', open);
    }
    btn.addEventListener('click', function () { set(btn.getAttribute('aria-expanded') !== 'true'); });
    btn.parentElement.addEventListener('keydown', function (e) {
      if (e.key === 'Escape') { set(false); btn.focus(); }
    });
    doc.addEventListener('click', function (e) {
      if (!btn.parentElement.contains(e.target)) set(false);
    });
    btn.parentElement.addEventListener('focusout', function (e) {
      if (!btn.parentElement.contains(e.relatedTarget)) set(false);
    });
  });

  // Booking form: preselect from URL + accessible validation messages
  var form = doc.querySelector('form[data-validate]');
  if (form) {
    form.noValidate = true;
    var params = new URLSearchParams(location.search);
    [['branch', 'f-branch'], ['type', 'f-type']].forEach(function (pair) {
      var slug = params.get(pair[0]);
      var sel = doc.getElementById(pair[1]);
      if (!slug || !sel) return;
      Array.prototype.forEach.call(sel.options, function (o) { if (o.getAttribute('data-slug') === slug) sel.value = o.value; });
    });
    var fields = form.querySelectorAll('[data-error]');
    function check(el) {
      if (el.type === 'text' || el.type === 'tel' || el.tagName === 'TEXTAREA') el.value = el.value.replace(/^\s+|\s+$/g, '') === '' ? '' : el.value;
      var ok = el.checkValidity();
      var err = doc.getElementById(el.id ? el.id + '-err' : el.getAttribute('aria-describedby').split(' ').pop());
      el.setAttribute('aria-invalid', ok ? 'false' : 'true');
      if (err) { err.textContent = ok ? '' : el.getAttribute('data-error'); err.hidden = ok; }
      return ok;
    }
    Array.prototype.forEach.call(fields, function (el) {
      // إعادة الفحص أثناء الكتابة (لا عند مغادرة الحقل)، حتى لا يتحرك زر الإرسال تحت المؤشر لحظة الضغط عليه
      el.addEventListener('input', function () { if (el.getAttribute('aria-invalid') === 'true') check(el); });
      el.addEventListener('change', function () { if (el.getAttribute('aria-invalid') === 'true') check(el); });
    });
    form.addEventListener('submit', function (e) {
      var first = null;
      Array.prototype.forEach.call(fields, function (el) { if (!check(el) && !first) first = el; });
      if (first) { e.preventDefault(); first.focus(); return; }
      var btn = form.querySelector('[type="submit"]');
      var ajax = form.getAttribute('data-ajax');
      // بدون fetch: يُرسل النموذج بالطريقة العادية إلى نفس الخدمة
      if (!ajax || !window.fetch || !window.FormData) { if (btn) btn.disabled = true; return; }
      e.preventDefault();
      var thanks = form.getAttribute('data-thanks');
      var status = doc.getElementById('f-status');
      var hp = form.querySelector('[name="_honey"]');
      if (hp && hp.value) { location.href = thanks; return; }
      var label = btn ? btn.textContent : '';
      if (btn) { btn.disabled = true; btn.textContent = form.getAttribute('data-sending'); }
      if (status) status.hidden = true;
      var data = {};
      new FormData(form).forEach(function (v, k) {
        if (k === '_next' || k === '_honey' || (k === 'البريد الإلكتروني' && !v)) return;
        data[k] = v;
        // رابط واتساب جاهز للرد على العميل من البريد مباشرة
        if (k === 'رقم الهاتف') {
          var d = v.replace(/\D/g, '').replace(/^00/, '');
          if (d.length === 8 && /^[79]/.test(d)) d = '968' + d;
          if (d.length >= 8) data['الرد عبر واتساب'] = 'https://wa.me/' + d;
        }
      });
      // زر "رد" في البريد يذهب إلى بريد العميل إن أدخله
      var mail = form.querySelector('#f-email');
      if (mail && mail.value) data._replyto = mail.value;
      // عنوان الرسالة يحمل الفرع واسم العميل لسهولة الفرز
      var nm = form.querySelector('#f-name'), br = form.querySelector('#f-branch');
      data._subject = 'طلب حجز استشارة: ' + (br ? br.value : '') + ' — ' + (nm ? nm.value : '');
      fetch(ajax, { method: 'POST', headers: { 'Content-Type': 'application/json', Accept: 'application/json' }, body: JSON.stringify(data) })
        .then(function (r) { return r.json(); })
        .then(function (res) {
          if (res && String(res.success) === 'true') { location.href = thanks; return; }
          throw new Error((res && res.message) || 'send failed');
        })
        .catch(function (err) {
          if (window.console) console.warn('booking form:', err && err.message);
          if (btn) { btn.disabled = false; btn.textContent = label; }
          if (status) { status.textContent = form.getAttribute('data-fail'); status.hidden = false; status.focus(); }
        });
    });
  }
})();
