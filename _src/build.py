#!/usr/bin/env python3
"""Builds the Alrecar multi-page site into ./site from shared partials."""
import json, pathlib
from drawings import DRAWINGS

OUT = pathlib.Path(__file__).resolve().parent.parent
SITE = "https://alrecar.nexlyr.solutions"
PHONE = "+31 416 283 126"
PHONE_HREF = "tel:+31416283126"
EMAIL = "info@alrecar.nl"

ARROW = '<svg class="arrow" width="16" height="16" viewBox="0 0 16 16" aria-hidden="true"><path d="M2 8h11M9 3.5 13.5 8 9 12.5" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round"/></svg>'
ARROW_L = '<svg width="16" height="16" viewBox="0 0 16 16" aria-hidden="true"><path d="M14 8H3M7 3.5 2.5 8 7 12.5" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round"/></svg>'

NAV = [("range", "Range"), ("configurator", "Configurator"), ("service", "Service"), ("about", "About"), ("contact", "Contact")]

RANGE = [
    ("carts", "Shopping carts", "New carts from 100 to 205 litres built to EN 1929, plus inspected used carts from stock."),
    ("baskets", "Shopping baskets", "Hand baskets in 22 and 28 litres, and the Shop & Roll basket on wheels."),
    ("gates", "Gates & guidance", "Electric and mechanical entrance gates, customer guidance and checkout barriers."),
    ("trolleys", "Transport trolleys", "From nimble garden-centre trolleys to heavy-duty models carrying up to 500 kg."),
    ("shelters", "Cart shelters", "Covered aluminium shelters in any RAL colour. Pointed or arched roof."),
    ("coin-locks", "Coin locks", "Locks built into the handle, in several versions and colours."),
    ("parts", "Maintenance & parts", "On-site repair, steam cleaning and original spare parts from our warehouse."),
]


def head(title, desc, path, extra=""):
    url = SITE + ("/" + path if path else "/")
    return f"""<!doctype html>
<html lang="en">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1, viewport-fit=cover">
<title>{title}</title>
<meta name="description" content="{desc}">
<link rel="canonical" href="{url}">
<meta name="theme-color" content="#1a1312">
<meta property="og:type" content="website">
<meta property="og:title" content="{title}">
<meta property="og:description" content="{desc}">
<meta property="og:url" content="{url}">
<meta property="og:image" content="{SITE}/img/og.jpg">
<meta name="twitter:card" content="summary_large_image">
<link rel="icon" href="/img/favicon.svg" type="image/svg+xml">
<link rel="preload" href="/fonts/instrument-serif-400.woff2" as="font" type="font/woff2" crossorigin>
<link rel="preload" href="/fonts/geist-var.woff2" as="font" type="font/woff2" crossorigin>
<link rel="stylesheet" href="/css/site.css">
{extra}
<script defer src="/js/site.js"></script>
</head>
"""


def nav(current):
    links = "".join(
        f'<li><a href="/{slug}"{" aria-current=\"page\"" if slug == current else ""}>{label}</a></li>' for slug, label in NAV)
    sheet = "".join(
        f'<li><a href="/{slug}"{" aria-current=\"page\"" if slug == current else ""}>{label}<span class="mono">0{i+1}</span></a></li>' for i, (slug, label) in enumerate(NAV))
    return f"""<a class="skip" href="#main">Skip to content</a>
<header class="nav" data-nav>
  <a class="brand" href="/" aria-label="Alrecar — home"><span class="brand__word">Alrecar</span><span class="brand__dot" aria-hidden="true"></span><span class="brand__sub">Shopping Solutions</span></a>
  <nav aria-label="Main"><ul class="nav__links">{links}</ul></nav>
  <div class="nav__cta">
    <a class="btn btn--accent btn--quote" href="/contact?topic=quote">Request a quote</a>
    <button class="nav__menu" type="button" aria-expanded="false" aria-controls="sheet" aria-label="Open menu" data-menu><span></span></button>
  </div>
</header>
<div class="sheet" id="sheet" data-sheet>
  <ul>{sheet}</ul>
  <a class="btn btn--accent" href="/contact?topic=quote">Request a quote {ARROW}</a>
  <p class="mono">Mon – Fri · 08:00 – 17:00 · <a href="{PHONE_HREF}">{PHONE}</a></p>
</div>
"""


