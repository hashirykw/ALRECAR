#!/usr/bin/env python3
"""Builds the Alrecar Auto (car variant) multi-page site into ./auto-site."""
import pathlib
OUT = pathlib.Path(__file__).resolve().parent.parent / "auto"
SITE = "https://alrecar-auto.nexlyr.solutions"
PHONE = "+31 416 283 126"; PHONE_HREF = "tel:+31416283126"; EMAIL = "info@alrecar.nl"
ADDR = "Rijnstraat 45, 4191 CK Geldermalsen"
ARROW = '<svg class="arrow" width="16" height="16" viewBox="0 0 16 16" aria-hidden="true"><path d="M2 8h11M9 3.5 13.5 8 9 12.5" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="square"/></svg>'
ARROW_L = '<svg width="16" height="16" viewBox="0 0 16 16" aria-hidden="true"><path d="M14 8H3M7 3.5 2.5 8 7 12.5" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="square"/></svg>'
NAV = [("services", "Services", ""), ("engine-lab", "Engine lab", '<span class="tag3d">3D</span>'), ("workshop", "Workshop", ""), ("about", "About", ""), ("contact", "Contact", "")]

SERVICES = [
    ("maintenance", "Maintenance &amp; servicing", "Servicing", "garage", "Oil and filters, fluids, belts and a full inspection, done to the manufacturer’s schedule.",
     [("Oil &amp; filters", "Engine oil, oil, air and cabin filters"), ("Fluids", "Coolant, brake fluid, gearbox oil"), ("Inspection", "Lights, tyres, brakes, leaks, play")]),
    ("diagnostics", "Diagnostics", "Diagnostics", "coupe", "Warning light on? We read the fault codes, test the parts behind them and explain what we found before anything is replaced.",
     [("Fault codes", "Read, logged and cleared"), ("Testing", "Sensors, wiring, ignition, fuel"), ("Report", "What it is, what it costs, what can wait")]),
    ("engine", "Engine repair", "Engines", "engine-hands", "From a leaking gasket to a full rebuild. Timing, cooling, gaskets, seals and the work nobody else wants to take apart.",
     [("Timing", "Belts, chains, tensioners"), ("Cooling", "Pumps, thermostats, radiators"), ("Rebuilds", "Stripped, measured, rebuilt")]),
    ("machining", "Machine work", "Machining", "engine-still", "A machine workshop at heart. Cylinder heads skimmed, surfaces made true and parts brought back to spec.",
     [("Cylinder heads", "Skimmed and pressure-tested"), ("Surfaces", "Flywheels, flanges, mating faces"), ("Parts", "Measured against spec")]),
    ("brakes", "Brakes &amp; suspension", "Brakes", "brakes", "Discs, pads, calipers and lines, plus the dampers, springs and bushes that keep a car settled.",
     [("Brakes", "Discs, pads, calipers, lines"), ("Suspension", "Dampers, springs, bushes"), ("Steering", "Joints, racks, play")]),
    ("tyres", "Tyres &amp; wheels", "Wheels", "garage", "Tyres fitted and balanced, wheels checked for damage and bearings for noise.",
     [("Tyres", "Fitting and balancing"), ("Wheels", "Damage and runout checks"), ("Bearings", "Noise and play")]),
]

CARD = ["Servicing", "Diagnostics", "Engine repair", "Machine work", "Brakes", "Tyres &amp; wheels"]

OG = {"": "home", "services": "services", "engine-lab": "engine-lab", "workshop": "workshop", "about": "about", "contact": "contact"}

