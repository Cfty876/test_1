"""Original Pervik editorial artwork. Standard library only; no downloaded art."""
from pathlib import Path
from html import escape
import json
import math

ROOT = Path(__file__).resolve().parents[2]
OUT = ROOT / 'design/archive/initiative-svg'
INK, RED, PAPER, SOFT = '#282c30', '#df002b', '#fffdf8', '#e2e1da'
SAGE, BLUE, GOLD, SKIN = '#a9bda7', '#a6bbce', '#e6bd71', '#dca688'

def rect(x,y,w,h,c=PAPER,r=8,stroke=INK,sw=3):
    return f'<rect x="{x}" y="{y}" width="{w}" height="{h}" rx="{r}" fill="{c}" stroke="{stroke}" stroke-width="{sw}"/>'
def circle(x,y,r,c=PAPER,stroke=INK,sw=3):
    return f'<circle cx="{x}" cy="{y}" r="{r}" fill="{c}" stroke="{stroke}" stroke-width="{sw}"/>'
def ellipse(x,y,rx,ry,c=SOFT):
    return f'<ellipse cx="{x}" cy="{y}" rx="{rx}" ry="{ry}" fill="{c}"/>'
def path(d,c='none',stroke=INK,sw=3):
    return f'<path d="{d}" fill="{c}" stroke="{stroke}" stroke-width="{sw}"/>'
def line(x,y,a,b,c=INK,sw=3): return path(f'M{x} {y}L{a} {b}',stroke=c,sw=sw)
def group(s,x=0,y=0,scale=1,rotate=0):
    return f'<g transform="translate({x} {y}) scale({scale}) rotate({rotate})">{s}</g>'
def poly(points,c,stroke=INK,sw=3):
    return f'<polygon points="{points}" fill="{c}" stroke="{stroke}" stroke-width="{sw}"/>'
def panel(x,y,w,h,c=PAPER): return rect(x+9,y+10,w,h,SOFT,12,'none')+rect(x,y,w,h,c,12)
def lines(x,y,w,n=4,gap=12,c='#acafa9'):
    return ''.join(line(x,y+i*gap,x+w-(i%3)*13,y+i*gap,c,2) for i in range(n))
def book(x,y,w=90,h=115,c=RED,angle=0):
    s=rect(0,0,w,h,c,5)+rect(8,h-17,w-8,17,PAPER,3)+line(13,4,13,h-22,INK,2)+line(w-20,15,w-20,34,PAPER,3)+lines(17,h-12,w-24,2,6)
    return group(s,x,y,1,angle)
def leaf(x,y,s=1,c=SAGE,angle=0):
    return group(path('M0 0C-38-2-52-35-43-60C-12-52 8-34 0 0Z',c)+path('M0 0L-29-42',sw=2),x,y,s,angle)
def plant(x,y,s=1):
    a=path('M0 0V-120',sw=5)+leaf(0,-34,.65)+leaf(0,-62,.8,RED,95)+leaf(0,-91,.55,SAGE)
    return group(a+poly('-32,0 32,0 23,53 -23,53',PAPER)+line(-34,2,34,2,INK,5),x,y,s)
def person(x,y,s=1,shirt=RED,pose='stand',skin=SKIN):
    a=ellipse(0,5,39,8,'#d2d0c8')
    a+=path('M-24-85L-29-10H-11L0-71L10-10H29L22-85Z',INK)+path('M-29-11L-37 0H-6V-10M10-10V0H40L29-11',PAPER)
    a+=path('M-30-151Q0-168 30-151L38-79Q0-69-38-79Z',shirt)
    a+=path('M-10-157L0-136L10-157',PAPER,sw=2)+line(-24,-101,24,-101,PAPER,3)
    a+=circle(0,-186,23,skin)+path('M-24-186Q-28-222 3-214Q29-216 24-183L17-194Q-3-192-15-204Z',INK)
    a+=circle(-7,-183,1.5,INK,'none')+circle(8,-183,1.5,INK,'none')+path('M-4-173Q1-169 6-174',sw=1.5)
    if pose=='wave':
        a+=path('M-28-145L-52-118L-69-144',stroke=INK,sw=21)+path('M-28-145L-52-118L-69-144',stroke=shirt,sw=17)+circle(-70,-151,8,skin)+path('M29-143L44-175L56-202',stroke=INK,sw=21)+path('M29-143L44-175L56-202',stroke=shirt,sw=17)+circle(59,-211,8,skin)
    elif pose=='carry':
        a+=path('M-28-143L-47-105L-9-99M29-143L47-105L9-99',stroke=INK,sw=21)+path('M-28-143L-47-105L-9-99M29-143L47-105L9-99',stroke=shirt,sw=17)+circle(-7,-99,7,skin)+circle(8,-99,7,skin)
    else:
        a+=path('M-29-142L-48-94M29-142L45-98',stroke=INK,sw=21)+path('M-29-142L-48-94M29-142L45-98',stroke=shirt,sw=17)+circle(-49,-87,8,skin)+circle(46,-91,8,skin)
    return group(a,x,y,s)
