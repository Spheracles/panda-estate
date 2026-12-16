from fontTools.ttLib import TTFont
from fontTools.pens.svgPathPen import SVGPathPen
from fontTools.pens.transformPen import TransformPen
import math
_F={}
def font(p):
    if p not in _F:
        f=TTFont(p); _F[p]=(f,f.getGlyphSet(),f.getBestCmap(),f['head'].unitsPerEm)
    return _F[p]
def glyph(p,ch,size,x,y,rot=0):
    f,gs,cm,upm=font(p); g=cm.get(ord(ch))
    if g is None: return '',0
    s=size/upm; adv=gs[g].width*s
    c,sn=math.cos(math.radians(rot)),math.sin(math.radians(rot))
    pen=SVGPathPen(gs)
    # glyph coords (u,v) -> scale, flip, rotate, translate
    tp=TransformPen(pen,(s*c, s*sn, s*sn*1, -s*c, x, y) if False else (c*s, sn*s, sn*s, -c*s, x, y))
    gs[g].draw(tp); return pen.getCommands(),adv
def width(p,text,size,track=0):
    f,gs,cm,upm=font(p)
    return sum(gs[cm[ord(ch)]].width*size/upm+track for ch in text if ord(ch) in cm)-track
def line(p,text,size,cx,y,track=0):
    w=width(p,text,size,track); x=cx-w/2; d=[]
    for ch in text:
        cmd,adv=glyph(p,ch,size,x,y); d.append(cmd); x+=adv+track
    return ' '.join(d)
def arc(p,text,size,cx,cy,r,mid_deg,track=0,inside_bottom=False):
    """text centred on angle mid_deg (0=top, clockwise). top: reads clockwise outward; bottom: counter-clockwise, upright"""
    f,gs,cm,upm=font(p); w=width(p,text,size,track); total=w/r
    d=[]
    if not inside_bottom:
        a=math.radians(mid_deg)-total/2
        for ch in text:
            g=cm[ord(ch)]; adv=gs[g].width*size/upm
            am=a+(adv/2)/r
            # glyph centre point on circle, baseline tangent
            px=cx+r*math.sin(am); py=cy-r*math.cos(am)
            rot=math.degrees(am)
            # shift back half advance along tangent
            sx=px-math.cos(am)*adv/2; sy=py-math.sin(am)*adv/2
            cmd,_=glyph(p,ch,size,sx,sy,rot); d.append(cmd); a+=(adv+track)/r
    else:
        a=math.radians(mid_deg)+total/2
        for ch in text:
            g=cm[ord(ch)]; adv=gs[g].width*size/upm
            am=a-(adv/2)/r
            px=cx+r*math.sin(am); py=cy-r*math.cos(am)
            rot=math.degrees(am)-180
            sx=px+math.cos(am)*adv/2; sy=py+math.sin(am)*adv/2
            cmd,_=glyph(p,ch,size,sx,sy,rot); d.append(cmd); a-=(adv+track)/r
    return ' '.join(d)
