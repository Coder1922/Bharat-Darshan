const KEY=(window.bdUser||'guest')+':';
const D={ // name, * marks closed on Mondays
delhi:['Delhi','Red Fort*','Jama Masjid','Chandni Chowk food walk','India Gate','Qutub Minar','Humayun’s Tomb','Lodhi Garden','Lotus Temple*','Akshardham*','National Museum*','Dilli Haat shopping','Hauz Khas','Gurudwara Bangla Sahib'],
mumbai:['Mumbai','Gateway of India','Elephanta Caves*','CSMT','Marine Drive','Colaba Causeway shopping','CSMVS Museum','Haji Ali Dargah','Siddhivinayak Temple','Juhu Beach','Bandra Fort','Sanjay Gandhi National Park*','Chor Bazaar','Crawford Market'],
bengaluru:['Bengaluru','Vidhana Soudha','Bangalore Palace','Lalbagh','Cubbon Park','Tipu Sultan’s Summer Palace','Bull Temple','ISKCON Temple','Commercial Street shopping','Nandi Hills','Bannerghatta Park','Visvesvaraya Museum','National Gallery of Modern Art*','KR Market'],
gujarat:['Gujarat','Sabarmati Ashram','Ahmedabad old city walk','Adalaj Stepwell','Law Garden shopping','Statue of Unity*','Rani ki Vav','Modhera Sun Temple','Somnath Temple','Dwarkadhish Temple','Gir National Park','Rann of Kutch','Laxmi Vilas Palace','Champaner'],
varanasi:['Varanasi','Sunrise boat ride','Kashi Vishwanath','Dashashwamedh Aarti','Assi Ghat','Manikarnika area (no photos)','Sarnath','Ramnagar Fort','Banaras Hindu University','Bharat Kala Bhavan','Sankat Mochan Temple','Tulsi Manas Temple','Godowlia silk shopping','Old lanes food walk'],
jaipur:['Jaipur','Hawa Mahal','City Palace','Jantar Mantar','Amber Fort','Jaigarh Fort','Nahargarh Fort','Jal Mahal','Albert Hall Museum','Birla Mandir','Galta Ji','Johari Bazaar shopping','Bapu Bazaar','Sanganer block printing']};
const $=id=>document.getElementById(id), SLOT=['09:00','11:30','14:30','17:00','19:30'];
const load=(k,d)=>{try{return JSON.parse(localStorage.getItem(k))||d}catch{return d}}, keep=(k,v)=>{try{localStorage.setItem(k,JSON.stringify(v))}catch{}};
const el=(tag,props={},...kids)=>{const e=Object.assign(document.createElement(tag),props); e.append(...kids); return e;};
const btn=(t,f,c='s')=>el('button',{type:'button',className:c,textContent:t,onclick:f});
const sel=(list,value)=>{const s=el('select'); list.forEach(([v,t])=>s.add(new Option(t,v))); if(value!=null) s.value=value; return s;};
const today=new Date().toLocaleDateString('en-CA');
const dateOf=(start,i)=>{const d=new Date(start+'T12:00'); d.setDate(d.getDate()+i); return d;};
const save=(name,text)=>{const a=el('a',{href:URL.createObjectURL(new Blob([text])),download:name}); a.click();};
document.addEventListener('click',e=>{if(e.target.closest('a[target]')) e.stopPropagation();}); // external links skip the page wipe
let trip=load(KEY+'trip',null);