def windows(x,y,cols,rows,step=22):
    return ''.join(rect(x+i*step,y+j*step,7,11,'#f9f8f3',1,'none') for i in range(cols) for j in range(rows))
def skyline():
    a=''
    for x,y,w,h in [(62,228,73,130),(146,185,87,173),(255,245,61,113),(628,227,72,131),(718,172,72,186),(803,255,47,103)]:
        a+=rect(x,y,w,h,'#deded7',2,'none')+windows(x+13,y+18,max(1,int(w/24)),int((h-20)/25),24)
    return a
def stage(mode='city',tone='#f1eee7'):
    a=rect(0,0,900,540,tone,0,'none')
    if mode=='city': a+=circle(665,142,81,'#e9d7c7','none')+skyline()
    elif mode=='studio':
        a+=rect(110,70,680,305,'#e5e5df',16,'none')+rect(141,97,230,201,'#f9f8f2',5,'none')+line(256,97,256,298,'#d6d5ce',4)+line(141,194,371,194,'#d6d5ce',4)
    elif mode=='nature':
        a+=circle(682,139,68,'#ead8b4','none')+path('M0 347Q160 213 340 340Q572 224 900 337V540H0Z','#d6dfcf','none')+path('M0 389Q243 288 448 388Q673 305 900 381V540H0Z','#e3e8db','none')
    elif mode=='tech':
        a+=rect(116,84,668,305,'#dde5e9',18,'none')+rect(145,110,608,250,'#f4f5f0',12,'none')
    a+=path('M0 422Q450 386 900 422V540H0Z','#e8e6df','none')+ellipse(460,451,325,31,'#d5d3ca')
    return a
def bin_(x,y,c=RED,s=1):
    a=poly('0,0 92,0 82,132 10,132',c)+rect(-7,-12,106,20,PAPER,4)+rect(25,-26,42,13,PAPER,4)
    a+=path('M35 49L47 27L59 48M27 65L16 84H41M68 63L79 84H55',stroke=PAPER,sw=5)+circle(21,139,7,INK)+circle(73,139,7,INK)
    return group(a,x,y,s)
def box(x,y,w=150,h=95,c=GOLD):
    return rect(x,y,w,h,c,3)+poly(f'{x},{y} {x+20},{y-24} {x+w-15},{y-24} {x+w},{y}',PAPER)+line(x+w/2,y,x+w/2,y+h,INK,2)+rect(x+18,y+20,34,14,PAPER,1,'none')
def laptop(x,y,s=1):
    a=panel(0,0,260,166)+rect(15,15,230,130,'#e9edf0',5)+path('M-22 166H282L263 188H0Z',PAPER)+path('M87 167H174L166 177H94Z',SOFT,sw=2)
    return group(a,x,y,s)
def camera(x,y,s=1):
    a=panel(0,0,230,140)+poly('29,0 45,-25 110,-25 124,0',RED)+rect(164,16,44,19,RED,3)+circle(100,72,50,INK)+circle(100,72,34,BLUE)+circle(100,72,21,'#d9e5eb')+path('M87 62L109 82',stroke=PAPER,sw=6)+rect(11,25,19,54,INK,5)
    return group(a,x,y,s)
def mic(x,y,s=1):
    a=rect(-21,-110,42,94,INK,21)+path('M-34-58V-28Q0 16 34-28V-58M0 0V57M-42 59H42',sw=6)+path('M-12-88H12M-12-74H12M-12-60H12',stroke=PAPER,sw=2)
    return group(a,x,y,s)
def board(x,y,w=260,h=175):
    return panel(x,y,w,h,'#445750')+line(x+35,y+h,x+12,y+h+101,INK,8)+line(x+w-35,y+h,x+w-12,y+h+101,INK,8)
def desk(x,y,w=350): return rect(x,y,w,17,PAPER,3)+line(x+23,y+19,x+12,y+111,INK,9)+line(x+w-23,y+19,x+w-12,y+111,INK,9)

