import sys, math
sys.path.insert(0, '/home/user/tools')
from txt import line, arc, width

CIN = '/tmp/fonts/cinzel.ttf'
COR = '/tmp/fonts/corm-i.ttf'
NOTO = '/tmp/fonts/noto.ttf'
OUT = '/home/user/logo/'

DEFS = '''<defs>
<linearGradient id="g" x1="0" y1="0" x2="0" y2="1">
 <stop offset="0" stop-color="#fff4c8"/><stop offset=".28" stop-color="#f0cf7a"/>
 <stop offset=".52" stop-color="#b98a33"/><stop offset=".7" stop-color="#f6dc95"/>
 <stop offset="1" stop-color="#8a5f1c"/></linearGradient>
<linearGradient id="gh" x1="0" y1="0" x2="1" y2="1">
 <stop offset="0" stop-color="#fff4c8"/><stop offset=".35" stop-color="#e2b95f"/>
 <stop offset=".6" stop-color="#9c6e24"/><stop offset=".8" stop-color="#f3d68b"/>
 <stop offset="1" stop-color="#7d5418"/></linearGradient>
<radialGradient id="disc" cx=".5" cy=".42" r=".62">
 <stop offset="0" stop-color="#24543b"/><stop offset=".65" stop-color="#11301f"/>
 <stop offset="1" stop-color="#08160f"/></radialGradient>
<radialGradient id="face" cx=".45" cy=".38" r=".7">
 <stop offset="0" stop-color="#ffffff"/><stop offset=".75" stop-color="#f6efdf"/>
 <stop offset="1" stop-color="#d9ccb0"/></radialGradient>
<radialGradient id="grape" cx=".35" cy=".3" r=".75">
 <stop offset="0" stop-color="#c25a78"/><stop offset=".55" stop-color="#6e1631"/>
 <stop offset="1" stop-color="#330815"/></radialGradient>
<linearGradient id="wine" x1="0" y1="0" x2="0" y2="1">
 <stop offset="0" stop-color="#a8344a"/><stop offset=".55" stop-color="#7a1e2c"/>
 <stop offset="1" stop-color="#4a0f19"/></linearGradient>
<linearGradient id="glass" x1="0" y1="0" x2="1" y2="1">
 <stop offset="0" stop-color="#ffffff" stop-opacity=".55"/><stop offset=".5" stop-color="#cfe8ff" stop-opacity=".12"/>
 <stop offset="1" stop-color="#ffffff" stop-opacity=".3"/></linearGradient>
<filter id="sh" x="-20%" y="-20%" width="140%" height="140%"><feDropShadow dx="0" dy="3" stdDeviation="3" flood-color="#000" flood-opacity=".55"/></filter>
</defs>'''

GOLD_STROKE = 'stroke="#3a2306" stroke-width="2.2" stroke-linejoin="round"'


def beads(cx, cy, r, n, rad, fill='url(#gh)'):
    out = []
    for i in range(n):
        a = 2 * math.pi * i / n
        out.append(f'<circle cx="{cx+r*math.sin(a):.1f}" cy="{cy-r*math.cos(a):.1f}" r="{rad}"/>')
    return f'<g fill="{fill}">' + ''.join(out) + '</g>'