def footer():
    return f"""<footer class="foot">
  <div class="wrap">
    <p class="foot__statement">Reliable solutions for comfortable shopping.</p>
    <div class="foot__grid">
      <div>
        <h3>Head office &amp; sales</h3>
        <address>Alrecar B.V.<br>Nies van der Schansstraat 10<br>5161 CE Sprang-Capelle, NL</address>
      </div>
      <div>
        <h3>Service &amp; repair workshop</h3>
        <address>Service &amp; Repair Europe B.V.<br>Rijnstraat 45<br>4191 CK Geldermalsen, NL</address>
      </div>
      <div>
        <h3>Talk to us</h3>
        <div class="foot__nav">
          <a class="link" href="{PHONE_HREF}">{PHONE}</a>
          <a class="link" href="mailto:{EMAIL}">{EMAIL}</a>
          <span>Mon – Fri · 08:00 – 17:00</span>
          <a href="https://www.alrecarshop.nl/" rel="noopener">Parts webshop ↗</a>
        </div>
      </div>
    </div>
    <div class="foot__base">
      <p class="mono">© <span data-year>2026</span> Alrecar B.V. · KvK 18063191</p>
      <a class="nexlyr" href="https://nexlyr.solutions" rel="noopener" aria-label="Website by Nexlyr Solutions">
        <img src="/img/nexlyr-logo.svg" alt="" width="22" height="35" loading="lazy">
        <span class="nexlyr__txt"><span>Website by</span><strong>Nexlyr Solutions</strong></span>
        <span class="nexlyr__btn">Connect</span>
      </a>
    </div>
  </div>
</footer>
"""


def page(path, title, desc, current, body, extra_head="", scripts=""):
    html = head(title, desc, path, extra_head) + "<body>\n" + nav(current) + '<main id="main">\n' + body + "\n</main>\n" + footer() + scripts + "\n</body>\n</html>\n"
    name = (path or "index") + ".html"
    (OUT / name).write_text(html)
    print("wrote", name, len(html))


def closer(title="Talk to the people who keep carts rolling."):
    return f"""<section class="closer">
  <div class="wrap">
    <h2 class="closer__title">{title}</h2>
    <div class="closer__row">
      <a class="closer__phone num" href="{PHONE_HREF}">{PHONE}</a>
      <a class="btn btn--accent" href="/contact?topic=quote">Request a quote {ARROW}</a>
      <a class="link" href="mailto:{EMAIL}">{EMAIL}</a>
    </div>
  </div>
</section>"""