def cleanup():
    a=stage('studio','#edf0e8')+ellipse(448,437,230,20,'#d6ded0')
    a+=bin_(420,270,RED,1.18)+path('M275 425Q253 396 275 363L293 344H321L340 366Q358 400 336 425Z',INK)+path('M292 344L284 329M322 344L329 329',sw=5)
    a+=line(634,178,590,365,INK,9)+poly('565,354 615,365 638,424 537,424',GOLD)+path('M558 419L575 375M580 420L591 379M603 420L605 383',sw=3)
    return a


def recycling():
    return stage('studio','#edf0e9')+bin_(234,291,SAGE,1.05)+bin_(402,261,RED,1.27)+bin_(608,302,BLUE,.97)+book(183,246,58,74,GOLD,-17)+group(rect(0,0,26,64,PAPER,9)+rect(7,-11,12,15,BLUE,2),635,190,1,24)+path('M332 159Q458 89 592 163',stroke=INK,sw=4)+poly('579,145 599,166 570,173',RED)
def planting():
    return stage('nature','#f0f1e9')+person(239,446,1.05,RED,'carry')+path('M493 399V157',stroke=INK,sw=12)+circle(452,204,64,SAGE)+circle(527,194,73,SAGE)+circle(487,133,70,SAGE)+path('M491 290L443 231M494 250L532 209',sw=5)+ellipse(494,417,87,17,'#b5a58b')+plant(345,377,.62)+path('M654 239L694 428',sw=7)+path('M679 381L716 375L729 425Q708 460 689 433Z',PAPER)+rect(636,208,30,38,RED,9)
def animals():
    a=stage('studio','#f1ece5')+ellipse(450,431,238,19,'#ded6c9')
    # Two clean, symmetrical faces: floppy dog ears and upright cat ears.
    a+=path('M239 271Q204 252 205 304L218 360Q230 380 249 350M383 271Q420 252 418 304L405 360Q393 380 375 350',GOLD)
    a+=rect(240,243,143,155,GOLD,56)+ellipse(311,357,42,28,PAPER)+circle(280,310,5,INK)+circle(342,310,5,INK)+ellipse(311,343,14,10,INK)+path('M311 353V367M292 366Q311 383 331 366',sw=3)
    a+=path('M510 291L510 223L560 256Q586 247 612 256L662 223V291Q682 330 657 369Q586 421 516 369Q492 330 510 291Z',PAPER)+poly('523,269 523,247 543,263',RED,'none')+poly('629,263 649,247 649,269',RED,'none')
    a+=circle(551,311,5,INK)+circle(622,311,5,INK)+poly('577,333 596,333 586,343',RED)+path('M586 343V353Q570 366 559 354M586 353Q603 366 615 354M516 337L542 342M631 342L657 337',sw=3)
    a+=path('M386 407H514L500 446H400Z',RED)+ellipse(450,407,64,10,PAPER)
    return a


def food():
    a=stage('studio','#f3eee4')+person(238,445,1.04,RED,'carry')+desk(398,350,335)+box(431,312,247,103)
    a+=group(rect(0,0,39,105,PAPER,7)+rect(9,-12,20,18,RED,3),448,234)+path('M517 314V250Q526 227 539 249V314',GOLD)+path('M533 266L548 255M533 286L550 275',stroke=PAPER,sw=2)+circle(587,287,27,RED)+leaf(587,266,.4,SAGE,90)+rect(610,237,42,76,SAGE,4)+line(612,261,650,261,PAPER,4)
    return a
def elders():
    a=stage('studio','#f2ece5')+ellipse(451,446,218,17,'#ddd6cd')
    # Standing elder and volunteer, without intersecting bench or decorative limbs.
    a+=person(340,442,1.18,PAPER,'stand')+path('M313 223Q310 185 340 189Q370 185 369 223L358 207Q340 216 322 207Z','#a6a8a1')
    a+=circle(331,226,7,'none')+circle(350,226,7,'none')+line(338,225,343,225,INK,2)
    a+=path('M390 335Q412 319 415 342V447',sw=7)+line(404,447,425,447,INK,5)
    a+=person(578,442,1.18,RED,'stand')+rect(474,349,70,89,SAGE,6)+path('M491 349V336Q509 311 527 336V349',sw=4)+path('M496 388L509 400L526 377',stroke=PAPER,sw=5)
    return a


