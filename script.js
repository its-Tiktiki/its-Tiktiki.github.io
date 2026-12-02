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

// Click or press any key to skip the welcome
(function () {
  var root = document.documentElement;
  if (!root.classList.contains('intro')) return;
  function skip() {
    root.classList.remove('intro');
    root.style.setProperty('--intro', '0ms');
    window.removeEventListener('keydown', skip);
  }
  var overlay = document.getElementById('welcome');
  if (overlay) overlay.addEventListener('click', skip);
  window.addEventListener('keydown', skip);
})();

// Sections fade in as you scroll to them
(function () {
  var root = document.documentElement;
  if (!root.classList.contains('js')) return;
  if (!('IntersectionObserver' in window)) { root.classList.remove('js'); return; }
  var targets = document.querySelectorAll('.wrap > h2, .about-top > *, .facts div, .skills-col, .work li, .rows li, .contact > *');
  var io = new IntersectionObserver(function (entries) {
    entries.forEach(function (entry) {
      if (!entry.isIntersecting) return;
      var el = entry.target;
      el.classList.add('in');
      io.unobserve(el);
      setTimeout(function () { el.classList.remove('reveal', 'in'); }, 1600);
    });
  }, { threshold: 0.12, rootMargin: '0px 0px -6% 0px' });
  targets.forEach(function (el) {
    var i = Array.prototype.indexOf.call(el.parentNode.children, el);
    el.style.setProperty('--d', Math.min(i, 5) * 0.09 + 's');
    el.classList.add('reveal');
    io.observe(el);
  });
})();