# ------------------------------------------------------------------ home
def home():
    chapters = [
        ("Chassis &amp; castors", "A nesting frame on four castors, the part that takes every kerb and car park.",
         [("Standard", "EN 1929"), ("Made in", "Europe"), ("Nesting", "Carts slide into one tight row")]),
        ("The basket", "Chromed wire, sized to your aisles. New carts from 100 to 205 litres.",
         [("New", "100 – 205 L"), ("Used", "130 – 210 L"), ("Options", "Crate rack fitted to the cart")]),
        ("Rear flap &amp; child seat", "The flap swings up so carts nest, then drops back as a seat for the smallest shopper.",
         [("Service", "Flap adjusted on every repair"), ("Seat", "Plastic, in your colours")]),
        ("Handle &amp; coin lock", "A coin lock built into the grip brings every cart back to the row. Your name goes on the handle.",
         [("Coin locks", "Several versions"), ("Handle", "Your logo on the grip")]),
        ("In your colours", "Bumpers, corner guards, seat and wheel hubs, in your corporate colours.",
         [("Plastics", "Various colours"), ("Logo", "On the handle"), ("Delivery", "From our own warehouse")]),
    ]
    ch_html = ""
    for i, (t, line, spec) in enumerate(chapters):
        dl = "".join(f"<dt>{a}</dt><dd>{b}</dd>" for a, b in spec)
        ch_html += f"""
      <section class="chapter" aria-labelledby="ch{i}">
        <div class="wrap"><div class="chapter__card">
          <p class="chapter__n">0{i+1} / 05</p>
          <h2 class="chapter__title" id="ch{i}">{t}</h2>
          <p class="body">{line}</p>
          <dl class="chapter__spec">{dl}</dl>
        </div></div>
      </section>"""
    tiles = ""
    for i, (slug, name, line) in enumerate(RANGE):
        tiles += f"""
        <a class="tile" href="/range#{slug}" data-tile>
          <span class="tile__n" aria-hidden="true">{i+1:02d}</span>
          <div class="tile__art">{DRAWINGS[slug]()}</div>
          <div><h3 class="tile__name">{name}</h3></div>
          <div class="tile__foot"><p class="tile__line">{line}</p><span class="tile__go" aria-hidden="true">{ARROW}</span></div>
        </a>"""
    dashes = "".join('<span></span>' for _ in RANGE)
    body = f"""
<div class="stage" data-stage>
  <div class="stage__canvas-wrap" aria-hidden="true">
    <div class="stage__word">Alrecar</div>
    <picture><source media="(max-width: 760px)" srcset="/img/cart-hero-m.webp" width="800" height="1400"><img class="stage__poster" src="/img/cart-hero.webp" alt="" width="1600" height="1000" fetchpriority="high" decoding="async"></picture>
    <canvas class="stage__canvas" data-cart></canvas>
    <div class="stage__floor"></div>
    <div class="stage__progress" data-dots>{''.join('<span></span>' for _ in chapters)}</div>
  </div>
  <div class="stage__content">
    <section class="hero" aria-labelledby="hero-title">
      <div class="wrap"><div class="hero__inner">
        <h1 class="hero__title rise" id="hero-title">Every shop starts <span class="accent-word">at the cart.</span></h1>
        <p class="lede rise rise-2">Shopping carts, baskets, gates and the service that keeps them rolling. Imported directly from European factories and delivered from our own warehouse to stores across the Benelux, Germany and France.</p>
        <div class="hero__actions rise rise-3">
          <a class="btn btn--accent" href="/range">Explore the range {ARROW}</a>
          <a class="btn" href="/configurator">Build your cart</a>
        </div>
        <div class="hero__meta">
          <div><strong>25+ years</strong><span class="mono">In store equipment</span></div>
          <div><strong>NL &amp; BE</strong><span class="mono">Official importer</span></div>
          <div><span class="scroll-cue mono"><i></i>Scroll — we’ll build one</span></div>
        </div>
      </div></div>
    </section>{ch_html}
    <div style="height:45vh" aria-hidden="true"></div>
  </div>
</div>

<section class="section" aria-labelledby="range-title">
  <div class="wrap">
    <div class="head head--split">
      <h2 class="h2" id="range-title">Everything between the door and the checkout.</h2>
      <p class="body">Seven product lines, one supplier. Most items ship straight from stock, and our own technicians install them.</p>
    </div>
    <div class="rail" data-rail>
      <div class="rail__track" data-track tabindex="0" aria-label="Product lines">{tiles}
      </div>
      <div class="rail__ctrl">
        <div class="rail__dashes" data-dashes aria-hidden="true">{dashes}</div>
        <div class="rail__btns">
          <button class="icon-btn" type="button" data-prev aria-label="Previous product line">{ARROW_L}</button>
          <button class="icon-btn" type="button" data-next aria-label="Next product line">{ARROW.replace('class="arrow" ', '')}</button>
        </div>
      </div>
    </div>
  </div>
</section>


<section class="band" aria-labelledby="nest-title">
  <div class="band__word" aria-hidden="true">Nest</div>
  <div class="wrap band__grid">
    <div class="band__copy">
      <h2 class="h2" id="nest-title">Built to nest.</h2>
      <p class="body">Carts slide into one tight row at your entrance. Every repair we do ends with the basket aligned and the rear flap adjusted, so they keep doing it.</p>
    </div>
    <img class="band__img" src="/img/cart-row.webp" alt="Seven red-trimmed shopping carts nested in a row" width="1664" height="736" loading="lazy" decoding="async">
  </div>
</section>
<section class="section section--rule" aria-labelledby="svc-title">
  <div class="wrap split split--wide">
    <div class="head" style="margin:0">
      <h2 class="h2" id="svc-title">Service is our <span class="accent-word">speciality.</span></h2>
      <p class="body">Our technicians repair shopping and transport carts on site, at your store. Buying original parts in bulk and planning routes well keeps the price sharp. Repair and cleaning are both available on contract.</p>
      <div><a class="btn" href="/service">How service works {ARROW}</a></div>
    </div>
    <ol class="steps">
      <li><div><strong>Every part checked</strong><span>A full inspection, cart by cart.</span></div></li>
      <li><div><strong>Basket aligned</strong><span>Bent baskets straightened so carts nest again.</span></div></li>
      <li><div><strong>Rear flap adjusted</strong><span>So the row closes up tight.</span></div></li>
      <li><div><strong>Locks lubricated</strong><span>Coin locks and coin cassettes, both.</span></div></li>
      <li><div><strong>Wheels &amp; parts replaced</strong><span>Defective parts swapped for originals.</span></div></li>
    </ol>
  </div>
</section>

<section class="section section--tight section--rule" aria-labelledby="dis-title">
  <div class="wrap split">
    <div class="head" style="margin:0">
      <p class="mono">Alrecar Desinfector</p>
      <h2 class="h3" id="dis-title">A clean handle in about a second.</h2>
      <p class="body">Shoppers roll the cart in and wave past the sensor. The handle is misted with disinfectant that dries within 30 seconds and keeps working for 30 to 60 minutes. No staff, cloths or sprays needed.</p>
    </div>
    <dl class="sheet-spec">
      <div><dt>Treatment</dt><dd>About 1 second per cart</dd></div>
      <div><dt>Active for</dt><dd>30 – 60 minutes</dd></div>
      <div><dt>Capacity</dt><dd>About 5,000 washes per 10 L</dd></div>
      <div><dt>Build</dt><dd>Stainless steel, movable</dd></div>
      <div><dt>Power</dt><dd>220 V only</dd></div>
      <div><dt>Fits</dt><dd>Every cart type · no wet floor</dd></div>
    </dl>
  </div>
</section>

<section class="section section--tight section--rule" aria-labelledby="cl-title">
  <div class="wrap">
    <p class="mono" id="cl-title" style="margin-bottom:var(--space-md)">Our baskets are in the aisles of</p>
    <ul class="clients"><li>Action</li><li>Jumbo</li><li>Coop</li><li>Xenos</li><li>Leen Bakker</li></ul>
  </div>
</section>
""" + closer()
    page("", "Alrecar — Shopping carts, baskets & service · Benelux", "Shopping carts, baskets, gates, coin locks and on-site cart service. Official importer for the Netherlands and Belgium, for over 25 years.",
         "", body, scripts='<script type="module" src="/js/home.js"></script>')


