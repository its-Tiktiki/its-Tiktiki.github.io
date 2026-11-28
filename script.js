// Split the hero name into letters so each one can react to the cursor
document.querySelectorAll('[data-split]').forEach(function (word) {
  var text = word.textContent;
  word.textContent = '';
  Array.from(text).forEach(function (char, i) {
    var span = document.createElement('span');
    span.className = 'ch';
    span.textContent = char === ' ' ? '\u00a0' : char;
    span.setAttribute('aria-hidden', 'true');
    span.style.setProperty('--i', i);
    word.appendChild(span);
  });
});

var reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
var glow = document.querySelector('.glow');
var chars = Array.from(document.querySelectorAll('.ch'));

if (!reduceMotion) {
  var x = window.innerWidth / 2;
  var y = window.innerHeight * 0.4;
  var frame = 0;

  function update() {
    frame = 0;
    glow.style.transform = 'translate(' + x + 'px,' + y + 'px)';
    chars.forEach(function (c) {
      var r = c.getBoundingClientRect();
      var d = Math.hypot(x - (r.left + r.width / 2), y - (r.top + r.height / 2));
      var k = Math.max(0, 1 - d / 220);
      c.style.fontWeight = 300 + Math.round(k * 250);
      c.style.transform = 'translateY(' + (-k * 5) + 'px)';
    });
  }

  window.addEventListener('pointermove', function (e) {
    x = e.clientX;
    y = e.clientY;
    if (!frame) frame = requestAnimationFrame(update);
  });
}

// Light/dark toggle
(function () {
  var btn = document.getElementById('theme');
  if (!btn) return;
  function label() {
    btn.textContent = document.documentElement.getAttribute('data-theme') === 'dark' ? 'Light' : 'Dark';
  }
  label();
  btn.addEventListener('click', function () {
    var next = document.documentElement.getAttribute('data-theme') === 'dark' ? 'light' : 'dark';
    document.documentElement.setAttribute('data-theme', next);
    try { localStorage.setItem('theme', next); } catch (e) {}
    label();
  });
})();

// Skill bars fill when scrolled into view
(function () {
  var bars = document.querySelector('.bars');
  if (!bars) return;
  if (!('IntersectionObserver' in window)) { bars.classList.add('in'); return; }
  var io = new IntersectionObserver(function (entries) {
    entries.forEach(function (entry) {
      if (entry.isIntersecting) { entry.target.classList.add('in'); io.unobserve(entry.target); }
    });
  }, { threshold: 0.3 });
  io.observe(bars);
})();

// Contact form sends without leaving the page
(function () {
  var form = document.querySelector('.form');
  if (!form) return;
  var status = form.querySelector('.status');
  var button = form.querySelector('button[type="submit"]');
  form.addEventListener('submit', function (e) {
    e.preventDefault();
    status.textContent = 'Sending…';
    button.disabled = true;
    fetch(form.action, { method: 'POST', body: new FormData(form), headers: { Accept: 'application/json' } })
      .then(function (res) { return res.json(); })
      .then(function (data) {
        if (String(data.success) === 'true') {
          form.reset();
          status.textContent = 'Message sent. Thanks for reaching out.';
        } else {
          status.textContent = (data && data.message) ? data.message : 'Something went wrong. Email me directly instead.';
        }
      })
      .catch(function () {
        status.textContent = 'Sending the standard way…';
        form.action = form.action.replace('/ajax/', '/');
        form.submit();
      })
      .then(function () { button.disabled = false; });
  });
})();

// Welcome intro: scrambled code symbols resolve into the name
(function () {
  var el = document.getElementById('intro-decode');
  if (!el || !document.documentElement.classList.contains('intro')) return;
  var text = 'Aronno Rahman Arpa';
  var glyphs = '{}<>/;=+*#%&[]';
  var start = performance.now();
  function frame(now) {
    var fixed = Math.floor(((now - start) / 1800) * text.length * 1.15);
    var out = '';
    for (var i = 0; i < text.length; i++) {
      out += (i < fixed || text[i] === ' ') ? text[i] : glyphs[Math.floor(Math.random() * glyphs.length)];
    }
    el.textContent = out;
    if (fixed < text.length) {
      setTimeout(function () { requestAnimationFrame(frame); }, 45);
    } else {
      setTimeout(function () { el.classList.add('fin'); }, 350);
    }
  }
  requestAnimationFrame(frame);
})();