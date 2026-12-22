/*
  Animations for the website.

  1. Tab changes: works out whether the visitor is moving to a later or an
     earlier tab, so the page can slide in from the matching side.
  2. Scrolling: anything in the pages marked with data-reveal starts hidden
     and slides into view when it is scrolled onto the screen.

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

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', startReveal);
  } else {
    startReveal();
  }
})();