# ------------------------------------------------------------------ range
def range_page():
    idx = "".join(f'<a href="#{slug}" data-idx>{name}<span class="mono">{i+1:02d}</span></a>' for i, (slug, name, _) in enumerate(RANGE))
    P = []
    P.append(("carts", "Shopping carts", "Imported directly, made in Europe and built to EN 1929, the European standard for shopping carts. High reliability and a modern design, with room to make them yours.",
              [("New capacity", "100 – 205 L"), ("Used capacity", "130 – 210 L"), ("Standard", "EN 1929"), ("Origin", "Made in Europe")],
              ["Plastic parts in your colours", "Coin lock, several versions", "Your logo on the handle", "Crate rack"],
              "Used carts from several brands are inspected, repaired, steam-cleaned and fitted with plastics in your colours before delivery. A coin lock can be added at extra cost.",
              '<a class="btn btn--accent" href="/configurator">Configure a cart ' + ARROW + '</a>', True))
    P.append(("baskets", "Shopping baskets", "Made in Europe, in many colours and versions. Hand baskets come in plastic as standard and also in metal.",
              [("Hand basket", "22 L or 28 L"), ("Shop &amp; Roll", "34 L, on wheels"), ("Logo, hand basket", "From 400 pieces"), ("Own colours, Shop &amp; Roll", "From 300 pieces")],
              ["Plastic or metal", "Logo on long or short side", "Ready from stock"],
              "Shop &amp; Roll is stable and easy to steer, so shoppers never lift it. Alrecar cites AC Nielsen research showing an average spend about 18% higher than with a hand basket.",
              "", False))
    P.append(("gates", "Gates &amp; guidance", "Entrance gates that open for customers and stay shut the wrong way, installed by our own technicians with the factory warranty.",
              [("Electric gates", "Infrared or radar"), ("Gate arm", "Any length, max 1100 mm"), ("Mechanical gates", "1080 mm standpipe"), ("Finish", "Chrome, chrome foot cover")],
              ["Left, right or both ways", "Low and high guidance", "Plexiglass panels", "Lockable checkout barrier"],
              "The checkout barrier is a pressure lock on a standpipe, lockable with a key. A high door bracket is available on request.", "", False))
    P.append(("trolleys", "Transport trolleys", "Imported from two European factories, for almost every trade, from garden centres to cash-and-carry.",
              [("Heavy duty", "Up to 500 kg"), ("Garden centre", "Caddie, EN 1929"), ("Own branding", "From about 50 pieces")],
              ["Logo on the handle", "Coloured plastics", "Coin lock", "Fold-out basket with child seat"],
              "Fold-out basket trolleys combine a transport trolley and a shopping cart, with a child seat and plenty of space.", "", False))
    P.append(("shelters", "Cart shelters", "A covered shelter keeps carts dry, keeps the entrance tidy and keeps your shop floor dry and non-slip.",
              [("Frame", "Aluminium profiles"), ("Colour", "Any RAL colour"), ("Roof", "Pointed or arched"), ("Origin", "Made in Europe")],
              ["Several sizes", "Ask for the size that fits your entrance"], "", "", False))
    P.append(("coin-locks", "Coin locks", "Bought directly from the market leader in coin locks. Built into the handle, the lock makes a modern, business-like grip and brings every cart back to the row.",
              [("Fitting", "Integrated in the handle"), ("Versions", "Several"), ("Colours", "Several")],
              ["Order online", "Fitted by our technicians"], "", "", False))
    P.append(("parts", "Maintenance &amp; parts", "Repair and steam cleaning at your location, on contract or on call. Original parts ship from our warehouse or the webshop.",
              [("Repair", "On site, on contract"), ("Cleaning", "Steam, by hand"), ("Parts", "Original, from stock")],
              ["Wheels and castors", "Coin locks and cassettes", "Alrecar Desinfector"], "",
              '<a class="btn" href="/service">See how service works ' + ARROW + '</a> <a class="link" href="https://www.alrecarshop.nl/" rel="noopener">Parts webshop ↗</a>', False))
    blocks = ""
    for i, (slug, title, lede, spec, chips, note, cta, render) in enumerate(P):
        dl = "".join(f"<div><dt>{a}</dt><dd>{b}</dd></div>" for a, b in spec)
        ch = "".join(f"<li>{c}</li>" for c in chips)
        art = ('<img src="/img/cart-still.webp" alt="A new Alrecar shopping cart with red plastic parts" width="779" height="863" loading="lazy" decoding="async">'
               if render else DRAWINGS[slug]())
        blocks += f"""
    <article class="product" id="{slug}" data-product>
      <div class="product__art"><span class="tile__n" aria-hidden="true">{i+1:02d}</span>{art}</div>
      <div class="product__body">
        <h2 class="product__title">{title}</h2>
        <p class="body">{lede}</p>
        <dl class="sheet-spec">{dl}</dl>
        <ul class="chips" aria-label="Options">{ch}</ul>
        {f'<p class="note">{note}</p>' if note else ''}
        {f'<div class="hero__actions">{cta}</div>' if cta else ''}
      </div>
    </article>"""
    body = f"""
<header class="page-head">
  <div class="wrap">
    <div class="page-head__inner">
      <p class="crumb mono"><a href="/">Alrecar</a><span aria-hidden="true">/</span><span>Range</span></p>
      <h1 class="display rise">The range.</h1>
      <p class="lede rise rise-2">Seven product lines for the stretch between your door and your checkout. Imported directly, which keeps prices sharp, and kept in stock for quick delivery.</p>
    </div>
  </div>
  <div class="page-head__word" aria-hidden="true">Range</div>
</header>
<section class="section" style="padding-top:0">
  <div class="wrap range">
    <nav class="range__index" aria-label="Product lines" data-index>{idx}</nav>
    <div>{blocks}
    </div>
  </div>
</section>
""" + closer("Not sure which cart fits your aisles? Ask us.")
    page("range", "The range — Alrecar shopping carts, baskets, gates & shelters", "New and used shopping carts (100–210 L, EN 1929), baskets, gates, transport trolleys, cart shelters, coin locks and parts.", "range", body)