def crown(cx, top):
    # crown, base width 150, height ~100
    y0 = top
    p = (f'M{cx-78},{y0+98} L{cx-86},{y0+40} L{cx-52},{y0+66} L{cx-30},{y0+22} L{cx-12},{y0+58} '
         f'L{cx},{y0+8} L{cx+12},{y0+58} L{cx+30},{y0+22} L{cx+52},{y0+66} L{cx+86},{y0+40} L{cx+78},{y0+98} Z')
    s = f'<path d="{p}" fill="url(#g)" {GOLD_STROKE}/>'
    s += f'<rect x="{cx-82}" y="{y0+88}" width="164" height="22" rx="5" fill="url(#g)" {GOLD_STROKE}/>'
    for dx, r in ((-86, 7), (-30, 7), (0, 9), (30, 7), (86, 7)):
        yy = {-86: 40, -30: 22, 0: 8, 30: 22, 86: 40}[dx]
        s += f'<circle cx="{cx+dx}" cy="{y0+yy-6}" r="{r}" fill="#fbf3dc" stroke="#3a2306" stroke-width="2"/>'
    s += f'<circle cx="{cx+86}" cy="{y0+34}" r="7" fill="#fbf3dc" stroke="#3a2306" stroke-width="2"/>'
    # jewels on band
    for dx in (-52, 0, 52):
        s += f'<ellipse cx="{cx+dx}" cy="{y0+99}" rx="{9 if dx==0 else 6}" ry="7" fill="url(#wine)" stroke="#3a2306" stroke-width="1.6"/>'
    for dx in (-26, 26):
        s += f'<circle cx="{cx+dx}" cy="{y0+99}" r="4" fill="#2f6b4c" stroke="#3a2306" stroke-width="1.4"/>'
    # fleur on top
    s += (f'<path d="M{cx},{y0-16} C{cx+8},{y0-8} {cx+8},{y0} {cx},{y0+2} C{cx-8},{y0} {cx-8},{y0-8} {cx},{y0-16} Z" '
          f'fill="url(#g)" {GOLD_STROKE}/>')
    return s


def scroll():
    # left side acanthus C-scroll, origin at ring edge (0,0) extending left
    d = ('M0,-70 C-40,-78 -78,-56 -84,-18 C-90,22 -60,50 -30,42 C-6,36 -6,6 -24,2 '
         'C-40,-2 -50,16 -40,26 M0,70 C-30,80 -62,70 -70,44')
    leaf = ('M-6,-40 C-30,-44 -52,-30 -56,-8 C-40,-22 -26,-22 -10,-14 Z '
            'M-6,40 C-26,46 -44,40 -52,26 C-36,30 -22,28 -10,22 Z')
    s = f'<path d="{d}" fill="none" stroke="#3a2306" stroke-width="13" stroke-linecap="round"/>'
    s += f'<path d="{d}" fill="none" stroke="url(#gh)" stroke-width="8" stroke-linecap="round"/>'
    s += f'<path d="{leaf}" fill="url(#gh)" {GOLD_STROKE}/>'
    s += '<circle cx="-40" cy="26" r="5" fill="url(#gh)" stroke="#3a2306" stroke-width="2"/>'
    return s


def grapes(x, y, flip=1):
    s = '<g>'
    # leaf
    s += (f'<path transform="translate({x},{y}) scale({flip},1)" d="M0,0 C18,-22 46,-26 60,-12 C52,-8 50,0 58,8 '
          f'C44,10 40,18 44,28 C28,24 14,16 0,0 Z" fill="#2f6b4c" stroke="#c9a14f" stroke-width="2"/>')
    s += (f'<path transform="translate({x},{y}) scale({flip},1)" d="M0,0 C18,-4 34,0 52,-6 M24,-2 L38,-16 M30,0 L40,14" '
          f'fill="none" stroke="#c9a14f" stroke-width="1.6"/>')
    pts = [(0, 0), (14, 0), (28, 0), (7, 12), (21, 12), (35, 12), (14, 24), (28, 24), (21, 36)]
    for px, py in pts:
        gx = x + flip * (px - 6) - (flip * 30)
        gy = y + 6 + py
        s += f'<circle cx="{gx}" cy="{gy}" r="8.5" fill="url(#grape)" stroke="#2a0710" stroke-width="1.2"/>'
        s += f'<circle cx="{gx-2.5}" cy="{gy-3}" r="2.2" fill="#ffd9e3" opacity=".7"/>'
    s += (f'<path transform="translate({x},{y}) scale({flip},1)" d="M-12,2 C-16,-10 -10,-20 2,-24 C10,-26 12,-34 6,-38" '
          f'fill="none" stroke="#c9a14f" stroke-width="2.4" stroke-linecap="round"/>')
    return s + '</g>'


