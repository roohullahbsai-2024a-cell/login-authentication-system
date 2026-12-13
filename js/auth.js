/* Shared auth helpers: hashing, user store, session. (Front-end demo only.) */
const Auth=(function(){
  const USERS_KEY='authcore_users', SESSION_KEY='authcore_session', SESSION_MS=30*60*1000;

  /* --- SHA-256: Web Crypto when available, pure-JS fallback otherwise --- */
  function sha256Fallback(str){
    const utf8=unescape(encodeURIComponent(str)),bytes=[];
    for(let i=0;i<utf8.length;i++)bytes.push(utf8.charCodeAt(i));
    const K=[],H=[1779033703,3144134277,1013904242,2773480762,1359893119,2600822924,528734635,1541459225];
    let p=[2,3,5,7,11,13,17,19,23,29,31,37,41,43,47,53,59,61,67,71,73,79,83,89,97,101,103,107,109,113,127,131,137,139,149,151,157,163,167,173,179,181,191,193,197,199,211,223,227,229,233,239,241,251];
    p.forEach(v=>K.push((Math.pow(v,1/3)%1)*4294967296|0));
    const l=bytes.length*8;bytes.push(0x80);
    while(bytes.length%64!==56)bytes.push(0);
    for(let i=7;i>=0;i--)bytes.push(i>3?0:(l>>>(i*8))&255);
    const ror=(x,n)=>(x>>>n)|(x<<(32-n));
    for(let o=0;o<bytes.length;o+=64){
      const w=[];for(let i=0;i<16;i++)w[i]=(bytes[o+i*4]<<24)|(bytes[o+i*4+1]<<16)|(bytes[o+i*4+2]<<8)|bytes[o+i*4+3];
      for(let i=16;i<64;i++){const s0=ror(w[i-15],7)^ror(w[i-15],18)^(w[i-15]>>>3),s1=ror(w[i-2],17)^ror(w[i-2],19)^(w[i-2]>>>10);w[i]=(w[i-16]+s0+w[i-7]+s1)|0}
      let [a,b,c,d,e,f,g,h]=H;
      for(let i=0;i<64;i++){
        const S1=ror(e,6)^ror(e,11)^ror(e,25),ch=(e&f)^(~e&g),t1=(h+S1+ch+K[i]+w[i])|0;
        const S0=ror(a,2)^ror(a,13)^ror(a,22),mj=(a&b)^(a&c)^(b&c),t2=(S0+mj)|0;
        h=g;g=f;f=e;e=(d+t1)|0;d=c;c=b;b=a;a=(t1+t2)|0;
      }
      H[0]=(H[0]+a)|0;H[1]=(H[1]+b)|0;H[2]=(H[2]+c)|0;H[3]=(H[3]+d)|0;H[4]=(H[4]+e)|0;H[5]=(H[5]+f)|0;H[6]=(H[6]+g)|0;H[7]=(H[7]+h)|0;
    }
    return H.map(x=>('00000000'+(x>>>0).toString(16)).slice(-8)).join('');
  }
  async function sha256(str){
    try{
      if(window.crypto&&crypto.subtle){
        const buf=await crypto.subtle.digest('SHA-256',new TextEncoder().encode(str));
        return Array.from(new Uint8Array(buf)).map(b=>b.toString(16).padStart(2,'0')).join('');
      }
    }catch(e){}
    return sha256Fallback(str);
  }
  function randomHex(n){
    const a=new Uint8Array(n);
    (window.crypto&&crypto.getRandomValues)?crypto.getRandomValues(a):a.forEach((_,i)=>a[i]=Math.floor(Math.random()*256));
    return Array.from(a).map(b=>b.toString(16).padStart(2,'0')).join('');
  }
  /* salted hash, re-hashed 1000 times to slow brute force */
  async function hashPassword(pw,salt){
    let h=await sha256(salt+pw);
    for(let i=0;i<1000;i++)h=await sha256(h+salt);
    return h;
  }

  /* --- user store --- */
  function getUsers(){try{return JSON.parse(localStorage.getItem(USERS_KEY))||[]}catch(e){return[]}}
  function saveUsers(u){localStorage.setItem(USERS_KEY,JSON.stringify(u))}
  const norm=s=>String(s).trim().toLowerCase();

  async function register(username,email,password){
    const users=getUsers();
    if(users.some(u=>norm(u.username)===norm(username)||norm(u.email)===norm(email)))
      return{ok:false,error:'An account with this username or email already exists.'};
    const salt=randomHex(16);
    users.push({id:randomHex(8),username:username.trim(),email:norm(email),salt,passwordHash:await hashPassword(password,salt),createdAt:Date.now()});
    saveUsers(users);
    return{ok:true};
  }
  async function login(identifier,password){
    const generic={ok:false,error:'Invalid username/email or password.'};
    const user=getUsers().find(u=>norm(u.username)===norm(identifier)||u.email===norm(identifier));
    if(!user)return generic;
    const h=await hashPassword(password,user.salt);
    if(h!==user.passwordHash)return generic;
    const now=Date.now();
    localStorage.setItem(SESSION_KEY,JSON.stringify({userId:user.id,username:user.username,email:user.email,token:randomHex(16),loginAt:now,expiresAt:now+SESSION_MS}));
    return{ok:true};
  }

  /* --- session --- */
  function getSession(){
    try{
      const s=JSON.parse(localStorage.getItem(SESSION_KEY));
      if(!s||!s.token||Date.now()>s.expiresAt){localStorage.removeItem(SESSION_KEY);return null}
      return s;
    }catch(e){return null}
  }
  function logout(){localStorage.removeItem(SESSION_KEY)}
  function requireAuth(){ if(!getSession()){location.replace('login.html');return null} return getSession(); }
  function redirectIfLoggedIn(){ if(getSession())location.replace('dashboard.html'); }

  return{register,login,getSession,logout,requireAuth,redirectIfLoggedIn,sha256};
})();