# ------------------------------------------------------------------ configurator
def configurator():
    sw = "".join(f'<button class="swatch" type="button" role="radio" aria-checked="{"true" if n=="Signal red" else "false"}" aria-label="{n}" data-colour="{n}" style="--sw:{c}"></button>'
                 for n, c in [("Signal red", "#c21d1f"), ("Carbon", "#232120"), ("Ivory", "#e9e2d3"), ("Harbour blue", "#1f4f8f"), ("Forest", "#1f5a3a"), ("Amber", "#e3a21a")])
    caps = "".join(f'<button type="button" role="radio" aria-checked="{"true" if c==180 else "false"}" data-cap="{c}">{c} L</button>' for c in [100, 125, 150, 180, 205])
    body = f"""
<header class="page-head" style="padding-bottom:var(--space-xl)">
  <div class="wrap">
    <div class="page-head__inner">
      <p class="crumb mono"><a href="/">Alrecar</a><span aria-hidden="true">/</span><span>Configurator</span></p>
      <h1 class="display-s rise">Build your cart.</h1>
      <p class="lede rise rise-2">Pick the capacity, your colours and what goes on the handle. Drag to turn it. When it looks right, send it to us as a quote request.</p>
    </div>
  </div>
</header>
<section class="section" style="padding-top:0">
  <div class="wrap config" data-config>
    <div class="config__view" data-view>
      <img src="/img/cart-still.webp" alt="Preview of the shopping cart" width="779" height="863" fetchpriority="high" decoding="async">
      <canvas data-cart aria-label="3D cart preview. Drag to rotate."></canvas>
      <div class="config__cap"><strong class="num" data-cap-out>180 L</strong><span class="mono">Basket capacity</span></div>
      <p class="config__hint mono">Drag to rotate</p>
    </div>
    <form class="config__panel" data-config-form>
      <fieldset class="field">
        <legend class="mono">Capacity</legend>
        <div class="seg" role="radiogroup" aria-label="Capacity">{caps}</div>
      </fieldset>
      <fieldset class="field">
        <legend class="mono">Plastic parts · <span data-colour-out>Signal red</span></legend>
        <div class="swatches" role="radiogroup" aria-label="Plastic colour">{sw}</div>
      </fieldset>
      <div class="field">
        <label class="mono" for="handle-text">On the handle</label>
        <input class="input" id="handle-text" name="handle" maxlength="16" value="ALRECAR" autocomplete="off" spellcheck="false">
      </div>
      <div class="field" style="gap:0">
        <label class="toggle"><span>Coin lock<small>Built into the handle</small></span><input type="checkbox" checked data-lock><span class="switch" aria-hidden="true"></span></label>
        <label class="toggle"><span>Crate rack<small>Fitted on the lower tray</small></span><input type="checkbox" data-rack><span class="switch" aria-hidden="true"></span></label>
      </div>
      <div class="summary">
        <dl data-summary></dl>
        <a class="btn btn--accent" href="/contact?topic=quote" data-send>Request this cart {ARROW}</a>
        <p class="note">Colours shown are close to real; exact plastics are confirmed with your quote.</p>
      </div>
    </form>
  </div>
</section>
<section class="section section--tight section--rule">
  <div class="wrap split">
    <h2 class="h3">Prefer a used cart?</h2>
    <p class="body">We keep a large stock of used carts from several brands, 130 to 210 litres. Each one is inspected, repaired, steam-cleaned and fitted with plastics in your corporate colours before it leaves the warehouse.</p>
  </div>
</section>
""" + closer()
    page("configurator", "Cart configurator — Alrecar", "Configure a shopping cart in 3D: capacity, plastic colours, coin lock, crate rack and your name on the handle.", "configurator", body,
         scripts='<script type="module" src="/js/configurator.js"></script>')