def panda(cx, cy, k=1.0, simple=False):
    """panda head with monocle & mustache, centred (cx,cy). k scale."""
    t = f'translate({cx},{cy}) scale({k})'
    s = f'<g transform="{t}">'
    # shoulders: black tailcoat, white shirt, bow tie
    if not simple:
        s += ('<path d="M-118,150 C-112,96 -70,74 0,72 C70,74 112,96 118,150 Z" fill="#141414" stroke="#000" stroke-width="2"/>'
              '<path d="M-38,74 L0,150 L38,74 C20,70 -20,70 -38,74 Z" fill="#f7f1e2"/>'
              '<path d="M-38,74 L-14,118 L-56,98 Z M38,74 L14,118 L56,98 Z" fill="#262626" stroke="#000" stroke-width="1.5"/>'
              '<path d="M-2,84 L-34,70 L-34,100 Z M2,84 L34,70 L34,100 Z" fill="url(#wine)" stroke="#2a0710" stroke-width="2"/>'
              '<rect x="-7" y="77" width="14" height="14" rx="3" fill="#7a1e2c" stroke="#2a0710" stroke-width="2"/>'
              '<circle cx="0" cy="112" r="3" fill="url(#gh)"/><circle cx="0" cy="130" r="3" fill="url(#gh)"/>')
    # ears
    s += '<circle cx="-74" cy="-66" r="33" fill="#111"/><circle cx="74" cy="-66" r="33" fill="#111"/>'
    s += '<circle cx="-74" cy="-66" r="16" fill="#2b2b2b"/><circle cx="74" cy="-66" r="16" fill="#2b2b2b"/>'
    # head
    s += '<ellipse cx="0" cy="0" rx="100" ry="88" fill="url(#face)" stroke="#2a2014" stroke-width="2.5"/>'
    # eye patches
    s += ('<ellipse cx="-40" cy="-6" rx="25" ry="31" transform="rotate(28 -40 -6)" fill="#111"/>'
          '<ellipse cx="40" cy="-6" rx="25" ry="31" transform="rotate(-28 40 -6)" fill="#111"/>')
    # eyes
    s += ('<circle cx="-37" cy="-6" r="8" fill="#fff"/><circle cx="-35" cy="-5" r="4.5" fill="#1a120a"/>'
          '<circle cx="37" cy="-6" r="8" fill="#fff"/><circle cx="35" cy="-5" r="4.5" fill="#1a120a"/>'
          '<circle cx="-38" cy="-9" r="1.8" fill="#fff"/><circle cx="34" cy="-9" r="1.8" fill="#fff"/>')
    # brows (dignified)
    s += ('<path d="M-60,-46 C-48,-54 -30,-54 -20,-46" fill="none" stroke="#111" stroke-width="5" stroke-linecap="round"/>'
          '<path d="M60,-48 C48,-58 30,-58 20,-48" fill="none" stroke="#111" stroke-width="5" stroke-linecap="round"/>')
    # monocle on (viewer's) right eye
    s += ('<circle cx="38" cy="-6" r="27" fill="url(#glass)" stroke="#3a2306" stroke-width="9"/>'
          '<circle cx="38" cy="-6" r="27" fill="none" stroke="url(#gh)" stroke-width="5.5"/>'
          '<path d="M28,-24 C34,-28 44,-28 50,-22" fill="none" stroke="#fff" stroke-width="2.4" stroke-linecap="round" opacity=".8"/>')
    if not simple:
        s += ('<path d="M60,10 C84,30 92,58 80,80 C72,94 60,96 52,104" fill="none" stroke="url(#gh)" '
              'stroke-width="2.6" stroke-dasharray="5 3" stroke-linecap="round"/>')
    # nose
    s += '<path d="M-14,22 C-14,14 14,14 14,22 C14,30 4,36 0,36 C-4,36 -14,30 -14,22 Z" fill="#111"/>'
    s += '<ellipse cx="-4" cy="20" rx="4" ry="2.2" fill="#fff" opacity=".55"/>'
    # handlebar mustache
    s += ('<path d="M0,40 C-10,34 -26,34 -40,42 C-52,49 -60,48 -66,40 C-70,34 -64,26 -58,30 C-62,34 -60,40 -52,38 '
          'C-40,34 -30,50 -12,50 C-6,50 -2,46 0,44 C2,46 6,50 12,50 C30,50 40,34 52,38 C60,40 62,34 58,30 '
          'C64,26 70,34 66,40 C60,48 52,49 40,42 C26,34 10,34 0,40 Z" fill="#111" stroke="#000" stroke-width="1"/>')
    # smile
    s += '<path d="M-12,60 C-6,66 6,66 12,60" fill="none" stroke="#3a2a1a" stroke-width="3" stroke-linecap="round"/>'
    return s + '</g>'


