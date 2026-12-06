# Hand-built technical line drawings (inline SVG) for each Alrecar product line.
def L(x1, y1, x2, y2, c=""):
    return f'<line x1="{x1:.1f}" y1="{y1:.1f}" x2="{x2:.1f}" y2="{y2:.1f}"{(" class=%s" % chr(34) + c + chr(34)) if c else ""}/>'

def lerp(a, b, t):
    return (a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t)

def grid(tl, tr, br, bl, nu, nv, c="thin"):
    out = []
    for i in range(1, nu):
        t = i / nu
        a, b = lerp(tl, tr, t), lerp(bl, br, t)
        out.append(L(*a, *b, c))
    for j in range(1, nv):
        t = j / nv
        a, b = lerp(bl, tl, t), lerp(br, tr, t)
        out.append(L(*a, *b, c))
    return "".join(out)

def dim_h(x1, x2, y, label):
    return (f'<g class="dim">{L(x1, y, x2, y)}{L(x1, y-4, x1, y+4)}{L(x2, y-4, x2, y+4)}</g>'
            f'<text x="{(x1+x2)/2:.1f}" y="{y-7:.1f}" text-anchor="middle">{label}</text>')

def dim_v(x, y1, y2, label):
    return (f'<g class="dim">{L(x, y1, x, y2)}{L(x-4, y1, x+4, y1)}{L(x-4, y2, x+4, y2)}</g>'
            f'<text x="{x-8:.1f}" y="{(y1+y2)/2:.1f}" text-anchor="end">{label}</text>')

def svg(inner, label):
    return f'<svg class="draw" viewBox="0 0 320 240" role="img" aria-label="{label}">{inner}</svg>'

def wheel(cx, cy, r=11):
    return f'<circle cx="{cx}" cy="{cy}" r="{r}"/><circle class="fill-red" cx="{cx}" cy="{cy}" r="{r*0.42:.1f}"/>'

def cart():
    tl, tr, br, bl = (58, 82), (248, 78), (198, 142), (72, 140)
    s = f'<path d="M{tl[0]},{tl[1]} L{tr[0]},{tr[1]} L{br[0]},{br[1]} L{bl[0]},{bl[1]} Z"/>'
    s += grid(tl, tr, br, bl, 16, 4)
    s += '<path d="M72,190 L238,190"/>'
    s += '<path d="M238,190 C244,150 250,110 258,74 C261,62 267,54 278,52"/>'
    s += '<path class="red" d="M272,50 L292,50" stroke-width="7"/>'
    s += L(74, 190, 72, 140) + L(198, 142, 252, 132)
    s += '<path d="M86,174 L194,174"/>' + grid((86, 168), (194, 168), (194, 174), (86, 174), 9, 1)
    s += '<path class="red" d="M52,82 L66,82" stroke-width="5"/>'
    s += wheel(80, 202) + wheel(230, 202)
    s += '<path class="thin" d="M20,214 L300,214"/>'
    s += dim_h(58, 248, 62, "100 – 205 L")
    s += '<text x="22" y="232">EN 1929</text>'
    return svg(s, "Line drawing of a shopping cart with dimension marks")

def baskets():
    s = '<path d="M30,120 L134,120 L124,190 L40,190 Z"/>' + grid((30, 120), (134, 120), (124, 190), (40, 190), 9, 3)
    s += '<path class="red" d="M44,120 C48,84 112,84 120,120" stroke-width="2.4"/>'
    s += '<path class="red" d="M52,120 C58,92 104,92 112,120" stroke-width="1.2"/>'
    s += '<path d="M178,92 L284,92 L276,186 L186,186 Z"/>' + grid((178, 92), (284, 92), (276, 186), (186, 186), 8, 5)
    s += '<path d="M280,92 L292,34"/><path class="red" d="M284,32 L304,36" stroke-width="5"/>'
    s += wheel(194, 198, 9) + wheel(268, 198, 9)
    s += '<path class="thin" d="M16,208 L304,208"/>'
    s += '<text x="82" y="226" text-anchor="middle">22 / 28 L</text><text x="231" y="226" text-anchor="middle">SHOP &amp; ROLL · 34 L</text>'
    return svg(s, "Line drawing of a hand basket and a basket on wheels")