if($('days')){
  const q=new URLSearchParams(location.search).get('city');
  const city=sel(Object.entries(D).map(([k,v])=>[k,v[0]]),D[q]?q:trip?.city), start=el('input',{type:'date',value:trip?.start||today}),
    n=el('input',{type:'number',min:1,max:60,value:trip?.days.length||5}), pace=sel([[2,'Relaxed'],[3,'Balanced'],[4,'Packed']],3);
  const field=(t,i)=>el('label',{},t,i);
  $('setup').append(field('City',city),field('Start date',start),field('Days',n),field('Pace',pace),btn('Create plan',()=>{
    if(trip&&!confirm('Replace your saved plan?')) return;
    const left=D[city.value].slice(1), count=Math.min(60,Math.max(1,n.value|0));
    trip={city:city.value,start:start.value||today,days:[...Array(count)].map((_,i)=>{
      let names=(i%6===4||!left.length)?[['Free day: rest or explore','Local market shopping','Easy day: cafés and a walk'][i%3]]:left.splice(0,+pace.value);
      return names.map((name,j)=>({name,time:SLOT[j]}));})}; draw(); },'pill glass'));
  start.onchange=()=>{if(trip&&start.value){trip.start=start.value; draw();}};
  const retime=day=>{const t=day.map(s=>s.time).sort(); day.forEach((s,i)=>s.time=t[i]);};
  const move=(from,i,to,at)=>{const [s]=trip.days[from].splice(i,1); trip.days[to].splice(at??trip.days[to].length,0,s); retime(trip.days[to]); draw();};
  const swapDay=(i,j)=>{if(trip.days[j]){[trip.days[i],trip.days[j]]=[trip.days[j],trip.days[i]]; draw();}};
  let drag;
  function draw(){
    if(!trip) return; keep(KEY+'trip',trip);
    const places=D[trip.city].slice(1), used=new Set(trip.days.flat().map(s=>s.name));
    $('sum').textContent=`${trip.days.length} days in ${D[trip.city][0]}. Saved on this device.`;
    $('days').replaceChildren(...trip.days.map((day,d)=>{
      const date=dateOf(trip.start,d), box=el('section',{className:'day glass'});
      box.style.animationDelay=Math.min(d,6)*.08+'s';
      box.append(el('div',{className:'head'},el('h3',{textContent:`Day ${d+1}, ${date.toDateString().slice(0,10)}`}),btn('↑ Day',()=>swapDay(d,d-1)),btn('↓ Day',()=>swapDay(d,d+1)),btn('Delete day',()=>{trip.days.splice(d,1);draw();})));
      day.forEach((s,i)=>{
        const time=el('input',{type:'time',value:s.time,onchange:e=>{s.time=e.target.value;day.sort((a,b)=>a.time.localeCompare(b.time));draw();}}),
          name=el('input',{className:'name',value:s.name.replace('*',''),onchange:e=>{s.name=e.target.value;draw();}}),
          to=sel(trip.days.map((_,k)=>[k,'Day '+(k+1)]),d); to.onchange=()=>move(d,i,+to.value);
        const row=el('div',{className:'stop',draggable:true,ondragstart:e=>{drag=[d,i];e.dataTransfer.setData('text','');},ondrop:e=>{e.preventDefault();e.stopPropagation();if(drag)move(...drag,d,i);drag=null;}},
          time,name,btn('↑',()=>i&&move(d,i,d,i-1)),btn('↓',()=>move(d,i,d,i+1)),to,btn('✕',()=>{day.splice(i,1);draw();}));
        if(s.name.endsWith('*')&&date.getDay()===1) row.append(el('span',{className:'warn',textContent:'Usually closed on Mondays. Move it to another day.'}));
        box.append(row);});
      const add=sel([['','+ Add a place'],...places.filter(p=>!used.has(p)).map(p=>[p,p.replace('*','')]),['Your own activity','Your own activity'],['Free time','Free time']]);
      add.onchange=()=>{day.push({name:add.value,time:SLOT[Math.min(day.length,4)]});draw();};
      box.append(add);
      box.ondragover=e=>{e.preventDefault();box.classList.add('over');}; box.ondragleave=()=>box.classList.remove('over');
      box.ondrop=e=>{e.preventDefault();if(drag)move(...drag,d);drag=null;};
      return box;}));
    $('tools').replaceChildren(btn('+ Add day',()=>{trip.days.push([]);draw();},'pill glass'),btn('Print / PDF',()=>print(),'pill glass'),
      btn('Add to calendar',()=>{const z=x=>x.toLocaleDateString('en-CA').replaceAll('-','');
        save('trip.ics',['BEGIN:VCALENDAR','VERSION:2.0','PRODID:-//BharatDarshan//EN',...trip.days.flatMap((day,d)=>day.flatMap((s,i)=>['BEGIN:VEVENT',`UID:${d}-${i}@bharatdarshan`,'DTSTAMP:'+z(new Date())+'T000000Z',`DTSTART:${z(dateOf(trip.start,d))}T${(s.time||'09:00').replace(':','')}00`,'DURATION:PT2H','SUMMARY:'+s.name.replace('*','').replace(/[\\,;]/g,'\\$&'),'END:VEVENT'])),'END:VCALENDAR'].join('\r\n'));},'pill glass'),
      el('a',{className:'pill glass',href:'journal.html',textContent:'Book this trip'}));
  }
  draw();
}

if($('books')){
  let books=load(KEY+'books',[]);
  const name=D[trip?.city]?.[0]||'India', from=trip?.start||today, end=dateOf(from,trip?.days.length||3).toLocaleDateString('en-CA'), e=encodeURIComponent;
  $('links').append(...[['Flights',`https://www.google.com/travel/flights?q=${e(`flights to ${name} on ${from}`)}`],['Hotels',`https://www.booking.com/searchresults.html?ss=${e(name+', India')}&checkin=${from}&checkout=${end}`],['Trains (IRCTC)','https://www.irctc.co.in/'],['Monument info (ASI)','https://asi.nic.in/']].map(([t,href])=>el('a',{className:'pill glass',textContent:t+' ↗',href,target:'_blank',rel:'noopener'})));
  const total=()=>$('total').textContent=`Total spend noted: ₹${books.reduce((a,b)=>a+(+b.cost||0),0).toLocaleString('en-IN')}`;
  const draw=()=>{keep(KEY+'books',books); total();
    $('books').replaceChildren(...books.map((b,i)=>{
      const input=(k,ph,type='text')=>el('input',{type,placeholder:ph,value:b[k]||'',oninput:ev=>{b[k]=ev.target.value;keep(KEY+'books',books);total();}});
      const kind=sel(['Flight','Train','Hotel','Ticket','Cab'].map(x=>[x,x]),b.kind), st=sel(['To book','Booked','Paid'].map(x=>[x,x]),b.status);
      kind.onchange=()=>{b.kind=kind.value;keep(KEY+'books',books);}; st.onchange=()=>{b.status=st.value;keep(KEY+'books',books);};
      return el('div',{className:'day glass'},el('div',{className:'stop'},kind,input('what','What and where'),input('date','Date','date'),input('ref','Booking number'),input('cost','Cost ₹','number'),st,btn('✕',()=>{books.splice(i,1);draw();})));}));};
  $('tools').append(btn('+ Add booking',()=>{books.push({kind:'Flight',status:'To book',date:from});draw();},'pill glass'));
  draw();
}
