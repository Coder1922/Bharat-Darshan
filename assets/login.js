(()=>{
const box=document.getElementById('auth');
const users=()=>{try{return JSON.parse(localStorage.getItem('bd_users'))||[]}catch{return []}};
async function hash(text){
  if(window.crypto?.subtle){const b=await crypto.subtle.digest('SHA-256',new TextEncoder().encode(text)); return [...new Uint8Array(b)].map(x=>x.toString(16).padStart(2,'0')).join('');}
  let h=5381; for(let r=0;r<500;r++) for(const c of text) h=(h*33^c.charCodeAt(0))>>>0; return 'x'+h; // plain http fallback
}
const clean=v=>v.trim().toLowerCase(), phone=v=>v.replace(/\D/g,'').slice(-10);
const F={email:['Email','email','email'],id:['Email or mobile number','text','username'],mobile:['Mobile number (10 digits)','tel','tel'],pass:['Password (6+ characters)','password','current-password'],again:['Repeat password','password','new-password']};
const MODES={in:['Sign in',['id','pass']],up:['Sign up',['email','mobile','pass','again']],reset:['Reset password',['email','mobile','pass','again']]};
function show(mode){
  box.innerHTML='<div class="tabs"></div><form class="auth"></form><p class="say" aria-live="polite"></p>';
  const [tabs,form,msg]=box.children;
  for(const k in MODES){const b=Object.assign(document.createElement('button'),{type:'button',className:'pill glass'+(k===mode?' active':''),textContent:k==='reset'?'Forgot password':MODES[k][0],onclick:()=>show(k)}); tabs.append(b);}
  form.innerHTML=MODES[mode][1].map(k=>`<label>${F[k][0]}<input name="${k}" type="${F[k][1]}" autocomplete="${F[k][2]}" required></label>`).join('')+`<button class="pill glass active">${MODES[mode][0]}</button>`;
  form.onsubmit=async e=>{ e.preventDefault(); const v=Object.fromEntries(new FormData(form)), list=users(), fail=t=>msg.textContent=t;
    let u;
    if(mode==='in'){ const id=clean(v.id); u=list.find(x=>x.email===id||x.mobile===phone(id));
      if(!u||u.hash!==await hash(u.email+v.pass)) return fail('Wrong details. Check them or sign up first.'); }
    else{ const email=clean(v.email), mobile=phone(v.mobile);
      if(mobile.length!==10) return fail('Enter a 10 digit mobile number.');
      if(v.pass.length<6) return fail('Password needs at least 6 characters.');
      if(v.pass!==v.again) return fail('The passwords do not match.');
      u=list.find(x=>x.email===email&&x.mobile===mobile);
      if(mode==='up'){ if(list.some(x=>x.email===email||x.mobile===mobile)) return fail('That email or mobile already has an account.'); u={email,mobile}; list.push(u); }
      else if(!u) return fail('No account matches that email and mobile.');
      u.hash=await hash(email+v.pass); }
    try{ localStorage.setItem('bd_users',JSON.stringify(list)); localStorage.setItem('bd_user',u.email);
      // keep a plan made before accounts existed
      for(const k of ['trip','books']){const old=localStorage.getItem(k); if(old){localStorage.setItem(u.email+':'+k,old); localStorage.removeItem(k);}} }
    catch{ return fail('This browser is blocking storage, so the account cannot be saved.'); }
    const next=new URLSearchParams(location.search).get('next'); location.href=['journeys','journal'].includes(next)?next+'.html':'journeys.html';
  };
}
show('in');
})();
