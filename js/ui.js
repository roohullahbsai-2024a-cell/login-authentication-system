/* Small UI helpers shared by login + register */
const UI={
  err(fieldId,text){const f=document.getElementById(fieldId);f.classList.add('err');f.querySelector('.msg').textContent=text},
  clear(form){form.querySelectorAll('.field').forEach(f=>{f.classList.remove('err');f.querySelector('.msg').textContent=''});UI.alert('')},
  alert(text,type){const a=document.getElementById('alert');a.textContent=text;a.className='alert'+(text?' show '+(type||'error'):'')},
  togglePw(){const t=document.getElementById('tog'),p=document.getElementById('password');
    t.addEventListener('click',()=>{const s=p.type==='password';p.type=s?'text':'password';t.textContent=s?'HIDE':'SHOW'})}
};
UI.togglePw();
