Auth.redirectIfLoggedIn();
const form=document.getElementById('regForm'),btn=document.getElementById('submit'),pwEl=document.getElementById('password');
const rLen=document.getElementById('r-len'),rNum=document.getElementById('r-num');
pwEl.addEventListener('input',()=>{
  rLen.classList.toggle('ok',pwEl.value.length>=8);
  rNum.classList.toggle('ok',/\d/.test(pwEl.value));
});
form.addEventListener('submit',async e=>{
  e.preventDefault();UI.clear(form);
  const u=document.getElementById('username').value.trim(),em=document.getElementById('email').value.trim(),pw=pwEl.value;
  let bad=false;
  if(!u){UI.err('f-user','Username is required.');bad=true}
  else if(u.length<3){UI.err('f-user','Username must be at least 3 characters.');bad=true}
  if(!em){UI.err('f-email','Email is required.');bad=true}
  else if(!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(em)){UI.err('f-email','Enter a valid email address.');bad=true}
  if(!pw){UI.err('f-pw','Password is required.');bad=true}
  else if(pw.length<8){UI.err('f-pw','Password must be at least 8 characters.');bad=true}
  else if(!/\d/.test(pw)){UI.err('f-pw','Password must contain at least 1 number.');bad=true}
  if(bad)return;
  btn.disabled=true;btn.textContent='CREATING...';
  const r=await Auth.register(u,em,pw);
  if(r.ok){UI.alert('Account created. Redirecting to login...','success');setTimeout(()=>location.replace('login.html'),1300)}
  else{UI.alert(r.error,'error');btn.disabled=false;btn.textContent='REGISTER'}
});