def head(title, desc, path, extra=""):
    url = SITE + ("/" + path if path else "/")
    og = f"{SITE}/img/og/og-{OG.get(path, 'home')}.jpg"
    return f"""<!doctype html>
<html lang="en" data-theme="dark">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1, viewport-fit=cover">
<title>{title}</title>
<meta name="description" content="{desc}">
<link rel="canonical" href="{url}">
<meta name="theme-color" content="#0f1114">
<script>try{{var t=localStorage.getItem('alrecar-theme');if(t==='light'||t==='dark')document.documentElement.dataset.theme=t;if(sessionStorage.getItem('alrecar-loaded'))document.documentElement.classList.add('no-preload');}}catch(e){{}}</script>
<meta property="og:type" content="website"><meta property="og:site_name" content="Alrecar Service &amp; Repair">
<meta property="og:title" content="{title}"><meta property="og:description" content="{desc}"><meta property="og:url" content="{url}">
<meta property="og:image" content="{og}"><meta property="og:image:width" content="1200"><meta property="og:image:height" content="630"><meta property="og:image:alt" content="{title}">
<meta name="twitter:card" content="summary_large_image"><meta name="twitter:title" content="{title}"><meta name="twitter:description" content="{desc}"><meta name="twitter:image" content="{og}">
<link rel="icon" href="/img/favicon.svg" type="image/svg+xml">
<link rel="preload" href="/fonts/archivo-var.woff2" as="font" type="font/woff2" crossorigin>
<link rel="preload" href="/fonts/geist-var.woff2" as="font" type="font/woff2" crossorigin>
<link rel="stylesheet" href="/css/auto.css">
{extra}
<script defer src="/js/site.js"></script>
</head>
"""

PRELOADER = """<div class="preloader" data-preloader aria-hidden="true">
  <div class="preloader__inner">
    <span class="preloader__word">ALRECAR</span>
    <span class="preloader__bar"><i data-preload-bar></i></span>
    <span class="preloader__meta"><span class="mono">Service &amp; Repair · Geldermalsen</span><span class="mono num" data-preload-num>00</span></span>
  </div>
</div>
"""

THEME = """<div class="theme-dock" role="group" aria-label="Colour theme" data-theme-dock>
  <span class="theme-dock__thumb" aria-hidden="true"></span>
  <button type="button" data-theme-set="dark" aria-pressed="true"><svg width="16" height="16" viewBox="0 0 24 24" aria-hidden="true"><path d="M20 14.5A8 8 0 0 1 9.5 4a8 8 0 1 0 10.5 10.5z" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linejoin="round"/></svg><span>Dark</span></button>
  <button type="button" data-theme-set="light" aria-pressed="false"><svg width="16" height="16" viewBox="0 0 24 24" aria-hidden="true"><circle cx="12" cy="12" r="4" fill="none" stroke="currentColor" stroke-width="1.7"/><path d="M12 2v3M12 19v3M2 12h3M19 12h3M4.9 4.9l2.1 2.1M17 17l2.1 2.1M4.9 19.1 7 17M17 7l2.1-2.1" stroke="currentColor" stroke-width="1.7"/></svg><span>Light</span></button>
</div>
"""

CHAT = """<div class="chat" data-chat>
  <button class="chat__fab" type="button" aria-expanded="false" aria-controls="chat-panel" data-chat-open><span class="chat__pulse" aria-hidden="true"></span><svg width="20" height="20" viewBox="0 0 24 24" aria-hidden="true"><path d="M4 5h16v11H9l-5 4z" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linejoin="round"/></svg><span class="chat__fab-label">Ask us</span></button>
  <section class="chat__panel" id="chat-panel" role="dialog" aria-label="Alrecar assistant" hidden data-chat-panel>
    <header class="chat__head"><div><strong>Alrecar assistant</strong><span class="mono">Automatic answers · a person replies by phone</span></div><button class="chat__x" type="button" aria-label="Close chat" data-chat-close>×</button></header>
    <div class="chat__log" data-chat-log aria-live="polite"></div>
    <div class="chat__chips" data-chat-chips></div>
    <form class="chat__form" data-chat-form><label class="sr-only" for="chat-in">Your question</label><input id="chat-in" class="chat__in" autocomplete="off" placeholder="Ask about booking, hours, repairs…" maxlength="300"><button class="chat__send" type="submit" aria-label="Send">↗</button></form>
  </section>
</div>
"""

