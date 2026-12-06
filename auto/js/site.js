/* Alrecar Auto — shared behaviour: nav, menu, service slider, booking form */
(function () {
  const $ = (s, r = document) => r.querySelector(s), $$ = (s, r = document) => [...r.querySelectorAll(s)];
  const nav = $('[data-nav]');
  const onScroll = () => nav && nav.classList.toggle('is-scrolled', window.scrollY > 24);
  onScroll(); window.addEventListener('scroll', onScroll, { passive: true });
  const menu = $('[data-menu]'), sheet = $('[data-sheet]');
  if (menu && sheet) {
    const set = (o) => { menu.setAttribute('aria-expanded', String(o)); menu.setAttribute('aria-label', o ? 'Close menu' : 'Open menu'); sheet.classList.toggle('is-open', o); nav.classList.toggle('sheet-open', o); document.documentElement.style.overflow = o ? 'hidden' : ''; };
    menu.addEventListener('click', () => set(menu.getAttribute('aria-expanded') !== 'true'));
    document.addEventListener('keydown', (e) => { if (e.key === 'Escape') set(false); });
    $$('a', sheet).forEach((a) => a.addEventListener('click', () => set(false)));
  }
  $$('[data-year]').forEach((el) => { el.textContent = new Date().getFullYear(); });
  $$('[data-rail]').forEach((rail) => {
    const track = $('[data-track]', rail), items = $$('[data-tile]', rail), dashes = $$('[data-dashes] span', rail), prev = $('[data-prev]', rail), next = $('[data-next]', rail);
    const step = () => (items[1] ? items[1].offsetLeft - items[0].offsetLeft : track.clientWidth);
    const update = () => { const i = Math.round(track.scrollLeft / step()); dashes.forEach((d, k) => d.classList.toggle('is-on', k === i)); prev.disabled = track.scrollLeft < 4; next.disabled = track.scrollLeft + track.clientWidth >= track.scrollWidth - 4; };
    prev.addEventListener('click', () => track.scrollBy({ left: -step(), behavior: 'smooth' }));
    next.addEventListener('click', () => track.scrollBy({ left: step(), behavior: 'smooth' }));
    track.addEventListener('scroll', () => requestAnimationFrame(update), { passive: true });
    window.addEventListener('resize', update);
    let down = false, sx = 0, sl = 0, moved = false;
    track.addEventListener('pointerdown', (e) => { if (e.pointerType !== 'mouse') return; down = true; moved = false; sx = e.clientX; sl = track.scrollLeft; track.style.scrollSnapType = 'none'; });
    window.addEventListener('pointermove', (e) => { if (!down) return; const dx = e.clientX - sx; if (Math.abs(dx) > 4) moved = true; track.scrollLeft = sl - dx; });
    window.addEventListener('pointerup', () => { if (!down) return; down = false; track.style.scrollSnapType = ''; });
    track.addEventListener('click', (e) => { if (moved) { e.preventDefault(); moved = false; } }, true);
    track.addEventListener('keydown', (e) => { if (e.key === 'ArrowRight') { e.preventDefault(); next.click(); } if (e.key === 'ArrowLeft') { e.preventDefault(); prev.click(); } });
    update();
  });
  const form = $('[data-contact]');
  if (form) {
    const svc = new URLSearchParams(location.search).get('service');
    if (svc && form.service.querySelector(`option[value="${svc}"]`)) form.service.value = svc;
    const err = $('[data-error]', form), status = $('[data-status]', form);
    form.addEventListener('submit', (e) => {
      e.preventDefault();
      const bad = [];
      ['name', 'email', 'message'].forEach((n) => { const el = form[n]; const ok = n === 'email' ? /.+@.+\..+/.test(el.value.trim()) : el.value.trim().length > 1; el.setAttribute('aria-invalid', String(!ok)); if (!ok) bad.push(n); });
      if (bad.length) { err.textContent = bad.includes('email') && form.email.value ? 'That email address doesn’t look complete. Check it and try again.' : 'Add your name, email and what the car is doing so we can reply.'; form[bad[0]].focus(); return; }
      err.textContent = '';
      const subject = `${form.service.selectedOptions[0].text} — ${form.car.value || 'car'}${form.plate.value ? ' (' + form.plate.value + ')' : ''}`;
      const body = `${form.message.value}\n\nCar: ${form.car.value || '—'}\nPlate: ${form.plate.value || '—'}\n\n— ${form.name.value}\n${form.email.value}${form.phone.value ? ' · ' + form.phone.value : ''}`;
      window.location.href = `mailto:info@alrecar.nl?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(body)}`;
      status.textContent = 'Your email app should open now with the request filled in. Nothing happened? Call +31 416 283 126.';
    });
  }
})();
