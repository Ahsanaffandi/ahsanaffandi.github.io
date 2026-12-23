/*
  Animations for the website.

  1. Tab changes: works out whether the visitor is moving to a later or an
     earlier tab, so the page can slide in from the matching side.
  2. Scrolling: anything in the pages marked with data-reveal starts hidden
     and slides into view when it is scrolled onto the screen.
  3. Counting: a number marked with data-count-to counts up from 1 while the
     bar beneath it fills (the comparison box on the AI Automations page).

  The look of both (speed, distance) is set at the bottom of css/style.css.
  If this file is missing or fails to load, the pages still work: everything
  is simply shown without motion.
*/
(function () {
  'use strict';

  var root = document.documentElement;
  if (!('IntersectionObserver' in window)) { return; }

  // The stylesheet only hides data-reveal items once this class is present.
  root.classList.add('js');

  /* ---------- 1. direction of a tab change ---------- */

  function pageName(url) {
    try {
      var name = new URL(url, location.href).pathname.split('/').pop();
      return name || 'index.html';
    } catch (e) {
      return '';
    }
  }

  // Position of a page in the row of tabs (0 = first tab), or -1 if it is not a tab.
  function tabPosition(url) {
    var name = pageName(url);
    var tabs = document.querySelectorAll('.tabs a');
    for (var i = 0; i < tabs.length; i++) {
      if (pageName(tabs[i].href) === name) { return i; }
    }
    return -1;
  }

  // When a link to another tab is clicked, remember which way we are going.
  document.addEventListener('click', function (event) {
    if (event.defaultPrevented || event.button || event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) { return; }
    var link = event.target && event.target.closest ? event.target.closest('a[href]') : null;
    if (!link || link.target === '_blank' || link.origin !== location.origin) { return; }
    var from = tabPosition(location.href);
    var to = tabPosition(link.href);
    if (from < 0 || to < 0 || from === to) { return; }
    try {
      sessionStorage.setItem('tab-move', (to > from ? 'next' : 'prev') + '|' + Date.now());
    } catch (e) {}
  });

  // On the new page, just before it is shown, hand that direction to the stylesheet.
  window.addEventListener('pagereveal', function (event) {
    if (!event.viewTransition) { return; }
    var move = '';
    try {
      var saved = (sessionStorage.getItem('tab-move') || '').split('|');
      sessionStorage.removeItem('tab-move');
      if (saved[0] && Date.now() - Number(saved[1]) < 4000) { move = saved[0]; }
    } catch (e) {}
    if (!move && window.navigation && navigation.activation && navigation.activation.from) {
      // Back and forward buttons: compare the page we came from with this one.
      var from = tabPosition(navigation.activation.from.url);
      var to = tabPosition(location.href);
      if (from >= 0 && to >= 0 && from !== to) { move = to > from ? 'next' : 'prev'; }
    }
    if (!move) { return; }
    root.setAttribute('data-move', move);
    var clear = function () { root.removeAttribute('data-move'); };
    event.viewTransition.finished.then(clear, clear);
  });

  /* ---------- 2. slide in while scrolling ---------- */

  var STAGGER = 90;     // milliseconds between items that arrive together
  var MAX_STEPS = 5;    // the longest wait is MAX_STEPS x STAGGER
  var CLEAN_UP = 1400;  // a little longer than the animation in style.css

  function startReveal() {
    var items = document.querySelectorAll('[data-reveal]');
    if (!items.length) { return; }

    var watcher = new IntersectionObserver(function (entries) {
      var step = 0;
      entries.forEach(function (entry) {
        var item = entry.target;
        if (entry.isIntersecting) {
          show(item, step++);
        } else if (entry.boundingClientRect.bottom < 0) {
          // Already above the screen (for example after jumping to Contact): show it at once.
          watcher.unobserve(item);
          item.removeAttribute('data-reveal');
        }
      });
    }, { rootMargin: '0px 0px -8% 0px' });

    function show(item, step) {
      var wait = Math.min(step, MAX_STEPS) * STAGGER;
      watcher.unobserve(item);
      item.style.transitionDelay = wait + 'ms';
      item.classList.add('in');
      // Afterwards, return the item to normal so nothing lingers.
      setTimeout(function () {
        item.removeAttribute('data-reveal');
        item.classList.remove('in');
        item.style.transitionDelay = '';
      }, wait + CLEAN_UP);
    }

    for (var i = 0; i < items.length; i++) { watcher.observe(items[i]); }

    // Safety net: once the visitor reaches the very bottom of the page,
    // show anything that is still waiting, so nothing can stay hidden.
    function atBottom() {
      if (window.innerHeight + window.pageYOffset < root.scrollHeight - 4) { return; }
      var waiting = document.querySelectorAll('[data-reveal]:not(.in)');
      for (var k = 0; k < waiting.length; k++) { show(waiting[k], k); }
      window.removeEventListener('scroll', atBottom);
    }
    window.addEventListener('scroll', atBottom, { passive: true });
    window.addEventListener('load', atBottom);
    atBottom();
  }

  /* ---------- 3. numbers that count up while their bar fills ---------- */

  function startCounters() {
    var rows = document.querySelectorAll('.bar-row');
    var counters = [];
    for (var i = 0; i < rows.length; i++) {
      var number = rows[i].querySelector('[data-count-to]');
      var fill = rows[i].querySelector('.bar i');
      if (!number) { continue; }
      counters.push({
        number: number,
        fill: fill,
        to: Number(number.getAttribute('data-count-to')),
        time: Number(number.getAttribute('data-count-seconds')) * 1000,
        unit: number.getAttribute('data-count-unit') || '',
        rangeFrom: Number(number.getAttribute('data-count-range-from')) || 0,
        finalText: number.textContent,
        finalWidth: fill ? parseFloat(fill.style.width) || 100 : 0
      });
    }
    if (!counters.length) { return; }
    // Visitors who asked their device for less motion simply see the finished numbers.
    if (window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches) { return; }

    // "7 hours", and once past the start of the range, "20 to 22 hours".
    function wording(counter, value) {
      var unit = counter.unit ? ' ' + counter.unit + (value === 1 ? '' : 's') : '';
      if (counter.rangeFrom && value > counter.rangeFrom) { return counter.rangeFrom + ' to ' + value + unit; }
      return value + unit;
    }

    function draw(counter, progress) {
      if (progress >= 1) {
        counter.number.textContent = counter.finalText;
        if (counter.fill) { counter.fill.style.width = counter.finalWidth + '%'; }
        return;
      }
      var value = 1 + Math.floor((counter.to - 1) * progress);
      counter.number.textContent = wording(counter, value);
      if (counter.fill) { counter.fill.style.width = (counter.finalWidth * progress) + '%'; }
    }

    // Starting position: both at 1 with empty bars.
    for (var k = 0; k < counters.length; k++) { draw(counters[k], 0); }

    function run() {
      var began = null;
      function frame(now) {
        if (began === null) { began = now; }
        var busy = false;
        for (var c = 0; c < counters.length; c++) {
          var progress = Math.min((now - began) / counters[c].time, 1);
          draw(counters[c], progress);
          if (progress < 1) { busy = true; }
        }
        if (busy) { requestAnimationFrame(frame); }
      }
      requestAnimationFrame(frame);

      // Safety net: whatever happens, the finished numbers are in place once the time is up.
      var longest = 0;
      for (var m = 0; m < counters.length; m++) { longest = Math.max(longest, counters[m].time); }
      setTimeout(function () {
        for (var n = 0; n < counters.length; n++) { draw(counters[n], 1); }
      }, longest + 400);
    }

    // Begin when the box is on screen, after a short pause so it has faded in.
    var box = counters[0].number.closest('.compare') || counters[0].number;
    var seen = new IntersectionObserver(function (entries) {
      for (var e = 0; e < entries.length; e++) {
        if (entries[e].isIntersecting) {
          seen.disconnect();
          setTimeout(run, 700);
          return;
        }
      }
    }, { threshold: 0.4 });
    seen.observe(box);
  }

  function startAll() {
    startReveal();
    startCounters();
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', startAll);
  } else {
    startAll();
  }
})();