def nav(cur):
    links = "".join(f'<li><a href="/{s}"{" aria-current=\"page\"" if s == cur else ""}>{l}{t}</a></li>' for s, l, t in NAV)
    menu = "".join(f'<li><a href="/{s}"{" aria-current=\"page\"" if s == cur else ""}><span>{l}</span><span class="mono">0{i+1}</span></a></li>' for i, (s, l, t) in enumerate(NAV))
    return f"""<a class="skip" href="#main">Skip to content</a>
<header class="nav" data-nav>
  <a class="brand" href="/" aria-label="Alrecar — home"><span class="brand__word">ALRECAR</span><span class="brand__bar" aria-hidden="true"><i></i><i></i></span><span class="brand__sub">Service &amp; Repair</span></a>
  <nav aria-label="Main"><ul class="nav__links">{links}</ul></nav>
  <div class="nav__right">
    <a class="btn btn--light nav__cta" href="/contact">Book a visit</a>
    <div class="menu">
      <button class="nav__menu" type="button" aria-expanded="false" aria-controls="menu-panel" aria-label="Open menu" data-menu><span></span></button>
      <div class="menu__scrim" data-menu-scrim hidden></div>
      <div class="menu__panel" id="menu-panel" data-menu-panel hidden>
        <ul>{menu}</ul>
        <a class="btn btn--red menu__cta" href="/contact">Book a visit {ARROW}</a>
        <p class="mono menu__foot"><a href="{PHONE_HREF}">{PHONE}</a></p>
      </div>
    </div>
  </div>
</header>
"""

def footer():
    return f"""<footer class="foot">
  <div class="wrap">
    <p class="foot__mark" aria-hidden="true">Alrecar</p>
    <div class="foot__lines" aria-hidden="true"><i></i><i></i></div>
    <div class="foot__grid">
      <div><h3>Workshop</h3><address>Alrecar B.V. · Service &amp; Repair Europe B.V.<br>{ADDR}<br>Netherlands</address></div>
      <div><h3>Talk to us</h3><div class="foot__nav"><a class="link" href="{PHONE_HREF}">{PHONE}</a><a class="link" href="mailto:{EMAIL}">{EMAIL}</a><span>Monday from 06:30 · call ahead</span></div></div>
      <div><h3>Pages</h3><div class="foot__nav">{''.join(f'<a href="/{s}">{l}</a>' for s, l, t in NAV)}</div></div>
    </div>
    <div class="foot__base">
      <details class="credits"><summary>3D models · credits</summary>
        <ul>
          <li>Engine: built in code for this site.</li>
          <li>Sports coupé: <a href="https://sketchfab.com/3d-models/free-porsche-911-carrera-4s-d01b254483794de3819786d93e0e1ebf" rel="noopener">“(FREE) Porsche 911 Carrera 4S”</a> by Karol Miklas · <a href="https://creativecommons.org/licenses/by-sa/4.0/" rel="noopener">CC BY-SA 4.0</a> · paint colour changed</li>
          <li>Supercar: <a href="https://sketchfab.com/3d-models/audi-r8-e17e438f076f4427a58d93aa779edaed" rel="noopener">“Audi R8”</a> by wallon · <a href="https://creativecommons.org/licenses/by/4.0/" rel="noopener">CC BY 4.0</a> · paint colour changed</li>
          <li>SUV: <a href="https://sketchfab.com/3d-models/2023-land-rover-range-rover-sport-7d8bd24688b54c31a05d7b1a1f850145" rel="noopener">“2023 Land Rover Range Rover Sport”</a> by tonielpro520 · <a href="https://creativecommons.org/licenses/by/4.0/" rel="noopener">CC BY 4.0</a> · paint colour changed</li>
        </ul>
      </details>
      <p class="mono">© <span data-year>2026</span> Alrecar B.V.</p>
      <a class="nexlyr" href="https://nexlyr.solutions" rel="noopener" aria-label="Website by Nexlyr Solutions">
        <img src="/img/nexlyr-logo.svg" alt="" width="22" height="35" loading="lazy">
        <span class="nexlyr__txt"><span>Website by</span><strong>Nexlyr Solutions</strong></span>
        <span class="nexlyr__btn">Connect</span>
      </a>
    </div>
  </div>
</footer>
"""

