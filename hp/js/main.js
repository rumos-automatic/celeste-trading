// Celeste Trading - redesign scripts (language switch, header, menu, reveal)
(function () {
  // Language switch: elements carry data-ja / data-en / data-zh / data-ko
  var btns = document.querySelectorAll('.lang-switch button');
  function setLang(lang) {
    btns.forEach(function (b) { b.classList.toggle('active', b.dataset.lang === lang); });
    document.querySelectorAll('[data-ja]').forEach(function (el) {
      var t = el.getAttribute('data-' + lang);
      if (!t) return;
      if (el.tagName === 'INPUT' || el.tagName === 'TEXTAREA') el.placeholder = t;
      else el.innerHTML = t;
    });
    document.documentElement.lang = lang;
  }
  var saved = 'ja';
  try { saved = localStorage.getItem('language') || 'ja'; } catch (e) {}
  setLang(saved);
  btns.forEach(function (b) {
    b.addEventListener('click', function () {
      setLang(b.dataset.lang);
      try { localStorage.setItem('language', b.dataset.lang); } catch (e) {}
    });
  });

  // Header turns solid after the hero
  var header = document.querySelector('.header');
  function onScroll() { header.classList.toggle('scrolled', window.scrollY > 80); }
  window.addEventListener('scroll', onScroll, { passive: true });
  onScroll();

  // Mobile menu
  var toggle = document.querySelector('.menu-toggle');
  var links = document.querySelector('.nav-links');
  toggle.addEventListener('click', function () {
    links.classList.toggle('active');
    toggle.classList.toggle('active');
  });
  links.querySelectorAll('a').forEach(function (a) {
    a.addEventListener('click', function () {
      links.classList.remove('active');
      toggle.classList.remove('active');
    });
  });

  // Fade in on scroll
  if ('IntersectionObserver' in window) {
    var io = new IntersectionObserver(function (entries) {
      entries.forEach(function (e) {
        if (e.isIntersecting) { e.target.classList.add('on'); io.unobserve(e.target); }
      });
    }, { threshold: 0.12 });
    document.querySelectorAll('.reveal').forEach(function (el) { io.observe(el); });
  } else {
    document.querySelectorAll('.reveal').forEach(function (el) { el.classList.add('on'); });
  }

  // Contact form: show sending state
  var form = document.querySelector('.form');
  function showThanks() {
    // Replace the form with a thank-you note
    var thanks = {
      ja: 'お問い合わせありがとうございます。内容を確認のうえ、担当者よりご連絡いたします。',
      en: 'Thank you for your message. We will get back to you shortly.',
      zh: '感谢您的咨询。我们确认内容后会尽快与您联系。',
      ko: '문의해 주셔서 감사합니다. 내용을 확인한 후 담당자가 연락드리겠습니다.'
    };
    var note = document.createElement('p');
    note.className = 'form-thanks';
    note.textContent = thanks[document.documentElement.lang] || thanks.ja;
    form.replaceWith(note);
    form = null;
  }
  if (form && /[?&]sent=1/.test(location.search)) showThanks();
  if (form) {
    form.addEventListener('submit', function (e) {
      var btn = form.querySelector('button[type="submit"]');
      var label = { ja: '送信中...', en: 'Sending...', zh: '发送中...', ko: '전송 중...' };
      btn.textContent = label[document.documentElement.lang] || label.ja;
      btn.disabled = true;
      if (!window.fetch || !window.FormData) return;
      // Send via Web3Forms' JSON API and show the result in place
      e.preventDefault();
      var f = form;
      var lang = document.documentElement.lang;
      var failMsg = {
        ja: '送信できませんでした。お手数ですが info@celeste-trading.jp へ直接メールでご連絡ください。',
        en: 'Sorry, your message could not be sent. Please email us directly at info@celeste-trading.jp.',
        zh: '发送失败。请直接发送邮件至 info@celeste-trading.jp。',
        ko: '전송하지 못했습니다. 번거로우시겠지만 info@celeste-trading.jp 로 직접 메일을 보내 주세요.'
      };
      var sendLabel = { ja: '送信する', en: 'SEND', zh: '发送', ko: '전송하기' };
      var done = false;
      function fail() {
        if (done) return;
        done = true;
        var err = f.querySelector('.form-error') || document.createElement('p');
        err.className = 'form-error';
        err.textContent = failMsg[lang] || failMsg.ja;
        btn.parentNode.insertBefore(err, btn);
        btn.textContent = sendLabel[lang] || sendLabel.ja;
        btn.disabled = false;
      }
      var timer = setTimeout(fail, 15000);
      fetch(f.action, {
        method: 'POST',
        headers: { 'Accept': 'application/json' },
        body: new FormData(f)
      }).then(function (r) { return r.json(); }).then(function (d) {
        if (done) return;
        clearTimeout(timer);
        if (d.success) { done = true; showThanks(); } else fail();
      }).catch(function () { clearTimeout(timer); fail(); });
    });
  }
})();