def volunteers():
    return stage('city','#f1ece8')+person(252,443,1.08,RED,'wave')+person(453,452,1.28,PAPER,'carry','#bc8169')+person(662,443,1.08,RED,'stand')+rect(412,307,82,95,RED,5)+rect(431,295,44,16,PAPER,4)+lines(428,329,47,4,15,PAPER)+path('M321 178Q450 115 578 176',stroke=SAGE,sw=5)
def festival():
    a=stage('city','#f4ece7')+rect(246,190,405,215,INK,6)+rect(267,211,363,167,RED,3)+poly('224,188 450,95 675,188',PAPER)+path('M170 119Q452 218 742 116',sw=3)
    for x,y in [(211,134),(304,158),(398,172),(494,171),(590,154),(684,133)]:a+=poly(f'{x},{y} {x+33},{y+8} {x+11},{y+41}',RED)
    a+=rect(217,397,466,28,PAPER,3)+rect(163,311,64,114,INK,5)+circle(195,381,18,PAPER)+rect(682,311,64,114,INK,5)+circle(714,381,18,PAPER)+mic(450,294,.64)
    for x in [250,340,550,645]:a+=person(x,493,.4,PAPER if x%2 else RED,'wave')
    return a
def concert():
    a=stage('studio','#f3ece5')+mic(270,292,1.36)+path('M612 340Q657 310 663 353Q659 389 631 416Q587 443 559 403Q534 374 567 348Q584 335 582 308L603 206L628 211Z',RED)+poly('599,209 615,130 644,134 629,215',PAPER)+circle(605,372,23,INK)+line(614,149,594,398,PAPER,2)
    a+=circle(441,344,83,PAPER)+circle(441,344,66,RED)+circle(441,344,43,PAPER)+line(389,408,371,451,INK,5)+line(489,408,509,451,INK,5)+ellipse(708,240,54,9,GOLD)+line(708,246,708,430,INK,5)+line(681,430,737,430,INK,4)
    return a
def theatre():
    a=stage('studio','#f1e9e7')+panel(220,110,457,312,INK)+path('M226 116H367Q346 230 289 346L229 409Z',RED)+path('M670 116H531Q552 232 609 346L670 409Z',RED)+line(226,193,338,193,PAPER,2)+line(559,193,670,193,PAPER,2)+rect(204,418,489,24,PAPER,3)
    a+=group(path('M0 0Q65-22 131 0L120 83Q64 162 10 83Z',PAPER)+path('M25 46Q39 31 55 46M78 46Q93 31 108 46M36 78Q66 111 99 78',sw=5),342,222,1,-12)
    a+=group(path('M0 0Q54-18 108 0L99 68Q55 134 8 68Z',GOLD)+path('M22 36Q34 25 46 36M65 36Q78 25 90 36M29 84Q54 57 83 84',sw=4),483,251,.83,17)
    return a
def sport():
    a=stage('city','#edf0eb')+path('M120 421L439 325L777 421L452 497Z',SAGE)+path('M230 420L444 356L666 420L452 467Z',stroke=PAPER,sw=3)+ellipse(449,419,65,20,PAPER)+ellipse(449,419,56,16,SAGE)
    a+=line(645,160,645,387,INK,8)+panel(557,107,182,111)+rect(601,139,82,50,PAPER,2)+ellipse(644,203,43,9,RED)+path('M609 211L619 260H669L679 211M622 219L647 260L668 219',stroke=PAPER,sw=3)+circle(328,347,59,RED)+path('M272 347H385M328 288V406M289 305Q344 347 290 387M366 305Q312 347 365 388',sw=3)+person(475,396,.8,PAPER,'wave')
    return a
def running():
    a=stage('studio','#f2eee5')+path('M80 431Q420 354 817 421L845 487Q422 423 95 501Z',RED)+path('M88 455Q422 381 829 448M92 479Q420 405 839 472',stroke=PAPER,sw=3)
    # Side profile runner: connected limbs, bent elbows and a planted front foot.
    a+=path('M445 292L392 351L323 360',stroke=INK,sw=22)+path('M455 293L521 352L552 433',stroke=INK,sw=23)
    a+=path('M313 351L333 369L298 391L281 377Z',PAPER)+path('M540 427L563 427L590 442Q594 453 578 453H538Z',PAPER)
    a+=path('M443 210L404 244L365 222',stroke=SKIN,sw=17)+path('M427 197L471 209L477 269L451 305L418 282Z',RED)
    a+=path('M468 221L515 248L552 212',stroke=SKIN,sw=17)+circle(554,209,9,SKIN)+circle(359,219,9,SKIN)
    a+=path('M450 200L454 179L471 180L469 205',SKIN)+circle(466,156,26,SKIN)+path('M441 153Q438 121 470 128Q494 129 490 152L476 143L452 148Z',INK)+path('M490 155L497 166H489',SKIN)+circle(480,156,2,INK,'none')
    a+=path('M243 197H335M220 228H309M245 258H330',stroke=SAGE,sw=6)
    return a


