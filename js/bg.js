/* Cracked-glass shards + drifting red dust (canvas background) */
(function(){
  const c=document.getElementById('bg'); if(!c) return;
  const ctx=c.getContext('2d'); let W,H,tris=[],dust=[];
  const reduce=matchMedia('(prefers-reduced-motion: reduce)').matches;
  function rnd(a,b){return a+Math.random()*(b-a)}
  function build(){
    W=c.width=innerWidth; H=c.height=innerHeight; tris=[];
    const cols=Math.ceil(W/140)+1, rows=Math.ceil(H/140)+1, pts=[];
    for(let y=0;y<=rows;y++){pts[y]=[];for(let x=0;x<=cols;x++){
      const j=(y%2?70:0);
      pts[y][x]=[x*140-j+rnd(-38,38),y*140+rnd(-38,38)];}}
    for(let y=0;y<rows;y++)for(let x=0;x<cols;x++){
      const a=pts[y][x],b=pts[y][x+1],d=pts[y+1][x],e=pts[y+1][x+1];
      [[a,b,d],[b,e,d]].forEach(t=>{const g=rnd(10,38);tris.push({t,g,hi:rnd(g+6,g+30)});});
    }
    dust=Array.from({length:110},()=>({x:rnd(0,W),y:rnd(0,H),r:rnd(.4,1.8),vx:rnd(-.08,.08),vy:rnd(-.25,-.03),a:rnd(.2,.9)}));
  }
  function draw(){
    ctx.clearRect(0,0,W,H);
    tris.forEach(o=>{
      const [p,q,r]=o.t;
      const gr=ctx.createLinearGradient(p[0],p[1],r[0],r[1]);
      gr.addColorStop(0,`rgb(${o.g},${o.g},${o.g+2})`);
      gr.addColorStop(1,`rgb(${o.hi},${o.hi},${o.hi+3})`);
      ctx.beginPath();ctx.moveTo(p[0],p[1]);ctx.lineTo(q[0],q[1]);ctx.lineTo(r[0],r[1]);ctx.closePath();
      ctx.fillStyle=gr;ctx.fill();
      ctx.strokeStyle='rgba(255,255,255,.05)';ctx.lineWidth=1;ctx.stroke();
    });
    dust.forEach(d=>{
      if(!reduce){d.x+=d.vx;d.y+=d.vy;if(d.y<-4){d.y=H+4;d.x=rnd(0,W)}}
      ctx.beginPath();ctx.arc(d.x,d.y,d.r,0,6.283);
      ctx.fillStyle=`rgba(255,${Math.floor(rnd(60,140))},60,${d.a})`;ctx.fill();
    });
    if(!reduce) requestAnimationFrame(draw);
  }
  addEventListener('resize',()=>{build();if(reduce)draw()});
  build();draw();
})();