def emblem(cx=300, cy=360):
    R = 232
    s = ''
    # side scrolls
    s += f'<g transform="translate({cx-R+8},{cy})">{scroll()}</g>'
    s += f'<g transform="translate({cx+R-8},{cy}) scale(-1,1)">{scroll()}</g>'
    # ring
    s += f'<circle cx="{cx}" cy="{cy}" r="{R+4}" fill="#2a1603"/>'
    s += f'<circle cx="{cx}" cy="{cy}" r="{R}" fill="url(#g)"/>'
    s += f'<circle cx="{cx}" cy="{cy}" r="{R-10}" fill="#0c2016" stroke="#3a2306" stroke-width="2"/>'
    s += f'<circle cx="{cx}" cy="{cy}" r="{R-50}" fill="url(#g)" stroke="#3a2306" stroke-width="2"/>'
    s += f'<circle cx="{cx}" cy="{cy}" r="{R-57}" fill="url(#disc)" stroke="#3a2306" stroke-width="2"/>'
    s += beads(cx, cy, R - 63, 72, 1.8, '#c9a14f')
    # ring text
    s += f'<path d="{arc(CIN, "THE PANDA ESTATE", 26, cx, cy, R-40, 0, track=3)}" fill="url(#g)"/>'
    for a in (-62, 62):
        x, y = cx + (R - 30) * math.sin(math.radians(a)), cy - (R - 30) * math.cos(math.radians(a))
        s += star(x, y, 8)
    s += f'<path d="{arc(CIN, "MUSIC · BISTRO · CELLAR", 18, cx, cy, R-24, 180, track=2.4, inside_bottom=True)}" fill="url(#g)"/>'
    # inner scene, clipped to disc
    s += f'<clipPath id="cd"><circle cx="{cx}" cy="{cy}" r="{R-59}"/></clipPath><g clip-path="url(#cd)">'
    # sunburst
    rays = ''.join(
        f'<path d="M{cx},{cy-30} L{cx+300*math.sin(math.radians(a-3)):.1f},{cy-30-300*math.cos(math.radians(a-3)):.1f} '
        f'L{cx+300*math.sin(math.radians(a+3)):.1f},{cy-30-300*math.cos(math.radians(a+3)):.1f} Z"/>'
        for a in range(0, 360, 15))
    s += f'<g fill="#f0cf7a" opacity=".09">{rays}</g>'
    # grapes in lower corners
    s += grapes(cx - 118, cy + 52, 1) + grapes(cx + 118, cy + 52, -1)
    s += panda(cx, cy - 6, 0.98)
    s += '</g>'
    # crown on top
    s += crown(cx, cy - R - 98)
    # ribbon
    s += ribbon(cx, cy + R + 2, 'VINUM · MUSICA · AMICITIA')
    return s


def star(x, y, r):
    pts = []
    for i in range(8):
        rr = r if i % 2 == 0 else r * 0.38
        a = math.pi / 4 * i
        pts.append(f'{x+rr*math.sin(a):.1f},{y-rr*math.cos(a):.1f}')
    return f'<polygon points="{" ".join(pts)}" fill="url(#gh)" stroke="#3a2306" stroke-width="1"/>'