def games():
    a=stage('studio','#f2ede4')+poly('193,322 493,236 744,354 441,455',PAPER)
    for row in range(6):
        for col in range(6):
            if (row+col)%2==0:
                x=208+col*48+row*39;y=324-col*13+row*18
                a+=poly(f'{x},{y} {x+48},{y-13} {x+87},{y+5} {x+39},{y+18}',SAGE,'none')
    a+=group(rect(0,0,95,95,RED,14)+''.join(circle(x,y,5,PAPER,'none') for x,y in [(23,23),(72,23),(47,47),(23,72),(72,72)]),210,217,1,-12)
    a+=path('M473 322L483 270H513L524 322M475 270H521L516 249H480Z',INK)+ellipse(499,327,37,11,INK)+circle(499,230,17,INK)+group(rect(0,0,82,119,PAPER,9)+poly('25,37 41,15 57,37 41,59',RED),616,222,1,17)
    return a
def workshop():
    a=stage('studio','#f2ebe4')+desk(175,353,557)+line(538,184,480,425,INK,8)+line(538,184,620,425,INK,8)+panel(447,134,190,205)+path('M470 294Q499 176 532 267T613 192',stroke=RED,sw=17)+path('M475 317Q520 289 610 309',stroke=SAGE,sw=12)
    a+=rect(240,265,72,86,GOLD,6)+path('M258 265L242 183M281 265L294 178M294 265L316 211',stroke=INK,sw=8)+path('M236 181L241 154L250 179M289 176L298 149L302 180',RED)+ellipse(374,335,58,21,PAPER)+circle(345,326,9,RED)+circle(378,321,9,BLUE)+circle(405,333,9,GOLD)+book(635,300,56,52,SAGE,-12)
    return a
def reading():
    a=stage('studio','#f0eee5')+desk(186,352,531)+book(245,273,83,79,RED,-9)+book(627,227,55,122,SAGE,8)+book(571,247,45,103,GOLD,3)
    a+=path('M348 285Q409 269 451 304Q492 270 551 286V366Q495 350 451 378Q405 351 348 368Z',PAPER)+line(451,307,451,376,INK,2)+lines(368,309,61,4,12)+lines(473,309,58,4,12)+line(218,337,218,182,INK,6)+path('M173 184Q219 108 263 184Z',RED)+ellipse(218,339,38,9,INK)+plant(744,335,.55)
    return a
def science():
    a=stage('tech','#eaf0ed')+desk(174,354,552)+path('M387 317Q412 219 492 229L522 280L498 297L470 263Q446 265 440 327Z',INK)+poly('484,220 520,153 552,171 516,238',PAPER)+poly('512,153 521,134 565,156 554,175',RED)+rect(382,328,166,25,PAPER,7)+line(428,298,488,298,PAPER,6)
    a+=path('M253 238V286L222 335Q215 351 236 351H315Q336 351 327 334L295 286V238Z',PAPER)+path('M235 320H314L326 340H226Z',SAGE,'none')+rect(246,229,56,13,RED,3)+path('M605 244V276L582 332Q573 351 596 351H654Q674 351 667 333L641 276V244Z',PAPER)+path('M592 315H656L669 342H583Z',RED,'none')
    a+=path('M650 157L703 191L683 235M703 191L740 231',sw=3)
    for x,y,r in [(650,157,13),(703,191,11),(683,235,12),(740,231,10)]:a+=circle(x,y,r,SAGE)
    return a
def education():
    a=stage('studio','#eff0e8')+board(319,124,351,210)+path('M352 260L407 209L448 243L503 173L546 211L618 170',stroke=PAPER,sw=5)+line(351,296,627,296,PAPER,2)+circle(590,259,19,GOLD)+person(210,440,1.05,RED,'wave')+desk(380,383,303)+book(428,310,85,70,GOLD,-8)+rect(572,328,47,51,RED,5)+line(585,332,577,291,INK,5)+line(601,332,612,290,INK,5)
    return a