def page(path, title, desc, cur, body, scripts="", extra=""):
    html = head(title, desc, path, extra) + "<body>\n" + PRELOADER + nav(cur) + '<main id="main">\n' + body + "\n</main>\n" + footer() + THEME + CHAT + scripts + "\n</body>\n</html>\n"
    (OUT / ((path or "index") + ".html")).write_text(html); print("wrote", path or "index", len(html))

def pic(name, alt, cls="", lazy=True, w=1376, h=768):
    return (f'<picture><source media="(max-width: 760px)" srcset="/img/{name}-m.webp"><img{f" class={chr(34)}{cls}{chr(34)}" if cls else ""} src="/img/{name}.webp" alt="{alt}" width="{w}" height="{h}" {"loading=\"lazy\" " if lazy else "fetchpriority=\"high\" "}decoding="async"></picture>')

def closer(title="Book your car in."):
    return f"""<section class="closer"><div class="wrap">
  <h2 class="wide closer__title">{title}</h2>
  <div class="closer__row"><a class="closer__phone num" href="{PHONE_HREF}">{PHONE}</a><a class="btn btn--red" href="/contact">Book a visit {ARROW}</a><a class="link" href="mailto:{EMAIL}">{EMAIL}</a></div>
</div></section>"""

# ---------------------------------------------------------------- home
def home():
    tiles = [("01", "Services", "/services", "Six workshops in one", ""), ("02", "Engine lab", "/engine-lab", "Take it apart in 3D", '<span class="tag3d">3D</span>'),
             ("03", "Workshop", "/workshop", "Geldermalsen", ""), ("04", "About", "/about", "Who works here", ""),
             ("05", "Contact", "/contact", "Book a visit", ""), ("06", "Call us", PHONE_HREF, PHONE, "")]
    tile_html = "".join(f'<a class="tile{" tile--red" if n == "06" else ""}" href="{h}"><span class="tile__n">{n}</span><span class="tile__t">{t}{tag}</span><span class="tile__s"><span>{s}</span>{ARROW}</span></a>' for n, t, h, s, tag in tiles)
    cards = ""
    for i, (slug, title, short, img, line, _) in enumerate(SERVICES):
        src = f"/img/{img}.webp" if img != "engine-still" else "/img/engine-still.webp"
        cards += f"""
      <a class="card" href="/services#{slug}" data-tile>
        <div class="card__media"><img src="{src}" alt="" width="1376" height="768" loading="lazy" decoding="async"><span class="card__frame" aria-hidden="true"></span>
          <div class="card__top"><span class="mono">Alrecar · Geldermalsen</span><span class="card__no num">{i+1:02d}</span></div>
          <h3 class="card__big">{CARD[i]}</h3></div>
        <div class="card__body"><p>{line}</p><span class="go" aria-hidden="true">{ARROW}</span></div>
      </a>"""
    dashes = "".join("<span></span>" for _ in SERVICES)
    body = f"""
<section class="wrap hero" aria-labelledby="hero-title">
  <div class="hero__copy">
    <p class="mono dot rise">{ADDR}</p>
    <h1 class="wide hero__title rise" id="hero-title"><span>Built</span><span>to run<span class="red">.</span></span></h1>
    <p class="lede rise rise-2">Service, repair and machine work for cars that are meant to be driven. One workshop on the Rijnstraat in Geldermalsen.</p>
    <nav class="tiles rise rise-3" aria-label="Pages">{tile_html}</nav>
  </div>
  <div class="hero__stage" data-engine-stage>
    <div class="hero__glow" aria-hidden="true"></div>
    <img src="/img/engine-hero.webp" alt="" width="1200" height="1000" fetchpriority="high" decoding="async">
    <canvas data-engine aria-label="3D engine. Move your cursor over it."></canvas>
    <p class="hero__hint mono">Hover the engine</p>
  </div>
</section>

<section class="cine" aria-labelledby="cine-title">
  {pic("garage", "A silver sports car raised on a lift in a dark workshop lit by a red light strip")}
  <div class="wrap cine__inner">
    <h2 class="wide display-s" id="cine-title">Precision is<br>the whole job.</h2>
    <p class="lede">Every car is checked, measured and tested before and after the work. You get it back running right, with a clear account of what was done.</p>
    <div class="facts">
      <div><strong>4.8 <span class="red">★</span></strong><span class="mono">On Google</span></div>
      <div><strong>06:30</strong><span class="mono">Monday opening</span></div>
      <div><strong>Rijnstraat 45</strong><span class="mono">Geldermalsen</span></div>
    </div>
  </div>
</section>

<section class="section" aria-labelledby="svc-title">
  <div class="wrap">
    <div class="head head--split"><h2 class="h2" id="svc-title">What we do</h2><p class="body">Six kinds of work under one roof, from a routine service to a full engine rebuild.</p></div>
    <div class="slider" data-rail>
      <div class="slider__track" data-track tabindex="0" aria-label="Services">{cards}
      </div>
      <div class="ctrl"><div class="dashes" data-dashes aria-hidden="true">{dashes}</div>
        <div class="btns"><button class="icon-btn" type="button" data-prev aria-label="Previous service">{ARROW_L}</button><button class="icon-btn" type="button" data-next aria-label="Next service">{ARROW.replace('class="arrow" ', '')}</button></div></div>
    </div>
  </div>
</section>

<section class="section section--rule" aria-labelledby="lab-title">
  <div class="wrap split">
    <figure class="photo" style="margin:0">{pic("engine-hands", "Gloved hands tightening a bolt on a silver V8 engine")}<figcaption class="mono">Engine work · Geldermalsen</figcaption></figure>
    <div class="head" style="margin:0">
      <p class="mono dot">Engine lab</p>
      <h2 class="wide display-s" id="lab-title">Every part, on the table.</h2>
      <p class="body">Take our V8 apart in 3D: block, heads, valve covers, intake, accessory drive, headers and sump. It’s how we work on yours, one part at a time.</p>
      <div><a class="btn btn--light" href="/engine-lab">Open the engine lab {ARROW}</a></div>
    </div>
  </div>
</section>

<section class="mega" aria-labelledby="mega-title">
  <div class="mega__word" aria-hidden="true">Driven</div>
  <div class="mega__img">{pic("coupe", "A dark grey coupé seen from above on a black floor")}</div>
  <div class="wrap mega__cap">
    <h2 class="h2" id="mega-title">Cars meant to be driven.</h2>
    <p class="body">Daily drivers, weekend cars and everything in between. If it has an engine and four wheels, bring it in.</p>
  </div>
</section>

<section class="showroom" aria-labelledby="sr-title" data-sr-section>
  <div class="showroom__sticky">
    <div class="wrap">
      <div class="head head--split showroom__head"><h2 class="h2" id="sr-title">In the workshop</h2><p class="body">Keep scrolling to bring the next car onto the turntable. Every finish here is matte or satin.</p></div>
      <div class="showroom__view" data-showroom>
        <span class="showroom__n num" data-sr-n aria-hidden="true">01</span>
        <div class="showroom__label glass"><strong data-sr-name>Sports coupé</strong><span class="swatchline mono"><i data-sr-sw style="--sw:#3b3e43"></i><span data-sr-finish>Matte graphite</span></span></div>
        <canvas data-cars aria-label="3D car on a turntable. Scroll to change car, drag to rotate."></canvas>
        <p class="showroom__loading mono" data-sr-loading>Loading the car…</p>
      </div>
      <div class="ctrl"><div class="dashes" data-sr-dashes aria-hidden="true"><span class="is-on"></span><span></span><span></span></div>
        <div class="btns"><button class="icon-btn" type="button" data-sr-prev aria-label="Previous car">{ARROW_L}</button><button class="icon-btn" type="button" data-sr-next aria-label="Next car">{ARROW.replace('class="arrow" ', '')}</button></div></div>
    </div>
  </div>
</section>

<section class="section section--rule" aria-label="Google rating">
  <div class="wrap rating">
    <strong class="num">4.8</strong>
    <div><p class="stars" aria-label="4.8 out of 5 stars">★★★★★</p><p class="mono">From 8 reviews on Google</p></div>
    <a class="link" href="https://www.google.com/maps/search/?api=1&amp;query=Alrecar+B.V.+Service+%26+Repair+Europe+B.V.+Geldermalsen" rel="noopener">Read the reviews ↗</a>
  </div>
</section>
""" + closer()
    page("", "Alrecar — Car service, repair & machine work · Geldermalsen", "Car servicing, diagnostics, engine repair and machine work at Rijnstraat 45, Geldermalsen. Call +31 416 283 126.", "", body,
         scripts='<script type="module" src="/js/home.js"></script>', extra='<link rel="modulepreload" href="/js/home.js">')

