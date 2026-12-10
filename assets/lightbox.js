/* Full-screen image viewer for the project galleries. */
(function () {
  var lb, imgEl, countEl, closeBtn, prevBtn, nextBtn;
  var items = [], idx = 0, lastFocus = null, savedY = 0;
  var downX = 0, downY = 0, moved = false, touchX = 0, touchY = 0;

  function build() {
    lb = document.createElement('div');
    lb.id = 'pf-lb';
    lb.setAttribute('role', 'dialog');
    lb.setAttribute('aria-modal', 'true');
    lb.setAttribute('aria-label', 'Image viewer');
    lb.tabIndex = -1;
    lb.innerHTML =
      '<button class="pf-lb-btn pf-lb-close" type="button" aria-label="Close image viewer">' +
        '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M6 6l12 12M18 6L6 18"/></svg>' +
      '</button>' +
      '<button class="pf-lb-btn pf-lb-prev" type="button" aria-label="Previous image">' +
        '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M15 5l-7 7 7 7"/></svg>' +
      '</button>' +
      '<button class="pf-lb-btn pf-lb-next" type="button" aria-label="Next image">' +
        '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M9 5l7 7-7 7"/></svg>' +
      '</button>' +
      '<figure class="pf-lb-stage"><img class="pf-lb-img" alt=""></figure>' +
      '<div class="pf-lb-count" aria-live="polite"></div>';
    document.body.appendChild(lb);
    imgEl = lb.querySelector('.pf-lb-img');
    countEl = lb.querySelector('.pf-lb-count');
    closeBtn = lb.querySelector('.pf-lb-close');
    prevBtn = lb.querySelector('.pf-lb-prev');
    nextBtn = lb.querySelector('.pf-lb-next');

    imgEl.addEventListener('load', function () { imgEl.classList.add('ready'); });
    imgEl.addEventListener('click', function (e) { e.stopPropagation(); });
    closeBtn.addEventListener('click', close);
    prevBtn.addEventListener('click', function (e) { e.stopPropagation(); go(-1); });
    nextBtn.addEventListener('click', function (e) { e.stopPropagation(); go(1); });
    lb.addEventListener('click', function (e) { if (e.target === lb) close(); });

    lb.addEventListener('touchstart', function (e) {
      var t = e.changedTouches[0]; touchX = t.clientX; touchY = t.clientY;
    }, { passive: true });
    lb.addEventListener('touchend', function (e) {
      var t = e.changedTouches[0];
      var dx = t.clientX - touchX, dy = t.clientY - touchY;
      if (Math.abs(dx) > 45 && Math.abs(dx) > Math.abs(dy)) go(dx < 0 ? 1 : -1);
    }, { passive: true });
  }

  function show(i) {
    if (!items.length) return;
    idx = (i + items.length) % items.length;
    var el = items[idx];
    imgEl.classList.remove('ready');
    imgEl.alt = el.alt || '';
    imgEl.src = el.src;
    countEl.textContent = (idx + 1) + ' / ' + items.length;
    lb.setAttribute('aria-label', (el.alt || 'Image') + ', ' + (idx + 1) + ' of ' + items.length);
    [idx - 1, idx + 1].forEach(function (n) {
      var j = (n + items.length) % items.length;
      if (items[j]) { var pre = new Image(); pre.src = items[j].src; }
    });
  }

  function go(step) { show(idx + step); }

  function open(tile) {
    var strip = tile.closest('.pf-gal');
    if (!strip) return;
    var imgs = [].slice.call(strip.querySelectorAll('.pf-gal-tile img'));
    var at = imgs.indexOf(tile.querySelector('img'));
    if (at < 0) return;
    items = imgs.map(function (im) { return { src: im.currentSrc || im.src, alt: im.alt }; });
    if (!lb) build();
    lastFocus = tile;
    savedY = window.pageYOffset || document.documentElement.scrollTop || 0;
    document.body.style.top = (-savedY) + 'px';
    document.body.classList.add('pf-lb-lock');
    lb.classList.add('open');
    show(at);
    lb.focus({ preventScroll: true });
  }

  function close() {
    if (!lb || !lb.classList.contains('open')) return;
    lb.classList.remove('open');
    document.body.classList.remove('pf-lb-lock');
    document.body.style.top = '';
    window.scrollTo(0, savedY);
    if (lastFocus && lastFocus.focus) lastFocus.focus({ preventScroll: true });
  }

  document.addEventListener('pointerdown', function (e) {
    if (!e.target.closest || !e.target.closest('.pf-gal-tile')) return;
    downX = e.clientX; downY = e.clientY; moved = false;
  }, true);
  document.addEventListener('pointermove', function (e) {
    if (e.buttons === 0) return;
    if (Math.abs(e.clientX - downX) > 8 || Math.abs(e.clientY - downY) > 8) moved = true;
  }, true);

  document.addEventListener('click', function (e) {
    var tile = e.target.closest ? e.target.closest('.pf-gal-tile') : null;
    if (!tile) return;
    if (moved) { moved = false; return; }
    e.preventDefault();
    open(tile);
  });

  document.addEventListener('keydown', function (e) {
    if (!lb || !lb.classList.contains('open')) return;
    if (e.key === 'Escape') { e.preventDefault(); close(); }
    else if (e.key === 'ArrowRight') { e.preventDefault(); go(1); }
    else if (e.key === 'ArrowLeft') { e.preventDefault(); go(-1); }
    else if (e.key === 'Tab') {
      var f = [closeBtn, prevBtn, nextBtn];
      var i = f.indexOf(document.activeElement);
      e.preventDefault();
      f[(i + (e.shiftKey ? f.length - 1 : 1)) % f.length].focus();
    }
  });
})();