# ------------------------------------------------------------------ service
def service():
    body = f"""
<header class="page-head">
  <div class="wrap">
    <div class="page-head__inner">
      <p class="crumb mono"><a href="/">Alrecar</a><span aria-hidden="true">/</span><span>Service</span></p>
      <h1 class="display rise">Service is our speciality.</h1>
      <p class="lede rise rise-2">Carts live outside, in rain and car parks. We keep them straight, clean and rolling, at your store or in our workshop in Geldermalsen.</p>
    </div>
  </div>
  <div class="page-head__word" aria-hidden="true">Service</div>
</header>

<section class="section" style="padding-top:0">
  <div class="wrap split split--wide">
    <div class="head" style="margin:0">
      <h2 class="h2">Repair, on site.</h2>
      <p class="body">Our technicians repair shopping and transport carts at your location, for food and non-food stores alike. Buying original parts in bulk and planning efficiently keeps our prices competitive. Book a one-off visit or put repair on contract.</p>
    </div>
    <ol class="steps">
      <li><div><strong>Every part checked</strong><span>A thorough check of each cart.</span></div></li>
      <li><div><strong>Basket aligned</strong><span>Straightened so carts nest in the row again.</span></div></li>
      <li><div><strong>Rear flap adjusted</strong><span>So the flap swings and closes as it should.</span></div></li>
      <li><div><strong>Locks lubricated</strong><span>Coin locks and coin cassettes.</span></div></li>
      <li><div><strong>Parts &amp; wheels replaced</strong><span>Defective parts swapped for originals.</span></div></li>
    </ol>
  </div>
</section>

<section class="section section--rule">
  <div class="wrap split">
    <div class="head" style="margin:0">
      <h2 class="h2">Cleaning, by hand.</h2>
      <p class="body">Carts get dirty fast: dust, old stickers, leaking packaging. Our technicians clean metal and plastic carts by hand with a powerful steam cleaner and a dedicated cleaning agent. Available on contract.</p>
    </div>
    <div class="place">
      <p class="mono place__role">Alrecar Desinfector</p>
      <p class="place__name">A disinfected handle in about one second.</p>
      <p class="body">Shoppers roll the cart in and wave past the sensor. The disinfectant evaporates within 30 seconds and stays active for 30 to 60 minutes.</p>
      <dl class="sheet-spec">
        <div><dt>Treats</dt><dd>The handle and the shopper’s hands</dd></div>
        <div><dt>Capacity</dt><dd>About 5,000 washes per 10 L</dd></div>
        <div><dt>Build</dt><dd>Stainless steel, movable, low maintenance</dd></div>
        <div><dt>Power</dt><dd>220 V only</dd></div>
        <div><dt>Floor</dt><dd>Stays dry</dd></div>
        <div><dt>Staff needed</dt><dd>None · no cloths, sprays or waste</dd></div>
      </dl>
    </div>
  </div>
</section>

<section class="section section--rule">
  <div class="wrap">
    <div class="head head--split">
      <h2 class="h2">Two addresses, one phone number.</h2>
      <p class="body">Sales, stock and installation run from Sprang-Capelle. Carts come in for repair at our workshop in Geldermalsen.</p>
    </div>
    <div class="split">
      <div class="place">
        <p class="mono place__role">Service &amp; repair workshop</p>
        <p class="place__name">Geldermalsen</p>
        <address>Service &amp; Repair Europe B.V.<br>Rijnstraat 45, 4191 CK Geldermalsen</address>
        <p><a class="link" href="https://maps.google.com/?q=Rijnstraat+45,+4191+CK+Geldermalsen" rel="noopener">Directions ↗</a></p>
      </div>
      <div class="place">
        <p class="mono place__role">Head office, sales &amp; warehouse</p>
        <p class="place__name">Sprang-Capelle</p>
        <address>Alrecar B.V.<br>Nies van der Schansstraat 10, 5161 CE Sprang-Capelle</address>
        <p><a class="link" href="https://maps.google.com/?q=Nies+van+der+Schansstraat+10,+5161+CE+Sprang-Capelle" rel="noopener">Directions ↗</a></p>
      </div>
    </div>
  </div>
</section>

<section class="section section--tight section--rule">
  <div class="wrap split">
    <h2 class="h3">Need a part today?</h2>
    <div class="head" style="margin:0">
      <p class="body">Wheels, coin locks, coin cassettes and other original parts ship from our warehouse. Order through the webshop or call us.</p>
      <div class="hero__actions"><a class="btn" href="https://www.alrecarshop.nl/" rel="noopener">Parts webshop ↗</a><a class="btn btn--ghost" href="{PHONE_HREF}">{PHONE}</a></div>
    </div>
  </div>
</section>
""" + closer("Put your carts on a service contract.")
    page("service", "Service & repair — Alrecar", "On-site repair and steam cleaning of shopping and transport carts, on contract. Workshop in Geldermalsen. Alrecar Desinfector for handles.", "service", body)


