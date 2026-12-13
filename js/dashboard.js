const s=Auth.requireAuth();
if(s){
  document.getElementById('name').textContent=s.username;
  document.getElementById('d-user').textContent=s.username;
  document.getElementById('d-email').textContent=s.email;
  document.getElementById('d-time').textContent=new Date(s.loginAt).toLocaleTimeString([], {hour:'2-digit',minute:'2-digit'});
  const left=document.getElementById('d-left');
  const tick=()=>{const m=s.expiresAt-Date.now();
    if(m<=0){Auth.logout();location.replace('login.html');return}
    left.textContent='Expires in '+Math.ceil(m/60000)+' min'};
  tick();setInterval(tick,15000);
  document.getElementById('logout').addEventListener('click',()=>{Auth.logout();location.replace('login.html')});
}
