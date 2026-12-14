(function () {
  document.documentElement.classList.add('js');
  var reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  /* Header background, scroll progress and hero depth (one rAF per frame) */
  var header = document.querySelector('.site-header');
  var progress = document.createElement('div');
  progress.className = 'scroll-progress';
  document.body.appendChild(progress);

  var stage = document.querySelector('.stage');
  var depth = stage && !reduced && window.matchMedia('(pointer: fine) and (min-width: 901px)').matches;
  var mx = 0, my = 0, queued = false;

  function frame() {
    queued = false;
    var y = window.scrollY;
    var max = document.documentElement.scrollHeight - window.innerHeight;
    if (header) header.classList.toggle('scrolled', y > 12);
    progress.style.transform = 'scaleX(' + (max > 0 ? Math.min(y / max, 1) : 0) + ')';
    if (depth && y < 1400) {
      stage.style.setProperty('--mx', mx.toFixed(3));
      stage.style.setProperty('--my', my.toFixed(3));
      stage.style.setProperty('--sy', Math.round(y));
    }
  }
  function queue() {
    if (!queued) { queued = true; requestAnimationFrame(frame); }
  }
  frame();
  window.addEventListener('scroll', queue, { passive: true });
  window.addEventListener('resize', queue, { passive: true });
  if (depth) {
    window.addEventListener('pointermove', function (e) {
      mx = e.clientX / window.innerWidth - 0.5;
      my = e.clientY / window.innerHeight - 0.5;
      queue();
    }, { passive: true });
  }

  /* Reveal on scroll */
  var items = document.querySelectorAll('.reveal');
  var hasIO = 'IntersectionObserver' in window;
  if (!hasIO) {
    items.forEach(function (el) { el.classList.add('in'); });
  } else {
    var io = new IntersectionObserver(function (entries) {
      entries.forEach(function (e) {
        if (e.isIntersecting) {
          e.target.classList.add('in');
          io.unobserve(e.target);
        }
      });
    }, { rootMargin: '0px 0px -8% 0px', threshold: 0.08 });
    items.forEach(function (el) { io.observe(el); });
  }

  /* Hero: rotate concepts in the phone and the AI bubble together */
  var groups = document.querySelectorAll('[data-rotate]');
  if (groups.length && !reduced) {
    var index = 0;
    var count = groups[0].querySelectorAll('.slide').length;
    setInterval(function () {
      if (document.hidden) return;
      index = (index + 1) % count;
      groups.forEach(function (g) {
        g.querySelectorAll('.slide').forEach(function (s, i) {
          s.classList.toggle('active', i === index);
        });
      });
    }, 4200);
  }

  /* Method: tabs with auto-advance */
  var method = document.querySelector('.method');
  if (method) {
    var steps = method.querySelectorAll('.mstep');
    var panels = method.querySelectorAll('.mpanel');
    var bars = method.querySelectorAll('.mv-progress span');
    var current = 0;

    function show(i) {
      current = i;
      steps.forEach(function (s, k) {
        s.classList.toggle('active', k === i);
        s.setAttribute('aria-selected', k === i ? 'true' : 'false');
      });
      panels.forEach(function (p, k) { p.classList.toggle('active', k === i); });
      bars.forEach(function (b, k) { b.classList.toggle('on', k <= i); });
    }

    steps.forEach(function (s, i) {
      s.addEventListener('click', function () { show(i); });
      s.querySelector('.mprog').addEventListener('animationend', function () {
        show((current + 1) % steps.length);
      });
    });

    var view = method.querySelector('.method-view');
    view.addEventListener('mouseenter', function () { method.classList.add('paused'); });
    view.addEventListener('mouseleave', function () { method.classList.remove('paused'); });

    if (!reduced) {
      if (hasIO) {
        new IntersectionObserver(function (entries) {
          entries.forEach(function (e) { method.classList.toggle('playing', e.isIntersecting); });
        }, { threshold: 0.35 }).observe(method);
      } else {
        method.classList.add('playing');
      }
    }
  }

  /* Analytics: App Store / Google Play button clicks */
  document.querySelectorAll('.store-btn').forEach(function (btn) {
    btn.addEventListener('click', function () {
      if (window.amplitude && window.amplitude.track) window.amplitude.track('Download Clicked');
    });
  });

  /* Card spotlight following the cursor */
  document.querySelectorAll('.card').forEach(function (card) {
    card.addEventListener('pointermove', function (e) {
      var r = card.getBoundingClientRect();
      card.style.setProperty('--mx', (e.clientX - r.left) + 'px');
      card.style.setProperty('--my', (e.clientY - r.top) + 'px');
    });
  });
})();
