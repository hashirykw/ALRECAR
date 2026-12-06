/* Alrecar Auto — shared behaviour: preloader, theme, nav dropdown, slider, booking form, chat assistant */
(function () {
  const $ = (s, r = document) => r.querySelector(s), $$ = (s, r = document) => [...r.querySelectorAll(s)];
  const root = document.documentElement;
  const store = { get: (k) => { try { return localStorage.getItem(k); } catch (e) { return null; } }, set: (k, v) => { try { localStorage.setItem(k, v); } catch (e) {} } };

  /* ---------- preloader: real progress (fonts, images, 3D), shown once per session ---------- */
  const pre = $('[data-preloader]');
  if (pre && !root.classList.contains('no-preload')) {
    const bar = $('[data-preload-bar]', pre), num = $('[data-preload-num]', pre);
    const needs3d = !!document.querySelector('[data-engine]');
    let shown = 0, target = 0.12, doneFlags = { fonts: false, load: false, scene: !needs3d };
    const start = performance.now();
    const bump = () => { const n = Object.values(doneFlags).filter(Boolean).length; target = Math.max(target, 0.12 + (n / 3) * 0.88); };
    (document.fonts ? document.fonts.ready : Promise.resolve()).then(() => { doneFlags.fonts = true; bump(); });
    window.addEventListener('load', () => { doneFlags.load = true; bump(); });
    document.addEventListener('alrecar:scene-ready', () => { doneFlags.scene = true; bump(); });
    const finish = () => { pre.classList.add('is-done'); try { sessionStorage.setItem('alrecar-loaded', '1'); } catch (e) {} setTimeout(() => pre.remove(), 900); };
    const tick = (now) => {
      const elapsed = now - start;
      if (elapsed > 2600) target = 1;               // never hold the page for long
      else if (target < 0.9) target = Math.min(0.9, target + 0.0025);
      shown += (target - shown) * 0.12;
      bar.style.transform = `scaleX(${shown.toFixed(3)})`;
      num.textContent = String(Math.round(shown * 100)).padStart(2, '0');
      if (target >= 1 && shown > 0.985 && elapsed > 650) { num.textContent = '100'; finish(); return; }
      requestAnimationFrame(tick);
    };
    requestAnimationFrame(tick);
  } else if (pre) { pre.remove(); }

  /* ---------- theme dock ---------- */
  const dockBtns = $$('[data-theme-set]');
  const syncDock = () => dockBtns.forEach((b) => b.setAttribute('aria-pressed', String(b.dataset.themeSet === (root.dataset.theme || 'dark'))));
  syncDock();
  dockBtns.forEach((b) => b.addEventListener('click', () => {
    root.dataset.theme = b.dataset.themeSet; store.set('alrecar-theme', root.dataset.theme); syncDock();
    document.dispatchEvent(new CustomEvent('alrecar:theme', { detail: root.dataset.theme }));
  }));

  /* ---------- nav ---------- */
  const nav = $('[data-nav]');
  const onScroll = () => nav && nav.classList.toggle('is-scrolled', window.scrollY > 24);
  onScroll(); window.addEventListener('scroll', onScroll, { passive: true });

  /* compact dropdown menu */
  const menuBtn = $('[data-menu]'), panel = $('[data-menu-panel]'), scrim = $('[data-menu-scrim]');
  if (menuBtn && panel) {
    const set = (o) => { menuBtn.setAttribute('aria-expanded', String(o)); menuBtn.setAttribute('aria-label', o ? 'Close menu' : 'Open menu'); panel.hidden = !o; if (scrim) scrim.hidden = !o; };
    menuBtn.addEventListener('click', (e) => { e.stopPropagation(); set(panel.hidden); });
    document.addEventListener('click', (e) => { if (!panel.hidden && !panel.contains(e.target)) set(false); });
    document.addEventListener('keydown', (e) => { if (e.key === 'Escape' && !panel.hidden) { set(false); menuBtn.focus(); } });
    window.addEventListener('resize', () => { if (window.innerWidth > 1000) set(false); });
  }

  $$('[data-year]').forEach((el) => { el.textContent = new Date().getFullYear(); });

  /* ---------- service slider ---------- */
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

  /* ---------- booking form → composed email ---------- */
  const form = $('[data-contact]');
  if (form) {
    const q = new URLSearchParams(location.search);
    const svc = q.get('service');
    if (svc && form.service.querySelector(`option[value="${svc}"]`)) form.service.value = svc;
    if (q.get('msg')) form.message.value = q.get('msg').slice(0, 600);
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

  /* ---------- chat assistant (automatic answers, hands off to a person) ---------- */
  const chat = $('[data-chat]');
  if (chat) {
    const fab = $('[data-chat-open]', chat), panelC = $('[data-chat-panel]', chat), log = $('[data-chat-log]', chat), chips = $('[data-chat-chips]', chat), cform = $('[data-chat-form]', chat), input = $('.chat__in', chat);
    const PHONE = '<a href="tel:+31416283126">+31 416 283 126</a>';
    const BOOK = '<a href="/contact">booking form</a>';
    const KB = [
      { k: ['book', 'appointment', 'afspraak', 'visit', 'reserve', 'plan'], a: `You can book through the ${BOOK} — add the car, plate and what it’s doing — or call ${PHONE}.` },
      { k: ['hour', 'open', 'time', 'when', 'monday', 'tijden', 'geopend'], a: `On Mondays we open at 06:30. Call ${PHONE} before you come so we can make room for the car.` },
      { k: ['where', 'address', 'location', 'adres', 'route', 'direction', 'find'], a: 'Rijnstraat 45, 4191 CK Geldermalsen, on the industrial strip by the Lingedijk. <a href="https://www.google.com/maps/dir/?api=1&destination=Rijnstraat+45,+4191+CK+Geldermalsen" rel="noopener">Get directions ↗</a>' },
      { k: ['price', 'cost', 'quote', 'how much', 'prijs', 'kosten', 'expensive', 'cheap'], a: `Every car is different, so we quote after a look at it. You hear the price before any work starts. Ask via the ${BOOK}.` },
      { k: ['brake', 'disc', 'pad', 'rem'], a: 'Brakes: discs, pads, calipers and lines, plus dampers, springs and bushes. <a href="/services#brakes">See brakes &amp; suspension</a>.' },
      { k: ['engine', 'motor', 'timing', 'gasket', 'rebuild', 'overheat', 'leak'], a: 'Engines are our favourite part of the job: timing, cooling, gaskets, seals and full rebuilds. <a href="/engine-lab">Take our V8 apart in 3D</a> or <a href="/services#engine">read about engine repair</a>.' },
      { k: ['light', 'warning', 'diagnos', 'fault', 'code', 'storing', 'lampje'], a: 'Warning light on? We read the fault codes, test the parts behind them and explain what we found before anything is replaced. <a href="/services#diagnostics">More on diagnostics</a>.' },
      { k: ['service', 'oil', 'onderhoud', 'maintenance', 'filter', 'apk', 'inspection'], a: 'Servicing covers oil and filters, fluids, belts and a full inspection, done to the manufacturer’s schedule. <a href="/services#maintenance">See servicing</a>.' },
      { k: ['tyre', 'tire', 'wheel', 'band', 'balanc'], a: 'Tyres fitted and balanced, wheels checked for damage and bearings for noise. <a href="/services#tyres">See tyres &amp; wheels</a>.' },
      { k: ['machin', 'head', 'skim', 'cylinder'], a: 'Machine work: cylinder heads skimmed and pressure-tested, mating faces made true, parts measured against spec. <a href="/services#machining">See machine work</a>.' },
      { k: ['phone', 'call', 'bel', 'contact', 'email', 'mail', 'person', 'human'], a: `Call ${PHONE} or email <a href="mailto:info@alrecar.nl">info@alrecar.nl</a>. A person picks up, not a bot.` },
      { k: ['hi', 'hello', 'hey', 'hallo', 'goedemorgen'], a: 'Hi! Ask me about booking, opening, prices, or what we repair.' },
    ];
    const CHIPS = ['Book a visit', 'Opening hours', 'Where are you?', 'What do you fix?', 'Prices'];
    const add = (html, who) => { const d = document.createElement('div'); d.className = `msg msg--${who}`; if (who === 'me') d.textContent = html; else d.innerHTML = html; log.appendChild(d); log.scrollTop = log.scrollHeight; };
    const answer = (q) => {
      const t = q.toLowerCase();
      if (/fix|repair|do you|what do|services|werk/.test(t)) return 'Six kinds of work: servicing, diagnostics, engine repair, machine work, brakes &amp; suspension, and tyres &amp; wheels. <a href="/services">See all services</a>.';
      let best = null, score = 0;
      for (const item of KB) { const s = item.k.reduce((n, k) => n + (t.includes(k) ? 1 : 0), 0); if (s > score) { score = s; best = item; } }
      return best ? best.a : `I’m not sure about that one. The quickest answer is from a person: call ${PHONE}, or send it through the ${BOOK}.`;
    };
    const ask = (q) => { if (!q.trim()) return; add(q, 'me'); setTimeout(() => add(answer(q), 'bot'), 260); };
    CHIPS.forEach((c) => { const b = document.createElement('button'); b.type = 'button'; b.textContent = c; b.addEventListener('click', () => ask(c)); chips.appendChild(b); });
    let greeted = false;
    const open = (o) => {
      panelC.hidden = !o; chat.classList.toggle('is-open', o); fab.setAttribute('aria-expanded', String(o));
      if (o) { if (!greeted) { add('Hi, this is Alrecar’s assistant. Ask about booking, opening, prices or repairs, or tap a question below.', 'bot'); greeted = true; } setTimeout(() => input.focus(), 50); } else fab.focus();
    };
    fab.addEventListener('click', () => open(true));
    $('[data-chat-close]', chat).addEventListener('click', () => open(false));
    document.addEventListener('keydown', (e) => { if (e.key === 'Escape' && !panelC.hidden) open(false); });
    cform.addEventListener('submit', (e) => { e.preventDefault(); ask(input.value); input.value = ''; });
  }
})();