# ---------------------------------------------------------------- services
def services():
    blocks = ""
    for i, (slug, title, short, img, line, items) in enumerate(SERVICES):
        media = (f'<figure class="photo" style="margin:0">{pic(img, "")}</figure>' if img != "engine-still"
                 else '<figure class="photo" style="margin:0"><img src="/img/engine-still.webp" alt="The 3D V8 engine from our engine lab" width="1376" height="768" loading="lazy" decoding="async"></figure>')
        li = "".join(f"<li><span>{a}</span><span>{b}</span></li>" for a, b in items)
        blocks += f"""
    <article class="svc" id="{slug}">
      <div class="svc__media">{media}</div>
      <div class="svc__body"><p class="svc__n">{i+1:02d} / {short}</p><h2 class="h2">{title}</h2><p class="body">{line}</p><ul class="list">{li}</ul></div>
    </article>"""
    body = f"""
<header class="page-head"><div class="wrap"><div class="page-head__inner">
  <p class="crumb mono"><a href="/">Alrecar</a><span aria-hidden="true">/</span><span>Services</span></p>
  <h1 class="wide display rise">Services</h1>
  <p class="lede rise rise-2">Six kinds of work, one workshop. Tell us what the car is doing and we’ll tell you what it needs.</p>
</div></div><div class="page-head__ghost" aria-hidden="true">Repair</div></header>
<section class="section" style="padding-top:0"><div class="wrap">{blocks}
</div></section>
<section class="section section--rule"><div class="wrap">
  <div class="head"><h2 class="h2">How a visit works</h2></div>
  <ol class="steps">
    <li><strong>Book</strong><span>Call or send the form with your car and the problem.</span></li>
    <li><strong>Diagnose</strong><span>We find the cause, not just the symptom.</span></li>
    <li><strong>Quote</strong><span>You hear the price before we start.</span></li>
    <li><strong>Repair</strong><span>Done properly, with the parts it needs.</span></li>
    <li><strong>Collect</strong><span>Tested, and explained when you pick it up.</span></li>
  </ol>
</div></section>
""" + closer()
    page("services", "Services — Alrecar car service & repair, Geldermalsen", "Maintenance, diagnostics, engine repair, machine work, brakes, suspension, tyres and wheels in Geldermalsen.", "services", body)

