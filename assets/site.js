const IMG=window.TOUR_IMAGES, calm=matchMedia('(prefers-reduced-motion:reduce)').matches;
document.querySelectorAll('[data-img]').forEach(e=>e.src=IMG[e.dataset.img]);
document.querySelectorAll('.roll').forEach(h=>{const t=h.textContent;h.setAttribute('aria-label',t);h.innerHTML=[...t].map((c,i)=>`<span aria-hidden="true" style="--i:${i}">${c}</span>`).join('')});
const $$=q=>[...document.querySelectorAll(q)], clamp=v=>Math.min(Math.max(v,0),1);
// titles stay on one line: shrink to fit
const fit=()=>$$('h1').forEach(h=>{h.style.fontSize='';const w=[...h.children].reduce((a,c)=>a+c.offsetWidth,0), room=h.clientWidth*.96; if(w>room) h.style.fontSize=parseFloat(getComputedStyle(h).fontSize)*room/w+'px';});
document.fonts.ready.then(fit); addEventListener('resize',fit);
// reveal on every scroll, in both directions
const io=new IntersectionObserver(es=>es.forEach(e=>e.target.classList.toggle('in',e.isIntersecting)),{threshold:.12});
function reveal(el,i=0,from,r){ el.classList.add('rv'); el.style.setProperty('--d',(i%4)*.1+'s'); if(from) el.style.setProperty('--from',from); if(r) el.style.setProperty('--r',r); io.observe(el); }
$$('h2,main>p,form,.next,.line li').forEach(e=>reveal(e));
$$('.grid>*').forEach((e,i)=>reveal(e,i,'0 90px',(i%2?5:-5)+'deg'));
$$('.row').forEach((row,i)=>[...row.children].forEach((e,j)=>{const left=(i+j)%2===0; reveal(e,j,(left?-120:120)+'px 0',(left?-7:7)+'deg');}));
// 3D tilt under the pointer
if(!calm) $$('.tilt,a.card').forEach(e=>{e.onpointermove=ev=>{const b=e.getBoundingClientRect(); e.style.setProperty('--ry',((ev.clientX-b.left)/b.width-.5)*16+'deg'); e.style.setProperty('--rx',(.5-(ev.clientY-b.top)/b.height)*16+'deg');}; e.onpointerleave=()=>{e.style.setProperty('--rx','0deg'); e.style.setProperty('--ry','0deg');};});
// scroll bar, parallax, marquee
document.body.insertAdjacentHTML('beforeend','<div id="bar"></div><div id="veil" aria-hidden="true">'+[...Array(8)].map((_,i)=>`<i style="--i:${i}"></i>`).join('')+'</div>');
const onScroll=()=>{ document.getElementById('bar').style.scale=`${scrollY/Math.max(1,document.body.scrollHeight-innerHeight)} 1`; if(calm) return; $$('.hero').forEach(e=>e.style.setProperty('--y',scrollY)); $$('.marquee').forEach(e=>e.style.setProperty('--s',scrollY)); };
addEventListener('scroll',onScroll,{passive:true}); onScroll();
// page change wipe
addEventListener('click',e=>{const a=e.target.closest('a[href]'); if(!a||calm||e.ctrlKey||e.metaKey||e.shiftKey) return; e.preventDefault(); document.body.classList.add('leaving'); setTimeout(()=>location.href=a.href,650);});
addEventListener('pageshow',()=>document.body.classList.remove('leaving'));
// the city builds from tiles, then breaks apart as you scroll
$$('[data-build]').forEach(cv=>{
  const x=cv.getContext('2d'), im=new Image(), N=48, M=30;
  im.onload=()=>{
    const s=Math.min(cv.width/im.width,cv.height/im.height), ox=(cv.width-im.width*s)/2, oy=(cv.height-im.height*s)/2, tw=im.width/N, th=im.height/M;
    const tiles=[...Array(N*M)].map((_,i)=>({c:i%N,r:i/N|0,d:(i%N)/N*.6+Math.random()*.4,a:Math.random()*6}));
    let t0, last='';
    const draw=now=>{ requestAnimationFrame(draw); t0??=now; const T=calm?1:clamp((now-t0-300)/2100), out=calm?0:clamp((scrollY-60)/(innerHeight*.7)), key=T+'|'+out; if(key===last) return; last=key;
      x.clearRect(0,0,cv.width,cv.height); x.globalAlpha=1;
      if(T===1&&!out) return x.drawImage(im,ox,oy,im.width*s,im.height*s);
      for(const p of tiles){ const k=clamp((T-p.d*.55)/.45), o=clamp(out*1.6-p.d*.6), w=Math.max((1-k)**3,o*o), alpha=k*(1-o*.9); if(!alpha) continue;
        x.globalAlpha=alpha; x.drawImage(im,p.c*tw,p.r*th,tw,th, ox+p.c*tw*s+w*700+Math.cos(p.a)*w*160, oy+p.r*th*s+Math.sin(p.a+w*5)*w*260, tw*s+1,th*s+1); } };
    requestAnimationFrame(draw);
  };
  im.src=IMG[cv.dataset.build];
});
// trip planner: any length from 1 to 60 days
const EXTRA={
delhi:['Akshardham Temple','Shopping at Dilli Haat and Sarojini Nagar','Lotus Temple and a local food walk','National Museum and Connaught Place'],
mumbai:['Sanjay Gandhi National Park and Kanheri Caves','Shopping on Colaba Causeway and Chor Bazaar','Siddhivinayak Temple and Dadar flower market','Juhu Beach evening'],
bengaluru:['Nandi Hills day trip','Shopping on Commercial Street','Bannerghatta Biological Park','ISKCON Temple and Malleshwaram market'],
gujarat:['Ahmedabad old city and Sabarmati Ashram','Law Garden market shopping','Rani ki Vav and Modhera Sun Temple','Gir National Park (check the safari season)','Dwarka temple visit'],
varanasi:['Silk shopping around Godowlia','Banaras Hindu University and Bharat Kala Bhavan','Chunar Fort day trip','Food walk through the old lanes'],
jaipur:['Shopping at Johari and Bapu Bazaar','Albert Hall Museum','Block printing visit in Sanganer','Galta Ji temple walk']};
function makePlan(city,days){
  const base=PLANS[city], list=[...base,...EXTRA[city]].map(t=>[t,/shopping/i.test(t)?'Market day':'Sightseeing']);
  const filler=i=>[['Free day: rest or explore as you like','Free day'],['Local market shopping and street food','Market day'],['Return to a favourite: '+base[i%base.length],'Repeat visit'],['Slow morning, cafés and an evening walk','Easy day']][i%4];
  for(let i=0;list.length<days;i++) list.push(filler(i));
  // long trips get a breather after every few days
  if(days>5) for(let i=4;i<days;i+=6) list.splice(i,0,['Free day: rest, laundry or anything you missed','Free day']);
  return list.slice(0,days);
}
const form=document.getElementById('plan');
if(form){ const q=new URLSearchParams(location.search).get('city'); if(PLANS[q]) form.city.value=q;
  form.onsubmit=e=>{e.preventDefault(); const days=Math.min(60,Math.max(1,Math.round(+form.days.value)||1)), plan=makePlan(form.city.value,days);
    document.getElementById('sum').textContent=`Your ${days} day plan for ${form.city.selectedOptions[0].text}`;
    document.getElementById('out').replaceChildren(...plan.map(([t,tag],i)=>{const li=document.createElement('li'); li.className='glass'; li.innerHTML=`<b>Day ${i+1}</b> <small>${tag}</small><br>`; li.append(t); reveal(li,i,'80px 0'); return li;})); };
}
