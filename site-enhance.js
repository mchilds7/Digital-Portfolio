/* site-enhance.js - shared by every page.
   1) Navigation: dropdown menus, current-page highlight, "On This Page" menu
   2) Live date and time (header, drawer, home hero)
   3) Welcome message (once per visit) with a time-of-day greeting and visit counter
   4) Reading progress bar and back-to-top button */
(function () {
  'use strict';
  var page = (location.pathname.split('/').pop() || 'index.html').toLowerCase();
  var TOPIC_PAGES = ['digital-citizenship.html', 'internet.html', 'software.html', 'hardware.html', 'storage.html', 'security.html', 'io.html'];

  /* ---------- helpers ---------- */
  function el(tag, cls, text) { var e = document.createElement(tag); if (cls) e.className = cls; if (text != null) e.textContent = text; return e; }
  function store(kind, key, val) {
    try { var s = window[kind]; if (val === undefined) return s.getItem(key); s.setItem(key, val); } catch (e) { return null; }
  }

  /* ---------- 1. NAVIGATION ---------- */
  var SECTIONS = {
    'digital-citizenship.html': [['Essential Questions', 'core-questions', 'The big ideas'], ['The REP Framework', 'framework', 'Respect, Educate, Protect'], ['9 Core Elements', 'elements', 'The nine elements of citizenship'], ['Digital Law & Safety', 'legal', 'Privacy, copyright, online safety'], ['Generative AI Ethics', 'ai-ethics', 'Using AI responsibly'], ['Citizenship Quiz', 'quiz', 'Test your score'], ['Action Plan', 'action', 'Habits to start today']],
    'internet.html': [['Part 1: Internet Technologies', 'part1', 'How the Internet works'], ['Part 2: AI Chatbot', 'part2', 'Chat with NetBot AI'], ['Part 3: AI Digital Person', 'part3', 'Upload a photo and chat'], ['Key Questions', 'core-questions', 'Essential questions'], ['Architecture', 'architecture', 'Cables, routers and data centers'], ['Protocols', 'protocols', 'TCP/IP, DNS, HTTP'], ['Web Evolution', 'evolution', 'Web 1.0 to today'], ['Packet Simulator', 'simulator', 'Interactive packet and DNS demo'], ['Quiz', 'quiz', 'Test your knowledge'], ['Checklist', 'checklist', 'Stay safe online']],
    'software.html': [['What Is Software?', 'software-types', 'Types of software'], ['5 Apps I Use', 'productivity', 'Everyday applications'], ['Cloud & Collaboration', 'cloud', 'Working online'], ['Safe Software Habits', 'safety', 'Staying protected']],
    'hardware.html': [['What Is Hardware?', 'what-is-hardware', 'The basics'], ['Eight Core Parts', 'core-parts', 'CPU, RAM, GPU and more'], ['How It Works Together', 'how-it-works', 'Parts as a system'], ['Comparison', 'comparison', 'Side by side'], ['Care & Safety', 'care', 'Keeping devices healthy']],
    'security.html': [['Passwords & Authentication', 'passwords', 'Strong logins and 2FA'], ['Password Lab', 'password-lab', 'Live strength checker'], ['Phishing', 'phishing', 'Spot deceptive messages'], ['Malware', 'malware', 'Types and prevention'], ['Privacy', 'privacy', 'Protect your data'], ['AI Ethics & Verification', 'ai-ethics', 'Check before you trust']],
    'storage.html': [['Storage Types', 'types', 'HDD, SSD, NVMe, flash, cloud'], ['RAM vs Storage', 'primary-secondary', 'Memory vs long-term storage'], ['How Saving Works', 'how-storage-works', 'What happens when you click Save'], ['Capacity Units', 'capacity', 'Bits, bytes, GB and TB'], ['Comparison Table', 'comparison', 'All types side by side'], ['Backup & Care', 'backup', 'The 3-2-1 rule']],
    'io.html': [['Input Devices', 'input-devices', 'Keyboards, mice, microphones'], ['Output Devices', 'output-devices', 'Monitors, printers, speakers'], ['How I/O Works Together', 'how-io-works', 'Input to output flow'], ['Comparison', 'comparison', 'Side by side']]
  };

  var dds = Array.prototype.slice.call(document.querySelectorAll('.nav-dd'));
  var closeTimer = null;

  function closeAll(except) {
    dds.forEach(function (li) {
      if (li === except) return;
      li.classList.remove('open');
      var b = li.querySelector('.nav-dd-btn'); if (b) b.setAttribute('aria-expanded', 'false');
    });
  }
  function openDd(li) {
    clearTimeout(closeTimer); closeAll(li);
    li.classList.add('open');
    var b = li.querySelector('.nav-dd-btn'); if (b) b.setAttribute('aria-expanded', 'true');
  }
  function scheduleClose() { clearTimeout(closeTimer); closeTimer = setTimeout(function () { closeAll(); }, 220); }

  // Fill "On This Page" for pages that have sections
  var onPage = document.querySelector('.nav-dd[data-dd="onpage"]');
  if (onPage && SECTIONS[page]) {
    var ul = onPage.querySelector('.nav-menu');
    SECTIONS[page].forEach(function (s) {
      var li = el('li'), a = el('a', 'nav-menu-link'); a.href = '#' + s[1]; a.setAttribute('role', 'menuitem');
      a.appendChild(el('strong', '', s[0])); a.appendChild(el('span', 'nav-menu-desc', s[2])); li.appendChild(a); ul.appendChild(li);
    });
    onPage.hidden = false;
  }
  dds = Array.prototype.slice.call(document.querySelectorAll('.nav-dd'));

  dds.forEach(function (li) {
    var btn = li.querySelector('.nav-dd-btn'), menu = li.querySelector('.nav-menu');
    if (!btn || !menu) return;
    btn.addEventListener('click', function (e) {
      e.preventDefault();
      if (li.classList.contains('open')) closeAll(); else openDd(li);
    });
    btn.addEventListener('keydown', function (e) {
      if (e.key === 'ArrowDown') { e.preventDefault(); openDd(li); var f = menu.querySelector('a'); if (f) f.focus(); }
    });
    menu.addEventListener('keydown', function (e) {
      var links = Array.prototype.slice.call(menu.querySelectorAll('a')), i = links.indexOf(document.activeElement);
      if (e.key === 'ArrowDown') { e.preventDefault(); links[(i + 1) % links.length].focus(); }
      else if (e.key === 'ArrowUp') { e.preventDefault(); links[(i - 1 + links.length) % links.length].focus(); }
      else if (e.key === 'Escape') { closeAll(); btn.focus(); }
    });
    // hover only for real pointers (not touch)
    li.addEventListener('mouseenter', function (e) { if (window.matchMedia('(hover:hover)').matches) openDd(li); });
    li.addEventListener('mouseleave', function () { if (window.matchMedia('(hover:hover)').matches) scheduleClose(); });
    menu.addEventListener('click', function (e) { if (e.target.closest('a')) closeAll(); });
  });
  document.addEventListener('click', function (e) { if (!e.target.closest('.nav-dd')) closeAll(); });
  document.addEventListener('keydown', function (e) { if (e.key === 'Escape') closeAll(); });

  // Highlight the current page
  document.querySelectorAll('.desktop-nav a, .mobile-drawer a').forEach(function (a) {
    var href = (a.getAttribute('href') || '').toLowerCase();
    if (!href || href.indexOf('#') > -1) return;
    if (href === page) a.setAttribute('aria-current', 'page');
  });
  if (TOPIC_PAGES.indexOf(page) > -1) {
    var tb = document.querySelector('.nav-dd[data-dd="topics"] .nav-dd-btn'); if (tb) tb.classList.add('is-current');
  }

  /* ---------- 2. LIVE DATE AND TIME ---------- */
  var timeFmt = new Intl.DateTimeFormat(undefined, { hour: 'numeric', minute: '2-digit', second: '2-digit' });
  var dateShort = new Intl.DateTimeFormat(undefined, { weekday: 'short', month: 'short', day: 'numeric' });
  var dateLong = new Intl.DateTimeFormat(undefined, { weekday: 'long', year: 'numeric', month: 'long', day: 'numeric' });
  function setTime(id, text, iso) { var n = document.getElementById(id); if (n) { n.textContent = text; n.setAttribute('datetime', iso); } }
  function greeting(d) {
    var h = d.getHours();
    return h >= 5 && h < 12 ? 'Good morning' : h >= 12 && h < 17 ? 'Good afternoon' : h >= 17 && h < 22 ? 'Good evening' : 'Hello, night owl';
  }
  function tick() {
    var d = new Date(), iso = d.toISOString();
    setTime('nav-time', timeFmt.format(d), iso);
    setTime('nav-date', dateShort.format(d), iso);
    setTime('drawer-datetime', dateLong.format(d) + ' · ' + timeFmt.format(d), iso);
    setTime('hero-datetime', dateLong.format(d) + ' · ' + timeFmt.format(d), iso);
    var g = document.getElementById('hero-greeting'); if (g) g.textContent = greeting(d) + '! Welcome to my portfolio';
  }
  tick(); setInterval(tick, 1000);

  /* ---------- 3. WELCOME MESSAGE ---------- */
  var visits = parseInt(store('localStorage', 'mc-visits') || '0', 10);
  var lastVisit = store('localStorage', 'mc-last');
  var firstThisSession = !store('sessionStorage', 'mc-welcomed');
  if (firstThisSession) {
    visits += 1;
    store('localStorage', 'mc-visits', String(visits));
    store('localStorage', 'mc-last', new Date().toISOString());
  }

  function showWelcome() {
    var now = new Date(), opener = document.activeElement;
    var overlay = el('div', 'welcome-overlay');
    var box = el('div', 'welcome-box'); box.setAttribute('role', 'dialog'); box.setAttribute('aria-modal', 'true'); box.setAttribute('aria-labelledby', 'welcome-title'); box.setAttribute('aria-describedby', 'welcome-text');
    var close = el('button', 'welcome-x', '\u00d7'); close.type = 'button'; close.setAttribute('aria-label', 'Close welcome message');
    var title = el('h2', 'welcome-title', greeting(now) + '!'); title.id = 'welcome-title';
    var msg = el('p', 'welcome-text', ''); msg.id = 'welcome-text';
    msg.textContent = visits > 1
      ? 'Welcome back to Mekhi Childs\u2019 Digital Portfolio. This is your visit number ' + visits + (lastVisit ? ', and your last visit was on ' + dateLong.format(new Date(lastVisit)) + '.' : '.')
      : 'Welcome to Mekhi Childs\u2019 Digital Portfolio, created for Introduction to Technology at Caldwell University. Explore my coursework on digital citizenship, the Internet, hardware, software, storage, security, and AI.';
    var when = el('p', 'welcome-when'); var t = el('time'); t.textContent = dateLong.format(now) + ' \u00b7 ' + timeFmt.format(now); t.setAttribute('datetime', now.toISOString()); when.appendChild(t);
    var timer = setInterval(function () { var n = new Date(); t.textContent = dateLong.format(n) + ' \u00b7 ' + timeFmt.format(n); }, 1000);
    var actions = el('div', 'welcome-actions');
    var go = el('button', 'btn btn-primary', 'Start exploring'); go.type = 'button';
    var topics = el('a', 'btn btn-secondary', 'Browse course topics'); topics.href = (page === 'index.html' ? '#projects' : 'index.html#projects');
    actions.appendChild(go); actions.appendChild(topics);
    [close, title, msg, when, actions].forEach(function (n) { box.appendChild(n); });
    overlay.appendChild(box); document.body.appendChild(overlay);
    requestAnimationFrame(function () { overlay.classList.add('on'); go.focus(); });

    function shut() {
      clearInterval(timer); overlay.classList.remove('on');
      document.removeEventListener('keydown', onKey);
      setTimeout(function () { overlay.remove(); }, 220);
      if (opener && opener.focus) opener.focus();
    }
    function onKey(e) {
      if (e.key === 'Escape') { shut(); return; }
      if (e.key === 'Tab') {
        var f = Array.prototype.slice.call(box.querySelectorAll('button, a[href]')), first = f[0], last = f[f.length - 1];
        if (e.shiftKey && document.activeElement === first) { e.preventDefault(); last.focus(); }
        else if (!e.shiftKey && document.activeElement === last) { e.preventDefault(); first.focus(); }
      }
    }
    document.addEventListener('keydown', onKey);
    close.addEventListener('click', shut); go.addEventListener('click', shut); topics.addEventListener('click', shut);
    overlay.addEventListener('click', function (e) { if (e.target === overlay) shut(); });
  }
  if (firstThisSession) {
    store('sessionStorage', 'mc-welcomed', '1');
    if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', function () { setTimeout(showWelcome, 350); });
    else setTimeout(showWelcome, 350);
  }

  /* ---------- 4. READING PROGRESS + BACK TO TOP ---------- */
  var bar = el('div'); bar.id = 'read-bar'; document.body.appendChild(bar);
  var tt = el('button', '', '\u2191'); tt.id = 'to-top'; tt.type = 'button'; tt.setAttribute('aria-label', 'Back to top');
  tt.onclick = function () { scrollTo({ top: 0, behavior: 'smooth' }); }; document.body.appendChild(tt);
  function prog() {
    var h = document.documentElement, m = h.scrollHeight - h.clientHeight;
    bar.style.width = (m > 0 ? Math.min(100, scrollY / m * 100) : 0) + '%';
    tt.classList.toggle('on', scrollY > 700);
  }
  addEventListener('scroll', prog, { passive: true }); prog();
})();