# ---------------------------------------------------------------- engine lab
def engine_lab():
    parts = [("block", "Engine block", "Cast aluminium, 90° V8"), ("heads", "Cylinder heads", "Skimmed and pressure-tested"), ("covers", "Valve covers", "Finned, gasket renewed"),
             ("intake", "Intake plenum", "Eight runners, one throttle"), ("front", "Accessory drive", "Pulleys, belt, alternator"), ("exhaust", "Exhaust headers", "Four-into-one per bank"), ("bottom", "Sump &amp; flywheel", "Oil pan, flywheel, seals")]
    li = "".join(f'<li><button type="button" aria-pressed="false" data-part="{k}"><span class="parts__n">{i+1:02d}</span><span><strong>{n}</strong><small>{s}</small></span></button></li>' for i, (k, n, s) in enumerate(parts))
    body = f"""
<header class="page-head" style="padding-bottom:var(--space-xl)"><div class="wrap"><div class="page-head__inner">
  <p class="crumb mono"><a href="/">Alrecar</a><span aria-hidden="true">/</span><span>Engine lab</span></p>
  <h1 class="wide display-s rise">Engine lab</h1>
  <p class="lede rise rise-2">A V8, built in code, that you can take apart. Hover to bring it round to face you, drag to turn it, open it up to see how it goes together.</p>
</div></div></header>
<section class="section" style="padding-top:0"><div class="wrap lab">
  <div class="lab__view" data-lab-view>
    <img src="/img/engine-hero.webp" alt="" width="1200" height="1000" fetchpriority="high" decoding="async">
    <canvas data-engine aria-label="3D V8 engine. Drag to rotate."></canvas>
    <div class="lab__hud"><p class="mono" data-lab-part>Hover a part in the list</p><p class="mono">Drag to rotate</p></div>
  </div>
  <div class="lab__panel">
    <label class="toggle"><span><strong>Open it up</strong><br><small class="note">Exploded view</small></span><input type="checkbox" data-explode><span class="switch" aria-hidden="true"></span></label>
    <ul class="parts" aria-label="Engine parts">{li}</ul>
    <a class="btn btn--red" href="/contact">Book engine work {ARROW}</a>
  </div>
</div></section>
<section class="section section--rule"><div class="wrap">
  <div class="head"><h2 class="h2">What a rebuild looks like</h2></div>
  <ol class="steps">
    <li><strong>Strip</strong><span>Every part off, labelled and cleaned.</span></li>
    <li><strong>Measure</strong><span>Bores, journals and faces checked against spec.</span></li>
    <li><strong>Machine</strong><span>Heads skimmed, faces made true where needed.</span></li>
    <li><strong>Build</strong><span>New seals, gaskets and parts, torqued in order.</span></li>
    <li><strong>Test</strong><span>Run, checked for leaks and pressure, then road-tested.</span></li>
  </ol>
</div></section>
""" + closer("Engine not running right?")
    page("engine-lab", "Engine lab — take a V8 apart in 3D · Alrecar", "Interactive 3D V8 engine: hover, rotate and explode it into parts. Engine repair and rebuilds in Geldermalsen.", "engine-lab", body,
         scripts='<script type="module" src="/js/lab.js"></script>', extra='<link rel="modulepreload" href="/js/lab.js">')

