Auth.redirectIfLoggedIn();
const form=document.getElementById('loginForm'),btn=document.getElementById('submit');
form.addEventListener('submit',async e=>{
  e.preventDefault();UI.clear(form);
  const id=document.getElementById('identifier').value.trim(),pw=document.getElementById('password').value;
  let bad=false;
  if(!id){UI.err('f-id','Username or email is required.');bad=true}
  if(!pw){UI.err('f-pw','Password is required.');bad=true}
  if(bad)return;
  btn.disabled=true;btn.textContent='CHECKING...';
  const r=await Auth.login(id,pw);
  if(r.ok){location.replace('dashboard.html')}
  else{UI.alert(r.error,'error');btn.disabled=false;btn.textContent='LOGIN'}
});
