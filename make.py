import re,json,urllib.parse as U,pathlib as P
# slug,name,region,sky,tone,text,accent,line,best,food,getting,places[(key,name,note,about,shape)],3-day plan
C=[
('delhi','Delhi','National capital',['#fbd9d0','#fffaf8','#ffe3c2'],'#d4603f','#9c432c','#a32d12','Mughal forts, wide avenues and the best street food in Old Delhi.','October to March','Chole bhature, parathas, kebabs','Indira Gandhi International Airport and an extensive metro',
 [('redfort','Red Fort','Completed 1648','The red sandstone palace fort of Shah Jahan, facing Chandni Chowk.','fort'),('indiagate','India Gate','Unveiled 1931','A war memorial arch on the Kartavya Path lawns, lovely in the evening.','arch'),('qutub','Qutub Minar','Begun about 1199','A 73 metre minaret among the ruins of Delhi’s early sultanate.','tower')],
 ['Red Fort, Jama Masjid and Chandni Chowk','Humayun’s Tomb, Lodhi Garden and India Gate','Qutub Minar and Hauz Khas']),
('mumbai','Mumbai','Maharashtra',['#cfe2fd','#f9fcff','#d5eff2'],'#2f7fd6','#2b5f99','#0b468f','Sea wind, old stations and a city that stays up late.','November to February','Vada pav, pav bhaji, seafood','Chhatrapati Shivaji Maharaj Airport and local trains',
 [('gateway','Gateway of India','Completed 1924','The harbour arch where boats leave for Elephanta Caves.','arch'),('csmt','CSMT','Opened 1888','A Victorian Gothic railway terminus and UNESCO site.','dome'),('marine','Marine Drive','The Queen’s Necklace','A long curved promenade, best at sunset.','sea')],
 ['Gateway of India, Colaba and the museum','Ferry to Elephanta, then Marine Drive','CSMT, Crawford Market and Bandra']),
('bengaluru','Bengaluru','Karnataka',['#d4efd6','#fafff9','#e8f3c9'],'#3d9a52','#2f6e3d','#14602a','Garden city mornings, grand buildings and filter coffee.','October to February','Masala dosa, idli, filter coffee','Kempegowda International Airport and the Namma Metro',
 [('vidhana','Vidhana Soudha','Completed 1956','The vast granite home of the Karnataka legislature.','dome'),('bpalace','Bangalore Palace','Begun 1878','A Tudor style royal palace with wooden interiors.','fort'),('lalbagh','Lalbagh','Glass House, 1889','A botanical garden known for its flower shows.','palace')],
 ['Lalbagh and Basavanagudi','Vidhana Soudha, Cubbon Park and MG Road','Bangalore Palace and Indiranagar']),
('gujarat','Gujarat','Western India',['#ffe4c4','#fffbf5','#d6eef0'],'#d9781f','#8a5218','#9a4200','White desert, sea side temples and the tallest statue on earth.','November to February','Dhokla, thepla, Gujarati thali','Ahmedabad International Airport, then train or road',
 [('unity','Statue of Unity','Unveiled 2018','A 182 metre statue of Sardar Patel at Ekta Nagar.','tower'),('somnath','Somnath Temple','Rebuilt 1951','A revered Shiva temple on the Arabian Sea coast.','temple'),('kutch','Rann of Kutch','Winter festival','A huge salt desert, magical under a full moon.','sea')],
 ['Statue of Unity from Ahmedabad or Vadodara','Somnath, a long journey west','Travel to Bhuj and the Rann (allow an extra day)']),
('jaipur','Jaipur','Rajasthan',['#fbd5e4','#fff9fa','#ffdccf'],'#d9577f','#a03a5c','#a51d4c','Pink streets, hill forts and bazaars full of block prints.','October to March','Dal baati churma, ghevar, kachori','Jaipur International Airport, or train and road from Delhi',
 [('hawa','Hawa Mahal','Built 1799','A five storey screen of small windows above the old bazaar.','palace'),('amber','Amber Fort','Begun 1592','A hilltop fort of courtyards and mirror work.','fort'),('jantar','Jantar Mantar','Built 1700s','Giant stone instruments for reading the sky.','sundial')],
 ['Hawa Mahal, City Palace and Jantar Mantar','Amber Fort, Jaigarh and Jal Mahal','Nahargarh sunset and bazaar shopping']),
('varanasi','Varanasi','Uttar Pradesh',['#ffe6ae','#fffcf2','#ffd5b0'],'#e08a14','#8f5710','#a84400','Dawn boats, temple bells and lamps on the Ganga.','October to March','Kachori sabzi, lassi, banarasi paan','Lal Bahadur Shastri Airport and Varanasi Junction',
 [('ghats','Dashashwamedh Ghat','Evening aarti','The best known riverfront steps, with a nightly lamp ceremony.','ghat'),('kashi','Kashi Vishwanath','Rebuilt 1780','One of the most revered temples of Shiva.','temple'),('sarnath','Sarnath','Dhamek Stupa','Where the Buddha gave his first sermon.','stupa')],
 ['Sunrise boat ride and old lanes','Kashi Vishwanath and evening aarti','Sarnath and Ramnagar Fort'])]