def ribbon(cx, y, text):
    w = 400
    h = 46
    s = ''
    # tails
    for sgn in (-1, 1):
        x0 = cx + sgn * (w / 2 - 20)
        x1 = cx + sgn * (w / 2 + 46)
        s += (f'<path d="M{x0},{y+14} L{x1},{y+14} L{x1-sgn*18},{y+14+h/2} L{x1},{y+14+h} L{x0},{y+14+h} Z" '
              f'fill="#4a0f19" stroke="#c9a14f" stroke-width="2.4"/>')
        s += f'<path d="M{x0},{y+14+h} L{cx+sgn*(w/2-20)},{y+h} L{cx+sgn*(w/2)},{y+h} Z" fill="#2a0710"/>'
    # main band (slight arch)
    s += (f'<path d="M{cx-w/2},{y} Q{cx},{y-22} {cx+w/2},{y} L{cx+w/2},{y+h} Q{cx},{y+h-22} {cx-w/2},{y+h} Z" '
          f'fill="url(#wine)" stroke="#e9c877" stroke-width="3" filter="url(#sh)"/>')
    s += (f'<path d="M{cx-w/2+8},{y+6} Q{cx},{y-15} {cx+w/2-8},{y+6} M{cx-w/2+8},{y+h-6} Q{cx},{y+h-27} {cx+w/2-8},{y+h-6}" '
          f'fill="none" stroke="#e9c877" stroke-width="1" opacity=".7"/>')
    # text on a gentle arc: big radius
    r = 1000
    ccy = y + h / 2 + 8 - 11 + r
    s += f'<path d="{arc(CIN, text, 19, cx, ccy, r, 0, track=2.2)}" fill="url(#g)"/>'
    return s


def svg(w, h, body, bg=None):
    b = f'<rect width="{w}" height="{h}" fill="{bg}"/>' if bg else ''
    return (f'<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 {w} {h}" width="{w}" height="{h}">'
            f'<title>熊貓的釀酒莊園 The Panda Estate</title>{DEFS}{b}{body}</svg>')


def wordmark(cx, y, size=64, sub=True):
    d = line(NOTO, '熊貓的釀酒莊園', size, cx, y, track=size * 0.12)
    s = f'<path d="{d}" fill="none" stroke="#2a1603" stroke-width="{size*0.12:.1f}" stroke-linejoin="round"/>'
    s += f'<path d="{d}" fill="url(#g)" stroke="#fff1c2" stroke-width="0.8"/>'
    if sub:
        d2 = line(COR, 'Music Bistro & Grand Cellar', size * 0.42, cx, y + size * 0.78, track=1)
        s += f'<path d="{d2}" fill="#e9c877"/>'
        wl = width(NOTO, '熊貓的釀酒莊園', size, size * 0.12)
        yl = y + size * 0.27
        s += (f'<path d="M{cx-wl/2},{yl} L{cx-12},{yl} M{cx+12},{yl} L{cx+wl/2},{yl}" stroke="#c9a14f" stroke-width="2"/>'
              f'<path d="M{cx},{yl-6} L{cx+6},{yl} L{cx},{yl+6} L{cx-6},{yl} Z" fill="url(#gh)"/>')
    return s


if __name__ == '__main__':
    em = emblem(340, 360)
    open(OUT + 'logo-emblem.svg', 'w').write(svg(680, 680, em))
    # vertical lockup
    full = f'<g transform="translate(20,0)">{emblem(340,360)}</g>' + wordmark(360, 790, 72)
    open(OUT + 'logo-full.svg', 'w').write(svg(720, 880, full))
    # horizontal lockup: emblem scaled 0.3
    hz = f'<g transform="translate(0,2) scale(0.36)">{emblem(340,360)}</g>'
    d = line(NOTO, '熊貓的釀酒莊園', 62, 0, 0, track=7)
    wl = width(NOTO, '熊貓的釀酒莊園', 62, 7)
    hz += f'<g transform="translate({262+wl/2},128)">{wordmark(0,0,62)}</g>'
    open(OUT + 'logo-horizontal.svg', 'w').write(svg(int(262 + wl + 24), 250, hz))
    # favicon / app icon: simplified
    fav = ('<circle cx="256" cy="256" r="250" fill="url(#g)"/><circle cx="256" cy="256" r="232" fill="#2a1603"/>'
           '<circle cx="256" cy="256" r="224" fill="url(#disc)"/>'
           '<clipPath id="cf"><circle cx="256" cy="256" r="224"/></clipPath>'
           f'<g clip-path="url(#cf)">{panda(256, 250, 1.75, simple=False)}</g>'
           '<circle cx="256" cy="256" r="224" fill="none" stroke="url(#g)" stroke-width="10"/>')
    open(OUT + 'logo-icon.svg', 'w').write(svg(512, 512, fav))
    print('done')