def history():
    a=stage('city','#f2eade')+poly('253,227 450,128 653,227',RED)+rect(265,229,375,195,PAPER,3)+rect(244,419,419,24,PAPER,2)+rect(228,443,452,15,PAPER,2)
    for x in [294,377,461,545]:a+=rect(x,255,44,153,'#e9dcc7',3)+rect(x-8,242,60,15,PAPER,2)+rect(x-8,401,60,15,PAPER,2)+line(x+13,266,x+13,392,'#b9ac95',2)+line(x+30,266,x+30,392,'#b9ac95',2)
    a+=circle(450,195,24,PAPER)+path('M450 178V195L462 203',sw=3)+group(rect(0,0,73,96,SAGE,5)+lines(12,20,49,5,12),159,322,1,-13)+person(744,440,.78,INK,'stand')
    return a
def tourism():
    a=stage('nature','#eeeee3')+path('M68 340L267 124L452 342Z','#a5b7a8',sw=2)+poly('209,187 267,124 322,188 281,170 253,187 237,171',PAPER,'none')+path('M466 540Q677 398 437 317',stroke=PAPER,sw=45)+plant(726,335,.9)
    a+=panel(287,252,170,169,RED)+path('M318 253V224Q373 179 426 224V252',stroke=INK,sw=10)+rect(312,331,122,69,PAPER,12)+path('M320 290H427M351 354V379M391 354V379',stroke=PAPER,sw=4)+circle(576,354,72,PAPER)+circle(576,354,58,'#e7e5db')+poly('554,382 585,308 594,375 564,403',RED)+line(576,289,576,297,INK,3)+line(576,411,576,419,INK,3)
    return a
def photo():
    a=stage('city','#ecebea')+camera(292,259,1.43)+group(panel(0,0,149,165)+rect(12,12,125,102,BLUE,3)+path('M12 115L55 72L83 96L119 58L137 115Z',SAGE)+circle(43,39,12,GOLD),129,177,.9,-13)+group(panel(0,0,127,147)+rect(11,11,105,93,SAGE,3)+circle(61,54,25,RED),639,197,.9,14)+path('M327 254Q370 127 557 163',sw=8)+path('M328 254Q370 142 555 174',stroke=RED,sw=3)
    return a
def video():
    a=stage('studio','#e9eef0')+panel(458,221,271,170)+rect(473,237,241,119,INK,6)+poly('561,262 561,330 614,297',RED)+line(572,391,572,425,INK,6)+line(517,427,646,427,INK,6)
    a+=panel(214,210,169,115,RED)+poly('385,236 441,215 441,323 385,302',PAPER)+circle(252,195,41,PAPER)+circle(341,195,41,PAPER)+circle(252,195,17,INK)+circle(341,195,17,INK)+line(297,326,297,429,INK,8)+line(298,365,248,442,INK,7)+line(299,365,349,442,INK,7)+group(rect(0,0,139,70,INK,4)+poly('0,0 135,-30 140,-6 5,24',PAPER)+path('M14 5L32 15M47-3L65 8M80-10L98 1M113-17L131-6',stroke=RED,sw=8),624,164,.8,-7)
    return a
def journalism():
    a=stage('studio','#f2e9e3')+group(panel(0,0,282,292)+rect(20,23,242,28,RED,2)+rect(20,71,108,91,BLUE,2)+lines(147,78,96,7,13)+lines(20,187,110,6,13)+lines(151,187,95,6,13),252,118,1,-7)+mic(658,296,1.2)+path('M639 359Q580 384 624 412T562 444',sw=4)+rect(604,269,102,49,RED,5)+line(625,289,682,289,PAPER,4)+book(142,335,84,89,GOLD,-12)
    return a
def design():
    a=stage('tech','#ede9e5')+panel(195,137,430,274)+rect(216,159,166,230,PAPER,3)+circle(297,243,52,RED)+poly('241,367 297,273 353,367',INK)+rect(407,164,193,81,SAGE,4)+rect(407,267,81,120,BLUE,4)+rect(509,267,91,120,GOLD,4)+path('M221 185H375M238 172V375',stroke='#a7aaa4',sw=2)+group(rect(0,0,39,245,PAPER,3)+''.join(line(0,y,13,y,INK,2) for y in range(15,235,17)),699,174,1,15)+path('M616 350L665 218L691 228L642 361L611 386Z',RED)+poly('615,355 640,365 611,386',GOLD)+poly('611,374 611,386 621,378',INK)
    return a