C.sort(key=lambda c:['delhi','mumbai','bengaluru','gujarat','varanasi','jaipur'].index(c[0]))
def dome(x,y,r,f): return f'<path d="M{x-r} {y}C{x-r*1.3} {y-r} {x-r*.3} {y-r} {x} {y-r*1.7}C{x+r*.3} {y-r} {x+r*1.3} {y-r} {x+r} {y}Z" fill="{f}"/>'
def box(x,y,w,h,f,r=3): return f'<rect x="{x}" y="{y}" width="{w}" height="{h}" rx="{r}" fill="{f}"/>'
def door(x,y,w,h): return f'<path d="M{x} {y}v{-h+w/2}a{w/2} {w/2} 0 0 1 {w} 0v{h-w/2}z" fill="#4a2c33"/>'
def art(s):
    red,sand,white,dk='#b9503c','#e3b27e','#f7f1ea','#8d3b30'
    b=box(20,330,360,30,'#d9c3a5',14)
    if s=='fort': b+=box(50,210,300,120,red)+''.join(box(x,190,18,22,dk) for x in range(52,340,32))+''.join(box(x,160,50,170,dk)+dome(x+25,162,28,white) for x in (40,310))+door(165,330,70,90)
    if s=='arch': b+=box(90,110,220,220,sand)+box(75,85,250,30,'#c9905c')+box(130,55,140,32,sand)+door(150,330,100,170)
    if s=='tower': b+=''.join(box(200-w/2,y,w,58,red)+box(195-w/2,y,w+10,9,sand) for y,w in ((272,100),(214,84),(156,68),(98,52),(40,36)))+dome(200,42,16,white)
    if s=='dome': b+=box(60,200,280,130,sand)+box(150,130,100,200,'#c9905c')+dome(200,132,50,'#8c7a6b')+''.join(dome(x,202,24,dk) for x in (80,320))+''.join(door(x,330,24,60) for x in range(72,320,42))
    if s=='palace': b+=''.join(box(60+i*30,130+i*45 if False else 130+abs(i)*0,0,0,red) for i in range(1))+''.join(box(x,y,48,330-y,'#d97a72')+dome(x+24,y+2,22,'#c75c5c')+''.join(door(x+14,v,18,28) for v in range(y+45,320,42)) for x,y in ((56,200),(104,150),(152,100),(200,100),(248,150),(296,200)))
    if s=='sundial': b+=f'<path d="M70 330L300 80v250z" fill="{sand}"/><path d="M40 330q160 -150 320 0" fill="none" stroke="{dk}" stroke-width="22"/>'+dome(300,82,22,red)
    if s=='taj': b+=box(80,300,240,32,'#e4dbd2')+box(115,185,170,118,white)+dome(200,188,60,white)+''.join(dome(x,188,24,white) for x in (140,260))+''.join(box(x,110,18,220,white)+dome(x+9,112,13,white) for x in (50,332))+door(170,303,60,90)
    if s=='sea': b+='<ellipse cx="200" cy="290" rx="180" ry="55" fill="#5da9d6"/><path d="M35 290q165 -120 330 0" fill="none" stroke="#cdbba4" stroke-width="20"/>'+''.join(box(x,y,34,260-y,c) for x,y,c in ((90,150,sand),(130,100,white),(175,160,'#d9827a'),(220,80,'#9bb8cf'),(265,140,sand)))
    if s=='ghat': b+='<path d="M20 345h360v12H20z" fill="#5da9d6"/>'+''.join(box(30+i*14,315-i*18,340-i*28,20,sand if i%2 else '#cf9660') for i in range(5))+''.join(box(x,150,56,95,c)+dome(x+28,152,30,red) for x,c in ((80,white),(170,'#e8c27a'),(260,white)))
    if s=='temple': b+=box(90,250,220,80,sand)+''.join(f'<path d="M{x-w} 255Q{x-w} {t+40} {x} {t}Q{x+w} {t+40} {x+w} 255Z" fill="#e0a526"/>' for x,w,t in ((125,35,140),(275,35,140),(200,55,55)))+box(197,30,6,35,dk)+door(175,330,50,65)
    if s=='stupa': b+=box(110,220,180,110,'#b9754f')+f'<path d="M125 222v-50q75 -110 150 0v50z" fill="#c98a5f"/>'+box(105,245,190,14,sand)+box(195,70,10,50,dk)
    return b