# ---------------------------------------------------------------- workshop
def workshop():
    body = f"""
<header class="page-head"><div class="wrap"><div class="page-head__inner">
  <p class="crumb mono"><a href="/">Alrecar</a><span aria-hidden="true">/</span><span>Workshop</span></p>
  <h1 class="wide display rise">The workshop</h1>
  <p class="lede rise rise-2">On the Rijnstraat in Geldermalsen, on the industrial strip off the Lingedijk. Lifts, tools and room to take a car apart properly.</p>
</div></div><div class="page-head__ghost" aria-hidden="true">Rijnstraat</div></header>
<section class="section" style="padding-top:0"><div class="wrap gallery">
  <figure class="photo g1">{pic("garage", "Sports car on a two-post lift under a red light strip")}</figure>
  <figure class="photo g2">{pic("brakes", "Red brake caliper on a drilled disc, wheel removed")}</figure>
  <figure class="photo g3">{pic("coupe", "Dark coupé on a black floor seen from above")}</figure>
  <figure class="photo g4">{pic("engine-hands", "Mechanic working on a silver V8")}</figure>
</div></section>
<section class="section section--rule"><div class="wrap split split--top">
  <div class="place"><p class="mono dot">Find us</p><p class="h3">Rijnstraat 45</p><address>4191 CK Geldermalsen<br>Netherlands</address>
    <p><a class="link" href="https://www.google.com/maps/dir/?api=1&amp;destination=Rijnstraat+45,+4191+CK+Geldermalsen" rel="noopener">Directions ↗</a></p></div>
  <dl class="spec">
    <div><dt>Phone</dt><dd><a class="link" href="{PHONE_HREF}">{PHONE}</a></dd></div>
    <div><dt>Email</dt><dd><a class="link" href="mailto:{EMAIL}">{EMAIL}</a></dd></div>
    <div><dt>Opening</dt><dd>Monday from 06:30 · call ahead to book</dd></div>
    <div><dt>Google</dt><dd>4.8 ★ from 8 reviews</dd></div>
  </dl>
</div></section>
""" + closer()
    page("workshop", "The workshop — Alrecar, Rijnstraat 45 Geldermalsen", "Our workshop at Rijnstraat 45, 4191 CK Geldermalsen. Directions, phone and opening.", "workshop", body)