def podcast():
    a=stage('studio','#eee9e7')+desk(170,382,560)
    # Headphones, microphone and recorder occupy separate clear silhouettes.
    a+=path('M213 305V247Q213 173 285 173Q357 173 357 247V305',stroke=INK,sw=18)+path('M217 242Q222 187 285 187Q348 187 353 242',stroke=RED,sw=7)
    a+=rect(199,270,36,84,PAPER,14)+rect(335,270,36,84,PAPER,14)+rect(207,280,14,64,RED,6,'none')+rect(349,280,14,64,RED,6,'none')
    a+=mic(474,303,1.15)+panel(578,281,121,94,RED)+rect(592,295,93,38,INK,3)+path('M602 314H614L620 302L629 326L638 306L646 318H675',stroke=PAPER,sw=3)+circle(605,354,7,PAPER)+circle(638,354,7,PAPER)+circle(672,354,7,PAPER)
    a+=path('M217 355V365Q217 374 237 374H393Q415 374 415 363V358',sw=3)+path('M474 373H558Q568 373 568 356V349H578',sw=3)
    return a


def coding():
    a=stage('tech','#e9edf0')+laptop(247,192,1.5)+path('M361 253L327 285L361 316M542 253L576 285L542 316M472 242L435 329',stroke=RED,sw=9)+lines(297,353,185,2,12,'#9da9b3')+plant(739,329,.8)+group(rect(0,0,80,91,PAPER,9)+path('M80 18Q117 10 113 42Q111 62 82 59',sw=5)+line(14,18,65,18,RED,3),126,349,1,-7)
    return a
def robotics():
    a=stage('tech','#e9eeec')+ellipse(455,431,151,22,'#bdc8c2')+rect(337,190,237,193,PAPER,32)+rect(361,217,189,79,INK,18)+circle(406,256,13,RED,'none')+circle(503,256,13,RED,'none')+path('M427 277Q454 293 481 277',stroke=PAPER,sw=3)+rect(393,315,123,42,RED,7)+circle(417,336,7,PAPER)+lines(440,330,55,2,12,PAPER)+line(455,188,455,150,INK,5)+circle(455,138,13,RED)+path('M335 263L281 302L249 277M576 263L629 300L671 255',stroke=INK,sw=17)+circle(239,270,16,PAPER)+circle(679,246,16,PAPER)+rect(363,383,60,38,INK,12)+rect(489,383,60,38,INK,12)
    a+=group(rect(0,0,138,59,PAPER,20)+circle(37,29,13,RED)+line(25,29,49,29,PAPER,3)+line(37,17,37,41,PAPER,3)+circle(108,22,5,INK)+circle(96,38,5,INK),601,362,1,10)
    return a
def apps():
    a=stage('tech','#edf0eb')+laptop(153,237,1.22)+rect(191,273,238,117,SAGE,4)+path('M197 348L251 305L300 336L359 292L417 329',stroke=PAPER,sw=14)+circle(301,335,12,RED)+panel(535,109,172,323,INK)+rect(547,125,148,290,PAPER,21)+rect(581,127,81,12,INK,6)+rect(565,161,112,75,RED,10)+rect(565,251,48,49,SAGE,7)+rect(629,251,48,49,BLUE,7)+lines(566,321,103,5,14)+path('M474 189Q499 175 518 193M489 173Q504 164 520 172',stroke=RED,sw=4)
    return a
def security():
    a=stage('tech','#e9eeee')+panel(176,192,129,224,INK)+panel(606,192,129,224,INK)
    for x in [190,620]:
        for y in [212,268,324,380]:a+=rect(x,y,101,29,PAPER,4)+circle(x+14,y+14,4,RED)+line(x+33,y+14,x+82,y+14,INK,2)
    a+=path('M344 178Q452 199 559 178V294Q558 381 452 432Q346 381 344 294Z',RED)+path('M365 202Q451 218 538 202V293Q531 357 452 404Q373 360 365 293Z',PAPER,sw=2)+rect(405,280,94,77,INK,12)+path('M421 279V255Q453 210 483 255V279',stroke=INK,sw=10)+circle(452,309,7,PAPER)+line(452,314,452,334,PAPER,5)+line(305,301,344,301,RED,4)+line(560,301,605,301,RED,4)
    return a
