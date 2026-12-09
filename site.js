// Experiment viewer in the hero, and live previews in the Lab section.
// Every experiment is its own page in /lab, loaded with ?embed into an iframe.
// Frames that scroll out of view are told to pause so only visible ones animate.
(() => {
  const frame = document.getElementById('viewer-frame');
  const openLink = document.getElementById('viewer-open');
  const tabs = [...document.querySelectorAll('.viewer-tabs [role="tab"]')];
  const post = (iframe, msg) => { try { iframe.contentWindow?.postMessage(msg, location.origin); } catch {} };

  // Some experiments are desktop layouts: render them at a virtual width and scale them down to fit.
  function fit(iframe) {
    const vw = Number(iframe.dataset.vw || 0);
    const box = iframe.parentElement;
    if (!vw || box.clientWidth >= vw) { iframe.classList.remove('scaled'); iframe.style.cssText = ''; return; }
    const s = box.clientWidth / vw;
    iframe.classList.add('scaled');
    iframe.style.width = vw + 'px';
    iframe.style.height = (box.clientHeight / s) + 'px';
    iframe.style.transform = `scale(${s})`;
  }

  function show(lab, { focusTab = false } = {}) {
    const tab = tabs.find(t => t.dataset.lab === lab);
    if (!tab) return;
    tabs.forEach(t => { const on = t === tab; t.setAttribute('aria-selected', String(on)); t.tabIndex = on ? 0 : -1; });
    if (focusTab) tab.focus();
    tab.scrollIntoView({ block: 'nearest', inline: 'nearest' });
    const src = `lab/${lab}/?embed`;
    if (!frame.src.endsWith(src)) frame.src = src;
    frame.dataset.vw = tab.dataset.vw || '';
    fit(frame);
    frame.title = `${tab.dataset.title} experiment`;
    openLink.href = `lab/${lab}/`;
    const pen = document.getElementById('viewer-codepen');
    if (tab.dataset.codepen) { pen.href = tab.dataset.codepen; pen.hidden = false; } else pen.hidden = true;
  }

  tabs.forEach((tab, i) => {
    tab.tabIndex = tab.getAttribute('aria-selected') === 'true' ? 0 : -1;
    tab.addEventListener('click', () => show(tab.dataset.lab));
    tab.addEventListener('keydown', e => {
      const move = { ArrowRight: 1, ArrowLeft: -1 }[e.key];
      if (e.key === 'Home' || e.key === 'End') { e.preventDefault(); show(tabs[e.key === 'Home' ? 0 : tabs.length - 1].dataset.lab, { focusTab: true }); }
      if (!move) return;
      e.preventDefault();
      show(tabs[(i + move + tabs.length) % tabs.length].dataset.lab, { focusTab: true });
    });
  });

  document.querySelectorAll('[data-play]').forEach(btn => btn.addEventListener('click', () => {
    show(btn.dataset.play);
    document.getElementById('top').scrollIntoView({ behavior: matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth' });
  }));

  // Lazy-load previews, and pause any frame that is off screen.
  const frames = [frame, ...document.querySelectorAll('.lab-preview iframe')];
  const visible = new WeakMap();
  const io = new IntersectionObserver(entries => {
    for (const { target, isIntersecting } of entries) {
      visible.set(target, isIntersecting);
      if (isIntersecting && !target.src && target.dataset.src) target.src = target.dataset.src;
      post(target, isIntersecting ? 'lab:play' : 'lab:pause');
    }
  }, { rootMargin: '120px 0px' });
  const ro = new ResizeObserver(() => frames.forEach(fit));
  frames.forEach(f => {
    ro.observe(f.parentElement);
    io.observe(f);
    f.addEventListener('load', () => post(f, visible.get(f) === false ? 'lab:pause' : 'lab:play'));
  });
})();