def uri(body,w=400,h=380): return 'data:image/svg+xml,'+U.quote(f'<svg xmlns="http://www.w3.org/2000/svg" width="{w*3}" height="{h*3}" viewBox="0 0 {w} {h}">{body}</svg>')
img={}
for c in C:
    for p in c[11]: img[p[0]]=uri(art(p[4]))
    a,m,z=[art(p[4]) for p in c[11]]
    img[c[0]]=uri('<ellipse cx="380" cy="380" rx="370" ry="80" fill="#c9ab8b"/><ellipse cx="380" cy="360" rx="370" ry="80" fill="#ead9bd"/>'
      f'<g transform="translate(20 130) scale(.7)">{m}</g><g transform="translate(470 130) scale(.7)">{z}</g><g transform="translate(180 30)">{a}</g>'
      f'<text x="380" y="420" text-anchor="middle" font-family="Georgia" font-size="46" fill="{c[6]}">{c[1].upper()}</text>',760,450)
# your own PNG/WebP files in photos/<key>.png replace the drawings
import base64
for f in P.Path('photos').glob('*.*'):
    if f.stem in img and f.suffix in('.png','.webp'): img[f.stem]=f'data:image/{f.suffix[1:]};base64,'+base64.b64encode(f.read_bytes()).decode()
P.Path('assets/images.js').write_text('window.TOUR_IMAGES='+json.dumps(img)+';')

tour='const TOUR = '+json.dumps([dict(name=c[1],country=c[2],img=c[0],sky=c[3],tone=c[4],text=c[5],accent=c[6],line=c[7],places=[p[:3] for p in c[11]]) for c in C],ensure_ascii=False)+';\n'
m=P.Path('src/main.js'); m.write_text(re.sub(r'const TOUR = \[.*?\];\n',lambda _:tour,m.read_text(),flags=re.S))

nav='<ul class="links"><li><a href="destinations.html">Destinations</a></li><li><a href="journeys.html">Journeys</a></li><li><a href="journal.html">Journal</a></li></ul>'
g=P.Path('src/page.html'); s=g.read_text()
if 'destinations.html' not in s:
    s=s.replace('World Tour','Bharat Darshan').replace('<ul class="links"><li>Destinations</li><li>Journeys</li><li>Journal</li></ul>',nav).replace('<span class="pill glass">Plan a trip</span>','<a class="pill glass" href="plan.html">Plan a trip</a>')
    s=s.replace('</style>','  a{color:inherit;text-decoration:none} header a{pointer-events:auto} #explore{position:fixed;right:var(--pad);bottom:110px;padding:13px 22px;border-radius:99px;font-weight:500}\n  @media(max-width:820px){#explore{bottom:auto;top:76px}}\n</style>')
    s=s.replace('</body>','<a id="explore" class="glass" href="delhi.html">Explore this city</a>\n<script>explore.onclick=e=>{e.preventDefault();location.href='+json.dumps([c[0] for c in C])+'[(parseInt(document.getElementById("count").textContent)||1)-1]+".html"}</script>\n</body>')
    g.write_text(s)