def community():
    a=stage('city','#f1ece6')+path('M188 407L453 305L730 409L455 481Z',PAPER)+person(291,435,.9,RED,'wave')+person(454,441,1.08,PAPER,'carry','#bd8068')+person(629,431,.87,RED,'wave')+rect(401,256,105,79,RED,6)+path('M422 294L444 315L487 275',stroke=PAPER,sw=7)+plant(151,367,.62)+path('M259 177Q454 79 654 170',stroke=SAGE,sw=5)+poly('643,152 661,173 634,182',SAGE)
    return a

SCENES = [
 ('cleanup','Чистый город','Волонтёрство',cleanup),('recycling','Раздельный сбор','Волонтёрство',recycling),('planting','Озеленение','Волонтёрство',planting),
 ('animals','Помощь животным','Волонтёрство',animals),('food','Сбор вещей и продуктов','Волонтёрство',food),('elders','Забота о старших','Волонтёрство',elders),
 ('volunteers','Команда волонтёров','Волонтёрство',volunteers),('festival','Городской фестиваль','Мероприятия',festival),
 ('concert','Концерт и музыка','Мероприятия',concert),('theatre','Театр и сцена','Мероприятия',theatre),('sport','Командный спорт','Мероприятия',sport),
 ('running','Забеги и движение','Мероприятия',running),('games','Настольные игры','Мероприятия',games),('workshop','Творческая мастерская','Мероприятия',workshop),
 ('reading','Книги и чтение','Мероприятия',reading),('science','Наука и исследования','IT',science),('education','Учёба и наставничество','Мероприятия',education),
 ('history','История и наследие','Мероприятия',history),('tourism','Походы и маршруты','Мероприятия',tourism),('photography','Фотография','Медиа',photo),
 ('video','Видео и кино','Медиа',video),('journalism','Журналистика','Медиа',journalism),('design','Дизайн и визуальная культура','Медиа',design),
 ('podcast','Подкасты и звук','Медиа',podcast),('coding','Программирование','IT',coding),('robotics','Робототехника','IT',robotics),
 ('apps','Сайты и приложения','IT',apps),('security','Цифровая безопасность','IT',security),('community','Городские сообщества','Мероприятия',community),
]

def main():
    OUT.mkdir(parents=True,exist_ok=True)
    catalog=[]
    for slug,label,area,draw in SCENES:
        body=draw()
        svg=f'<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 900 540" width="900" height="540" fill="none" stroke-linecap="round" stroke-linejoin="round"><title>{escape(label)} — Первик</title>{body}</svg>'
        (OUT/f'{slug}.svg').write_text(svg,encoding='utf-8')
        catalog.append({'id':slug,'label':label,'area':area,'src':f'{slug}.svg'})
    (OUT/'manifest.json').write_text(json.dumps(catalog,ensure_ascii=False,indent=2)+'\n',encoding='utf-8')
    cards=''.join(f'<article><a href="{item["id"]}.svg"><img src="{item["id"]}.svg" alt="{escape(item["label"])}" width="900" height="540" loading="lazy"/></a><h2>{escape(item["label"])}</h2><p>{escape(item["area"])}</p></article>' for item in catalog)
    (OUT/'catalog.html').write_text('''<!doctype html><html lang="ru"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>29 обложек инициатив — Первик</title><style>@font-face{font-family:Book;src:url('/fonts/Pervye_Book.woff')}@font-face{font-family:Extended;src:url('/fonts/Pervye_Extended-Bold.woff');font-weight:700}*{box-sizing:border-box}body{margin:0;background:#fafaf8;color:#282c30;font:16px/1.6 Book,sans-serif}main{max-width:1440px;margin:auto;padding:48px 24px}h1{font:700 clamp(24px,4vw,44px)/1.2 Extended,sans-serif;max-width:24ch}header p{max-width:60ch}a{color:#b80024}section{display:grid;grid-template-columns:repeat(auto-fit,minmax(min(100%,340px),1fr));gap:32px 24px;margin-top:40px}article{min-width:0}img{display:block;max-width:100%;height:auto;border-radius:12px}h2{font:700 18px/1.4 Extended,sans-serif;margin:16px 0 4px}article p{margin:0;color:#62656a}</style></head><body><main><header><a href="/">← На сайт</a><h1>29 обложек для городских инициатив</h1><p>Самостоятельные векторные иллюстрации «Первика». Обложку выбирает администратор или куратор; она иллюстрирует идею и не является фотографией мероприятия.</p></header><section>'''+cards+'</section></main></body></html>',encoding='utf-8')
    print(f'Created {len(catalog)} original SVG scenes in {OUT}')

if __name__=='__main__':main()