# ------------------------------------------------------------------ about
def about():
    body = f"""
<header class="page-head">
  <div class="wrap">
    <div class="page-head__inner">
      <p class="crumb mono"><a href="/">Alrecar</a><span aria-hidden="true">/</span><span>About</span></p>
      <h1 class="display rise">Honest advice. Fast delivery. No fuss.</h1>
      <p class="lede rise rise-2">For more than 25 years, Alrecar Shopping Solutions has been the address shops trust for gates, customer guidance, shopping carts and baskets.</p>
    </div>
  </div>
  <div class="page-head__word" aria-hidden="true">Since</div>
</header>

<section class="section" style="padding-top:0">
  <div class="wrap split split--wide">
    <h2 class="h2">Good equipment, at a price more shops can say yes to.</h2>
    <div class="head" style="margin:0">
      <p class="body">Our mission is simple: a broad range of quality store equipment at competitive prices, so that as many shopkeepers as possible can work with it. We import directly from European factories, which is how we keep prices sharp without cutting corners.</p>
      <p class="body">Our sales and installation teams work side by side. That is why we can deliver quickly, and why the people who fit your gates also know what you ordered.</p>
    </div>
  </div>
</section>


<section class="band" aria-labelledby="wh-title">
  <div class="band__word" aria-hidden="true">Stock</div>
  <div class="wrap band__grid">
    <div class="band__copy">
      <h2 class="h2" id="wh-title">From our warehouse to your entrance.</h2>
      <p class="body">We keep stock on hand, so most orders ship straight from our own warehouse. Our own technicians install them, and the same team comes back when something needs fixing.</p>
    </div>
    <img class="band__img" src="/img/cart-row.webp" alt="Shopping carts nested in a row" width="1664" height="736" loading="lazy" decoding="async">
  </div>
</section>
<section class="section section--rule">
  <div class="wrap">
    <dl class="sheet-spec">
      <div><dt>Experience</dt><dd>More than 25 years in store equipment</dd></div>
      <div><dt>Role</dt><dd>Official importer &amp; distributor, Netherlands and Belgium</dd></div>
      <div><dt>Active in</dt><dd>Netherlands · Belgium · Luxembourg · Germany · France</dd></div>
      <div><dt>Customers</dt><dd>Food and non-food retail</dd></div>
      <div><dt>Stock</dt><dd>Delivered straight from our warehouse</dd></div>
      <div><dt>Installation</dt><dd>By our own technicians</dd></div>
    </dl>
  </div>
</section>

<section class="section section--rule">
  <div class="wrap split">
    <div class="place">
      <p class="mono place__role">Head office, sales &amp; warehouse</p>
      <p class="place__name">Sprang-Capelle</p>
      <address>Nies van der Schansstraat 10<br>5161 CE Sprang-Capelle</address>
    </div>
    <div class="place">
      <p class="mono place__role">Service &amp; repair workshop</p>
      <p class="place__name">Geldermalsen</p>
      <address>Rijnstraat 45<br>4191 CK Geldermalsen</address>
    </div>
  </div>
</section>
""" + closer("Improve your shop, together with us.")
    page("about", "About Alrecar — 25+ years of store equipment", "Alrecar Shopping Solutions: official importer and distributor for the Netherlands and Belgium, with sales and installation under one roof.", "about", body)


