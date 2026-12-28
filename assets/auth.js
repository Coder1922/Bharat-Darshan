(()=>{ // local accounts: kept in this browser only
  const get=k=>{try{return localStorage.getItem(k)}catch{return null}};
  const user=get('bd_user'); window.bdUser=user;
  const page=location.pathname.split('/').pop();
  if(!user && /^(journeys|journal)(\.html)?$/.test(page)) location.replace('login.html?next='+page.replace('.html',''));
  document.addEventListener('DOMContentLoaded',()=>{
    const acc=document.getElementById('account'), head=document.querySelector('header'); if(!acc) return;
    document.querySelectorAll('.links a').forEach(a=>{const h=a.getAttribute('href'); if(h===(page||'index.html')||h.replace('.html','')===(page||'index')) a.classList.add('here');});
    if(user){ acc.textContent='Log out'; acc.title=user; acc.href='#';
      acc.addEventListener('click',e=>{e.preventDefault(); e.stopPropagation(); try{localStorage.removeItem('bd_user')}catch{} location.href='index.html';}); }
    const m=Object.assign(document.createElement('button'),{type:'button',className:'menu glass',textContent:'☰'});
    m.setAttribute('aria-label','Menu'); m.onclick=()=>head.classList.toggle('open'); head.append(m);
  });
})();