# ---------------------------------------------------------------- about
def about():
    body = f"""
<header class="page-head"><div class="wrap"><div class="page-head__inner">
  <p class="crumb mono"><a href="/">Alrecar</a><span aria-hidden="true">/</span><span>About</span></p>
  <h1 class="wide display rise">Fixed to last.</h1>
  <p class="lede rise rise-2">Alrecar Service &amp; Repair Europe is a workshop in Geldermalsen built around careful mechanical work: find the cause, fix it properly, explain it plainly.</p>
</div></div><div class="page-head__ghost" aria-hidden="true">Alrecar</div></header>
<section class="cine" aria-label="Workshop">{pic("engine-hands", "Hands on a silver V8 engine")}
  <div class="wrap cine__inner"><h2 class="wide display-s">No guesswork.</h2><p class="lede">We test before we replace. You hear what the car needs, what it costs and what can wait, before a single part is ordered.</p></div></section>
<section class="section"><div class="wrap split split--top">
  <h2 class="h2">How we work</h2>
  <dl class="spec">
    <div><dt>First</dt><dd>Diagnose the cause, not the symptom</dd></div>
    <div><dt>Then</dt><dd>A clear quote before work starts</dd></div>
    <div><dt>Parts</dt><dd>The right part for the car, fitted properly</dd></div>
    <div><dt>After</dt><dd>Tested, and explained at pick-up</dd></div>
    <div><dt>Where</dt><dd>{ADDR}</dd></div>
  </dl>
</div></section>
""" + closer("Bring it in.")
    page("about", "About — Alrecar Service & Repair, Geldermalsen", "A workshop in Geldermalsen built around careful mechanical work.", "about", body)

# ---------------------------------------------------------------- contact
def contact():
    opts = "".join(f'<option value="{s}">{t.replace("&amp;", "&")}</option>' for s, t, *_ in SERVICES)
    body = f"""
<header class="page-head" style="padding-bottom:var(--space-xl)"><div class="wrap"><div class="page-head__inner">
  <p class="crumb mono"><a href="/">Alrecar</a><span aria-hidden="true">/</span><span>Contact</span></p>
  <h1 class="wide display rise">Book a visit.</h1>
  <p class="lede rise rise-2">Tell us the car and what it’s doing. We’ll come back with a time.</p>
</div></div></header>
<section class="section" style="padding-top:0"><div class="wrap split split--top">
  <div class="head" style="margin:0">
    <a class="closer__phone num" href="{PHONE_HREF}">{PHONE}</a>
    <p><a class="link" href="mailto:{EMAIL}">{EMAIL}</a></p>
    <div class="place"><p class="mono dot">Workshop</p><address>{ADDR}<br>Netherlands</address><p class="note">Monday from 06:30 · call ahead to book</p></div>
  </div>
  <form class="form place" data-contact novalidate>
    <div class="form__row"><label>Name<input class="input" name="name" autocomplete="name" required></label><label>Phone<input class="input" type="tel" name="phone" autocomplete="tel"></label></div>
    <div class="form__row"><label>Email<input class="input" type="email" name="email" autocomplete="email" required></label><label>Licence plate<input class="input" name="plate" autocomplete="off" placeholder="e.g. AB-123-C"></label></div>
    <div class="form__row"><label>Car<input class="input" name="car" placeholder="Make and model"></label><label>Service<select class="input" name="service">{opts}<option value="other">Something else</option></select></label></div>
    <label>What is the car doing?<textarea class="input" name="message" required></textarea></label>
    <p class="form__error" role="alert" data-error></p>
    <div><button class="btn btn--red" type="submit">Send request {ARROW}</button></div>
    <p class="note" data-status>Sending opens your email app with the request ready to go.</p>
  </form>
</div></section>
"""
    page("contact", "Contact — book a visit · Alrecar Geldermalsen", "Book a service or repair: +31 416 283 126, info@alrecar.nl, Rijnstraat 45 Geldermalsen.", "contact", body)

if __name__ == "__main__":
    home(); services(); engine_lab(); workshop(); about(); contact()