def gates():
    s = '<path d="M150,44 L150,198" stroke-width="5"/>'
    s += '<rect x="138" y="194" width="24" height="10" rx="2"/>'
    s += '<path d="M150,104 L268,104"/><path d="M150,136 L268,136"/><path d="M268,104 L268,136"/>'
    s += '<circle class="fill-red" cx="150" cy="44" r="5"/>'
    s += '<path class="thin" d="M268,120 A118,118 0 0 1 214,214" stroke-dasharray="3 4"/>'
    s += '<path class="thin" d="M18,204 L302,204"/>'
    s += dim_v(118, 44, 204, "1080 mm")
    s += dim_h(150, 268, 226, "MAX 1100 mm")
    return svg(s, "Line drawing of a mechanical shop gate with dimensions")

def trolley():
    s = '<rect x="46" y="166" width="206" height="12" rx="2"/>'
    s += '<path d="M252,172 L252,60"/><path class="red" d="M244,58 L262,58" stroke-width="6"/>'
    s += '<rect class="thin" x="62" y="118" width="72" height="48"/><rect class="thin" x="138" y="118" width="72" height="48"/><rect class="thin" x="88" y="74" width="72" height="44"/>'
    s += wheel(68, 192, 10) + wheel(230, 192, 10)
    s += '<path class="thin" d="M18,204 L302,204"/>'
    s += '<g class="dim"><path d="M286,96 L286,150"/><path d="M280,142 L286,152 L292,142"/></g><text x="284" y="86" text-anchor="middle">≤ 500 KG</text>'
    return svg(s, "Line drawing of a heavy-duty transport trolley")

def shelter():
    s = '<path d="M24,86 L160,42 L296,86"/>'
    s += '<path class="thin" d="M24,86 Q160,8 296,86" stroke-dasharray="3 4"/>'
    s += '<path d="M36,82 L36,204"/><path d="M284,82 L284,204"/><path d="M24,86 L296,86"/>'
    for i, x in enumerate(range(70, 236, 22)):
        s += f'<path class="thin" d="M{x},150 L{x+44},150 L{x+38},176 L{x+6},176 Z"/>'
    s += '<path class="red" d="M64,192 L262,192" stroke-width="2"/>'
    s += '<path class="thin" d="M14,204 L306,204"/>'
    s += '<text x="160" y="226" text-anchor="middle">ALUMINIUM · ANY RAL</text>'
    return svg(s, "Line drawing of a covered cart shelter with pointed and arched roof options")

def coinlock():
    s = '<rect x="92" y="78" width="136" height="96" rx="16"/>'
    s += '<rect class="fill-red" x="150" y="96" width="8" height="40" rx="2"/>'
    s += '<circle cx="154" cy="46" r="13"/><path class="thin" d="M154,62 L154,86" stroke-dasharray="2 3"/>'
    s += '<circle cx="196" cy="150" r="7"/><path d="M196,150 L196,160"/>'
    s += '<path d="M24,126 L92,126" stroke-width="8"/><path d="M228,126 L296,126" stroke-width="8"/>'
    s += '<path class="red" d="M24,126 L92,126" stroke-width="2"/><path class="red" d="M228,126 L296,126" stroke-width="2"/>'
    for i in range(4):
        s += f'<ellipse class="thin" cx="160" cy="{188+i*10}" rx="5" ry="7"/>'
    s += '<text x="160" y="232" text-anchor="middle">BUILT INTO THE HANDLE</text>'
    return svg(s, "Line drawing of a coin lock housing on a cart handle")

def parts():
    s = '<circle cx="150" cy="148" r="52"/><circle cx="150" cy="148" r="40" class="thin"/><circle class="fill-red" cx="150" cy="148" r="16"/>'
    s += '<path d="M150,148 L118,78 L182,78 Z"/><path d="M106,72 L194,72" stroke-width="3"/>'
    s += '<path class="thin" d="M150,62 L150,30" stroke-dasharray="2 3"/><rect x="142" y="18" width="16" height="12" rx="2"/>'
    s += '<path class="red" d="M236,60 L284,108" stroke-width="3"/><circle cx="230" cy="54" r="10"/><path d="M226,50 L234,58"/>'
    s += '<path class="thin" d="M40,204 L280,204"/>'
    s += '<text x="150" y="228" text-anchor="middle">ORIGINAL PARTS</text>'
    return svg(s, "Line drawing of a castor wheel with fork, bolt and wrench")

DRAWINGS = {"carts": cart, "baskets": baskets, "gates": gates, "trolleys": trolley, "shelters": shelter, "coin-locks": coinlock, "parts": parts}