def page(file,title,body,c=C[0]):
    P.Path(file).write_text(f'''<!DOCTYPE html><html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>{title} | Bharat Darshan</title><link rel="stylesheet" href="assets/fonts.css"><link rel="stylesheet" href="assets/site.css"></head>
<body style="--ink:{c[5]};--a:{c[3][0]};--b:{c[3][2]}"><header><a class="mark" href="index.html">Bharat Darshan</a>{nav}<a class="pill glass" href="plan.html">Plan a trip</a></header><main>{body}</main><footer>Check opening days and tickets on official sites before you go.</footer><script src="assets/images.js"></script><script src="assets/site.js"></script></body></html>''')
def card(k,t,n,d,href=None):
    tag,h=('a',f' href="{href}"') if href else ('div','')
    return f'<{tag} class="card glass"{h}><img data-img="{k}" alt="{t}"><h3>{t}</h3><small>{n}</small><p>{d}</p></{tag}>'
for i,c in enumerate(C):
    n=C[(i+1)%len(C)]; names=' ✦ '.join(p[1] for p in c[11])+' ✦ '
    rows=''.join(f'<article class="row"><figure class="tilt"><img data-img="{p[0]}" alt="{p[1]}"></figure><div class="txt glass"><h3>{p[1]}</h3><small>{p[2]}</small><p>{p[3]}</p></div></article>' for p in c[11])
    page(c[0]+'.html',c[1],f'<section class="hero"><h1 class="roll">{c[1]}</h1><canvas data-build="{c[0]}" width="1140" height="675" role="img" aria-label="{c[1]}"></canvas><p class="lead">{c[7]}</p><span class="cue" aria-hidden="true"></span></section><div class="marquee" aria-hidden="true"><div>{names*4}</div></div><h2>Places to see</h2>{rows}<h2>Good to know</h2><div class="grid">'+''.join(f'<div class="card glass"><h3>{t}</h3><p>{v}</p></div>' for t,v in (('Best time',c[8]),('Eat',c[9]),('Getting there',c[10])))+f'</div><h2>Three days in {c[1]}</h2><ol class="line">'+''.join(f'<li class="glass">{d}</li>' for d in c[12])+f'</ol><p class="center"><a class="pill glass" href="plan.html?city={c[0]}">Plan a longer trip</a></p><a class="next" href="{n[0]}.html"><img data-img="{n[0]}" alt=""><span>Next city: {n[1]}</span></a>',c)
page('destinations.html','Destinations','<h1 class="roll">Explore</h1><div class="grid">'+''.join(card(c[0],c[1],c[2],c[7],c[0]+'.html') for c in C)+'</div>')
page('journeys.html','Journeys','<h1 class="roll">Journeys</h1><h2>Capital and pink city, 5 days</h2><p><a href="delhi.html">Delhi</a> (3 days), then <a href="jaipur.html">Jaipur</a> (2 days).</p><h2>West coast, 6 days</h2><p><a href="mumbai.html">Mumbai</a> (3 days), then <a href="gujarat.html">Gujarat</a> (3 days).</p><h2>Ghats and gardens, 6 days</h2><p><a href="varanasi.html">Varanasi</a> (3 days), then fly to <a href="bengaluru.html">Bengaluru</a> (3 days).</p>')
page('journal.html','Journal','<h1 class="roll">Journal</h1><h2>Start early</h2><p>Monuments are cooler and quieter soon after opening. This matters most at Amber Fort and the Red Fort.</p><h2>Dress for temples and mosques</h2><p>Cover shoulders and knees, and expect to remove your shoes. Some sites do not allow phones or bags.</p><h2>Plan around the weather</h2><p>Winter is the comfortable season in the north, though fog can delay trains. Summer is very hot.</p>',C[4])
page('plan.html','Plan a trip','<h1 class="roll">Plan</h1><form id="plan"><label>City<select name="city">'+''.join(f'<option value="{c[0]}">{c[1]}</option>' for c in C)+'</select></label><label>Days<input name="days" type="number" min="1" max="60" value="7" required></label><button class="pill glass">Make my plan</button></form><p id="sum" class="center" aria-live="polite"></p><ol id="out" class="line"></ol>'+f'<script>window.PLANS={json.dumps({c[0]:c[12] for c in C},ensure_ascii=False)}</script>',C[4])
