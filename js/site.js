/* Alrecar — shared page behaviour (nav, menu sheet, range rail, range index, contact form) */
(function () {
  const $ = (s, r = document) => r.querySelector(s);
  const $$ = (s, r = document) => [...r.querySelectorAll(s)];

  /* nav: denser background once the page moves */
  const nav = $('[data-nav]');
  const onScroll = () => nav && nav.classList.toggle('is-scrolled', window.scrollY > 24);
  onScroll();
  window.addEventListener('scroll', onScroll, { passive: true });

  /* mobile menu sheet */
  const menuBtn = $('[data-menu]'), sheet = $('[data-sheet]');
  if (menuBtn && sheet) {
    const set = (open) => {
      menuBtn.setAttribute('aria-expanded', String(open));
      menuBtn.setAttribute('aria-label', open ? 'Close menu' : 'Open menu');
      sheet.classList.toggle('is-open', open);
      nav.classList.toggle('sheet-open', open);
      document.documentElement.style.overflow = open ? 'hidden' : '';
    };
    menuBtn.addEventListener('click', () => set(menuBtn.getAttribute('aria-expanded') !== 'true'));
    document.addEventListener('keydown', (e) => { if (e.key === 'Escape') set(false); });
    $$('a', sheet).forEach((a) => a.addEventListener('click', () => set(false)));
  }

  /* year */
  $$('[data-year]').forEach((el) => { el.textContent = new Date().getFullYear(); });

  /* range rail */
  $$('[data-rail]').forEach((rail) => {
    const track = $('[data-track]', rail), tiles = $$('[data-tile]', rail), dashes = $$('[data-dashes] span', rail);
    const prev = $('[data-prev]', rail), next = $('[data-next]', rail);
    const step = () => (tiles[1] ? tiles[1].offsetLeft - tiles[0].offsetLeft : track.clientWidth);
    const update = () => {
      const i = Math.round(track.scrollLeft / step());
      dashes.forEach((d, k) => d.classList.toggle('is-on', k === i));
      prev.disabled = track.scrollLeft < 4;
      next.disabled = track.scrollLeft + track.clientWidth >= track.scrollWidth - 4;
    };
    prev.addEventListener('click', () => track.scrollBy({ left: -step(), behavior: 'smooth' }));
    next.addEventListener('click', () => track.scrollBy({ left: step(), behavior: 'smooth' }));
    track.addEventListener('scroll', () => requestAnimationFrame(update), { passive: true });
    window.addEventListener('resize', update);
    // drag to scroll with a mouse
    let down = false, sx = 0, sl = 0, moved = false;
    track.addEventListener('pointerdown', (e) => { if (e.pointerType !== 'mouse') return; down = true; moved = false; sx = e.clientX; sl = track.scrollLeft; track.style.scrollSnapType = 'none'; });
    window.addEventListener('pointermove', (e) => { if (!down) return; const dx = e.clientX - sx; if (Math.abs(dx) > 4) moved = true; track.scrollLeft = sl - dx; });
    window.addEventListener('pointerup', () => { if (!down) return; down = false; track.style.scrollSnapType = ''; });
    track.addEventListener('click', (e) => { if (moved) { e.preventDefault(); moved = false; } }, true);
    track.addEventListener('keydown', (e) => {
      if (e.key === 'ArrowRight') { e.preventDefault(); next.click(); }
      if (e.key === 'ArrowLeft') { e.preventDefault(); prev.click(); }
    });
    update();
  });

  /* range index highlight */
  const idx = $$('[data-idx]');
  if (idx.length) {
    const map = new Map(idx.map((a) => [a.getAttribute('href').slice(1), a]));
    const io = new IntersectionObserver((entries) => {
      entries.forEach((en) => {
        if (en.isIntersecting) {
          idx.forEach((a) => a.classList.remove('is-on'));
          const a = map.get(en.target.id);
          if (a) { a.classList.add('is-on'); if (a.parentElement.scrollWidth > a.parentElement.clientWidth) a.scrollIntoView({ block: 'nearest', inline: 'center' }); }
        }
      });
    }, { rootMargin: '-40% 0px -55% 0px' });
    $$('[data-product]').forEach((p) => io.observe(p));
  }

  /* contact form → composed email (no data leaves the page until the visitor sends it) */
  const form = $('[data-contact]');
  if (form) {
    const params = new URLSearchParams(location.search);
    const topic = params.get('topic');
    if (topic && form.topic.querySelector(`option[value="${topic}"]`)) form.topic.value = topic;
    const cfg = params.get('cart');
    if (cfg) {
      try {
        const c = JSON.parse(cfg);
        form.message.value = `I'd like a quote for this cart:\n• Capacity: ${c.cap} L\n• Plastic parts: ${c.colour}\n• On the handle: ${c.text || '—'}\n• Coin lock: ${c.lock ? 'yes' : 'no'}\n• Crate rack: ${c.rack ? 'yes' : 'no'}\n• Quantity: \n\nDelivery address / store: `;
      } catch (e) { /* ignore malformed link */ }
    }
    const err = $('[data-error]', form), status = $('[data-status]', form);
    form.addEventListener('submit', (e) => {
      e.preventDefault();
      const bad = [];
      ['name', 'email', 'message'].forEach((n) => {
        const el = form[n];
        const ok = n === 'email' ? /.+@.+\..+/.test(el.value.trim()) : el.value.trim().length > 1;
        el.setAttribute('aria-invalid', String(!ok));
        if (!ok) bad.push(n);
      });
      if (bad.length) {
        err.textContent = bad.includes('email') && form.email.value ? 'That email address doesn’t look complete. Check it and try again.' : 'Add your name, email and a message so we can reply.';
        form[bad[0]].focus();
        return;
      }
      err.textContent = '';
      const subject = `${form.topic.selectedOptions[0].text} — ${form.company.value || form.name.value}`;
      const bodyTxt = `${form.message.value}\n\n— ${form.name.value}${form.company.value ? ', ' + form.company.value : ''}\n${form.email.value}${form.phone.value ? ' · ' + form.phone.value : ''}`;
      window.location.href = `mailto:info@alrecar.nl?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(bodyTxt)}`;
      status.textContent = 'Your email app should open now with the message filled in. Nothing happened? Call +31 416 283 126.';
    });
  }
})();
