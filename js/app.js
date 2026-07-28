/* ===== Dr.Design — site interactions & voice demo ===== */
(function () {
  'use strict';

  /* ---------- Nav ---------- */
  var nav = document.getElementById('nav');
  var navToggle = document.getElementById('navToggle');
  var onScroll = function () {
    nav.classList.toggle('scrolled', window.scrollY > 8);
  };
  window.addEventListener('scroll', onScroll, { passive: true });
  onScroll();

  navToggle.addEventListener('click', function () {
    var open = nav.classList.toggle('open');
    navToggle.setAttribute('aria-expanded', open ? 'true' : 'false');
  });
  nav.querySelectorAll('.nav-links a').forEach(function (a) {
    a.addEventListener('click', function () { nav.classList.remove('open'); });
  });

  /* ---------- Reveal on scroll ---------- */
  var revealEls = document.querySelectorAll('.reveal');
  if ('IntersectionObserver' in window) {
    var io = new IntersectionObserver(function (entries) {
      entries.forEach(function (e) {
        if (e.isIntersecting) { e.target.classList.add('in'); io.unobserve(e.target); }
      });
    }, { threshold: 0.12 });
    revealEls.forEach(function (el) { io.observe(el); });
  } else {
    revealEls.forEach(function (el) { el.classList.add('in'); });
  }
  /* Failsafe: never leave content hidden (slow IO, screenshots, odd scroll) */
  setTimeout(function () {
    revealEls.forEach(function (el) { el.classList.add('in'); });
  }, 3500);

  /* ---------- Hero command ticker ---------- */
  var tickerEl = document.getElementById('tickerText');
  var commands = [
    'Design a pitch deck for my startup',
    'Build me a landing page for a coffee brand',
    'Create this week’s social content, on brand',
    'Show three premium variations',
    'Make it feel like Apple',
    'Design a logo and full brand kit',
    'Add dark mode',
    'Export the code and deploy'
  ];
  var ci = 0, chi = 0, deleting = false;
  function typeTick() {
    if (!tickerEl) return;
    var word = commands[ci];
    if (!deleting) {
      chi++;
      if (chi >= word.length) { deleting = true; setTimeout(typeTick, 1800); tickerEl.textContent = word; return; }
    } else {
      chi -= 2;
      if (chi <= 0) { chi = 0; deleting = false; ci = (ci + 1) % commands.length; }
    }
    tickerEl.textContent = word.slice(0, Math.max(chi, 0));
    setTimeout(typeTick, deleting ? 24 : 55);
  }
  typeTick();

  /* ---------- Stat counters ---------- */
  var stats = document.querySelectorAll('.stat b[data-count]');
  function animateStat(el) {
    var target = parseInt(el.getAttribute('data-count'), 10);
    var prefix = el.getAttribute('data-prefix') || '';
    var suffix = el.getAttribute('data-suffix') || '';
    var start = null, dur = 1200;
    function frame(ts) {
      if (!start) start = ts;
      var p = Math.min((ts - start) / dur, 1);
      var eased = 1 - Math.pow(1 - p, 3);
      el.textContent = prefix + Math.round(target * eased) + suffix;
      if (p < 1) requestAnimationFrame(frame);
    }
    requestAnimationFrame(frame);
  }
  var statsDone = false;
  function runStats() {
    if (statsDone) return;
    statsDone = true;
    stats.forEach(animateStat);
  }
  if ('IntersectionObserver' in window) {
    var statIO = new IntersectionObserver(function (entries) {
      entries.forEach(function (e) {
        if (e.isIntersecting) { statIO.disconnect(); runStats(); }
      });
    }, { threshold: 0.6 });
    stats.forEach(function (s) { statIO.observe(s); });
    setTimeout(runStats, 3500);
  } else {
    runStats();
  }

  /* ---------- Voice demo engine ---------- */
  var card = document.getElementById('demoCard');
  var frame = document.getElementById('demoFrame');
  var title = document.getElementById('demoTitle');
  var text = document.getElementById('demoText');
  var btn = document.getElementById('demoBtn');
  var badge = document.getElementById('demoBadge');
  var log = document.getElementById('demoLog');
  var form = document.getElementById('demoForm');
  var input = document.getElementById('demoInput');
  var micBtn = document.getElementById('micBtn');

  var history = [];

  function snapshot() {
    return {
      cardClass: card.className,
      frameClass: frame.className,
      cardStyle: card.getAttribute('style') || '',
      titleStyle: title.getAttribute('style') || '',
      textStyle: text.getAttribute('style') || '',
      btnStyle: btn.getAttribute('style') || '',
      badgeStyle: badge.getAttribute('style') || '',
      badgeText: badge.textContent,
      titleText: title.textContent
    };
  }
  function restore(s) {
    card.className = s.cardClass;
    frame.className = s.frameClass;
    card.setAttribute('style', s.cardStyle);
    title.setAttribute('style', s.titleStyle);
    text.setAttribute('style', s.textStyle);
    btn.setAttribute('style', s.btnStyle);
    badge.setAttribute('style', s.badgeStyle);
    badge.textContent = s.badgeText;
    title.textContent = s.titleText;
  }
  function reset() {
    card.className = 'demo-card';
    frame.className = 'demo-frame';
    ['', '', '', '', ''].forEach(function () {});
    card.removeAttribute('style');
    title.removeAttribute('style');
    text.removeAttribute('style');
    btn.removeAttribute('style');
    badge.removeAttribute('style');
    badge.textContent = 'NEW';
    title.textContent = 'Bloom Coffee Co.';
    history = [];
  }

  function addLog(kind, msg) {
    var div = document.createElement('div');
    div.className = 'log-entry ' + kind;
    div.textContent = msg;
    log.appendChild(div);
    log.scrollTop = log.scrollHeight;
  }

  var ACCENTS = {
    purple: '#7C5CFF', blue: '#4F7EFF', green: '#00D084', red: '#FF4D4F',
    orange: '#FF8A3D', pink: '#FF5CA8', black: '#111111', gold: '#D4A62F', yellow: '#FFB800'
  };

  function setAccent(color) {
    btn.style.background = color;
    badge.style.background = color;
  }

  /* Each rule: match(cmd) -> response string or null */
  var rules = [
    { test: /(reset|start over)/, run: function () { reset(); return 'Canvas reset to the original design.'; } },
    { test: /undo/, run: function () {
        if (history.length === 0) return 'Nothing to undo yet — try a few commands first.';
        restore(history.pop());
        return 'Undone. Reverted to the previous state.';
      }, noSnap: true },
    { test: /(dark|night)/, run: function () { card.classList.add('dark'); return 'Switched to dark mode. Text contrast re-checked: AA compliant ✓'; } },
    { test: /(light mode|make it light|white background)/, run: function () { card.classList.remove('dark'); return 'Back to light mode, airy and clean.'; } },
    { test: /premium/, run: function () {
        card.classList.add('dark', 'shadowed');
        card.style.borderRadius = '22px';
        card.style.letterSpacing = '-0.01em';
        title.style.letterSpacing = '-0.03em';
        setAccent('linear-gradient(120deg,#4F7EFF,#7C5CFF)');
        badge.style.background = '#7C5CFF';
        text.style.opacity = '0.65';
        return 'Elevated to premium: dark surface, deeper shadow, tighter tracking, gradient accent.';
      } },
    { test: /apple/, run: function () {
        card.classList.remove('dark');
        card.style.borderRadius = '26px';
        card.style.boxShadow = '0 20px 60px rgba(0,0,0,0.12)';
        title.style.letterSpacing = '-0.035em';
        setAccent('#111111');
        return 'Channeling Cupertino: crisp white, soft shadow, confident type, monochrome accent.';
      } },
    { test: /(bigger|larger|increase).*(title|heading)|title.*(bigger|larger)/, run: function () {
        var cur = parseFloat(getComputedStyle(title).fontSize);
        title.style.fontSize = Math.min(cur + 6, 44) + 'px';
        return 'Title scaled up. Hierarchy still balanced.';
      } },
    { test: /(smaller|decrease|reduce).*(title|heading)|title.*smaller/, run: function () {
        var cur = parseFloat(getComputedStyle(title).fontSize);
        title.style.fontSize = Math.max(cur - 6, 16) + 'px';
        return 'Title scaled down a step.';
      } },
    { test: /round(ed)?|corner/, run: function () {
        card.style.borderRadius = '28px';
        btn.style.borderRadius = '999px';
        return 'Rounded the corners — card at 28px, button fully pill-shaped.';
      } },
    { test: /(sharp|square)/, run: function () {
        card.style.borderRadius = '4px';
        btn.style.borderRadius = '4px';
        return 'Sharpened the geometry. Very editorial.';
      } },
    { test: /shadow/, run: function () { card.classList.add('shadowed'); return 'Added depth with a long soft shadow.'; } },
    { test: /(center|middle)/, run: function () {
        frame.classList.add('centered');
        card.style.textAlign = 'center';
        return 'Centered the layout and the content.';
      } },
    { test: /(animate|motion|float)/, run: function () { card.classList.add('animated'); return 'Added a gentle float animation. Motion Agent kept it subtle.'; } },
    { test: /(stop|remove).*(animat|motion)/, run: function () { card.classList.remove('animated'); return 'Animation removed. Everything is calm again.'; } },
    { test: /(whitespace|spacing|breathing)/, run: function () {
        card.style.padding = '44px';
        text.style.marginBottom = '30px';
        return 'Increased whitespace by 40%. The design can breathe now.';
      } },
    { test: /(sale|discount|promo)/, run: function () { badge.textContent = 'SALE −30%'; badge.style.background = '#FF4D4F'; return 'Added a sale badge in attention-red.'; } },
    { test: /(purple|violet)/, run: function () { setAccent(ACCENTS.purple); return 'Accent switched to electric purple.'; } },
    { test: /blue/, run: function () { setAccent(ACCENTS.blue); return 'Accent switched to signature blue.'; } },
    { test: /green/, run: function () { setAccent(ACCENTS.green); return 'Accent switched to success green.'; } },
    { test: /(red|crimson)/, run: function () { setAccent(ACCENTS.red); return 'Accent switched to bold red.'; } },
    { test: /orange/, run: function () { setAccent(ACCENTS.orange); return 'Accent switched to warm orange.'; } },
    { test: /pink/, run: function () { setAccent(ACCENTS.pink); return 'Accent switched to playful pink.'; } },
    { test: /(gold|luxury)/, run: function () {
        card.classList.add('dark', 'shadowed');
        setAccent(ACCENTS.gold);
        title.style.color = '#D4A62F';
        return 'Going luxury: dark canvas with gold accents.';
      } },
    { test: /(rename|call it|title says?) (.+)/, run: function (m) {
        var raw = lastRaw.match(/(?:rename|call it|title says?)\s+(.+)/i);
        var name = (raw ? raw[1] : m[2]).replace(/["']/g, '').replace(/^(it\s+)?(to\s+)?/i, '');
        if (!name) return 'What should the new title be? Try "rename it to Nova Labs".';
        title.textContent = name.charAt(0).toUpperCase() + name.slice(1);
        return 'Renamed to "' + title.textContent + '".';
      } },
    { test: /(ship|deploy|publish)/, run: function () {
        return 'In the full product this deploys to production in seconds — with SEO, Open Graph and sitemap generated automatically. 🚀';
      }, noSnap: true }
  ];

  var lastRaw = '';
  function runCommand(raw) {
    var cmd = raw.trim();
    if (!cmd) return;
    lastRaw = cmd;
    addLog('user', '"' + cmd + '"');
    var lower = cmd.toLowerCase();
    for (var i = 0; i < rules.length; i++) {
      var m = lower.match(rules[i].test);
      if (m) {
        if (!rules[i].noSnap) history.push(snapshot());
        var reply = rules[i].run(m);
        setTimeout(function () { addLog('ai', reply); }, 250);
        return;
      }
    }
    setTimeout(function () {
      addLog('ai', 'In the full product I\'d handle that. In this mini-demo, try: "make it dark", "make it premium", "change color to purple", "bigger title", "round the corners", "animate it", "add whitespace", "undo" or "reset".');
    }, 250);
  }

  form.addEventListener('submit', function (e) {
    e.preventDefault();
    runCommand(input.value);
    input.value = '';
    input.focus();
  });

  document.querySelectorAll('.chip[data-cmd]').forEach(function (chip) {
    chip.addEventListener('click', function () {
      runCommand(chip.getAttribute('data-cmd'));
    });
  });

  /* ---------- Real voice input (Web Speech API) ---------- */
  var SR = window.SpeechRecognition || window.webkitSpeechRecognition;
  var recognizing = false, rec = null;
  if (SR) {
    rec = new SR();
    rec.lang = 'en-US';
    rec.interimResults = false;
    rec.maxAlternatives = 1;
    rec.onresult = function (e) {
      var transcript = e.results[0][0].transcript;
      runCommand(transcript);
    };
    rec.onend = function () {
      recognizing = false;
      micBtn.classList.remove('listening');
    };
    rec.onerror = function (e) {
      recognizing = false;
      micBtn.classList.remove('listening');
      if (e.error === 'not-allowed') {
        addLog('ai', 'Microphone access was blocked — you can still type any command below. (Nothing is ever recorded or stored in this demo.)');
      }
    };
  }
  micBtn.addEventListener('click', function () {
    if (!rec) {
      addLog('ai', 'Voice input isn\'t supported in this browser — type a command instead. Chrome, Edge and Safari all support it.');
      return;
    }
    if (recognizing) {
      rec.stop();
      return;
    }
    try {
      rec.start();
      recognizing = true;
      micBtn.classList.add('listening');
      addLog('ai', '🎙 Listening… say something like "make it premium".');
    } catch (err) {
      recognizing = false;
      micBtn.classList.remove('listening');
    }
  });

  /* ---------- Waitlist form ---------- */
  var wlForm = document.getElementById('waitlistForm');
  var wlNote = document.getElementById('waitlistNote');
  wlForm.addEventListener('submit', function (e) {
    e.preventDefault();
    var email = document.getElementById('waitlistEmail').value.trim();
    if (!email) return;
    try { localStorage.setItem('drdesign_waitlist', email); } catch (err) { /* private mode */ }
    wlForm.style.display = 'none';
    wlNote.textContent = '✓ You\'re on the list, ' + email + '. We\'ll be in touch soon.';
    wlNote.classList.add('ok');
  });
})();