# ------------------------------------------------------------------ contact
def contact():
    body = f"""
<header class="page-head" style="padding-bottom:var(--space-xl)">
  <div class="wrap">
    <div class="page-head__inner">
      <p class="crumb mono"><a href="/">Alrecar</a><span aria-hidden="true">/</span><span>Contact</span></p>
      <h1 class="display rise">Let’s talk carts.</h1>
      <p class="lede rise rise-2">A quote, a service visit or a single spare wheel. Tell us what you need and the right person will get back to you.</p>
    </div>
  </div>
</header>
<section class="section" style="padding-top:0">
  <div class="wrap split split--wide">
    <div class="head" style="margin:0">
      <a class="closer__phone num" href="{PHONE_HREF}">{PHONE}</a>
      <p><a class="link" href="mailto:{EMAIL}">{EMAIL}</a></p>
      <p class="mono">Mon – Fri · 08:00 – 17:00</p>
      <div class="place" style="margin-top:var(--space-md)">
        <p class="mono place__role">Head office</p>
        <address>Nies van der Schansstraat 10<br>5161 CE Sprang-Capelle</address>
        <p class="mono place__role" style="margin-top:var(--space-sm)">Service &amp; repair workshop</p>
        <address>Rijnstraat 45<br>4191 CK Geldermalsen</address>
      </div>
    </div>
    <form class="form place" data-contact novalidate>
      <div class="form__row">
        <label>Name<input class="input" name="name" autocomplete="name" required></label>
        <label>Company<input class="input" name="company" autocomplete="organization"></label>
      </div>
      <div class="form__row">
        <label>Email<input class="input" type="email" name="email" autocomplete="email" required></label>
        <label>Phone<input class="input" type="tel" name="phone" autocomplete="tel"></label>
      </div>
      <label>I’m asking about
        <select class="input" name="topic">
          <option value="quote">A quote for new equipment</option>
          <option value="service">Repair or cleaning</option>
          <option value="parts">Spare parts</option>
          <option value="used">Used carts</option>
          <option value="other">Something else</option>
        </select>
      </label>
      <label>Message<textarea class="input" name="message" required></textarea></label>
      <p class="form__error" role="alert" data-error></p>
      <div class="hero__actions"><button class="btn btn--accent" type="submit">Send message {ARROW}</button></div>
      <p class="form__status note" data-status>Sending opens your email app with the message ready to go.</p>
    </form>
  </div>
</section>
"""
    page("contact", "Contact Alrecar — quotes, service & parts", "Call +31 416 283 126 or email info@alrecar.nl. Head office in Sprang-Capelle, service workshop in Geldermalsen.", "contact", body)


if __name__ == "__main__":
    home(); range_page(); configurator(); service(); about(); contact()
