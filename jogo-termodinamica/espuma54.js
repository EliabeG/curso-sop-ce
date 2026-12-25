'use strict';
// Pintura dinâmica sobre a superfície 3D. As marcas do guia não fazem parte da arte guardada.
function espuma54(){
 const base=texture(768,768,(c,w,h)=>{
  const g=c.createRadialGradient(330,270,25,384,384,384);
  for(const [p,v] of [[0,'#914622'],[.24,'#aa582c'],[.68,'#c87a39'],[.86,'#c47934'],[.955,'#e6a659'],[.984,'#ffcc7f'],[1,'#733317']])g.addColorStop(p,v);
  c.fillStyle=g;c.fillRect(0,0,w,h);
  c.translate(384,384);
  for(let i=0;i<405;i++){
   const r=45+rand()*339,a=rand()*TAU;
   c.strokeStyle=i%3?'#fff2bb12':'#762e1314';c.lineWidth=rand()*6;
   c.beginPath();c.ellipse(6,-8,r,r*.978,.37,a,a+rand()*1.88);c.stroke()
  }
  for(let i=0;i<3900;i++){
   const a=TAU*rand(),r=384*(1-rand()**4),x=r*Math.cos(a),y=r*Math.sin(a),d=.4+rand()**4*3.8;
   c.beginPath();c.arc(x,y,d,0,TAU);c.fillStyle='#52231286';c.fill();
   c.beginPath();c.arc(x-d*.2,y+d*.3,d*.56,0,TAU);c.fillStyle='#ffd79374';c.fill()
  }
  noise(c,w,h,16)
 });
 const superficie=texture(768,768,()=>{}),c=superficie.image.getContext('2d');
 function desenhoCafe(d,guia=false,teclado=false){
  c.save();c.drawImage(base.image,0,0);c.translate(384,384);c.scale(.384,.384);
  c.lineJoin=c.lineCap='round';
  const ps=d.nos,n=d.passo;
  function desenho(lim,largura,cor){
   c.strokeStyle=cor;c.fillStyle=cor;c.lineWidth=largura;
   if(lim===1){c.beginPath();c.arc(...ps[0],largura*.5,0,TAU);c.fill();return}
   c.beginPath();c.moveTo(...ps[0]);
   for(let j=1;j<lim;j++){
    const a=ps[j-1],b=ps[j],p=ps[j-2]||a,q=j+1<lim?ps[j+1]:b;
    c.bezierCurveTo(a[0]+(b[0]-p[0])/6,a[1]+(b[1]-p[1])/6,b[0]-(q[0]-a[0])/6,b[1]-(q[1]-a[1])/6,...b)
   }
   c.stroke()
  }
  const fille=(x,y,r,k)=>{c.fillStyle=k;c.beginPath();c.arc(x,y,r,0,TAU);c.fill()};
  if(n){
   const l=[182,134,142,76][d.i];
   for(const [w,col] of [[l+61,'#74391748'],[l+40,'#ffcf8f99'],[l+19,'#f7dcad'],[l,'#fff3d9'],[l*.75,'#fffbea']])desenho(n,w,col);
   desenho(n,19,'#ecc0908f');desenho(n,9,'#fffbed');
   if(n===ps.length&&d.i===2){fille(0,0,144,'#f1cd93');fille(0,0,125,'#fff9df')}
   if(n===ps.length&&d.i===0){
    for(let j=1;j<=3;j++){c.save();c.translate(0,70*j);c.scale(1-j*.254,1-j*.254);desenho(n,132,'#ffe5b9');desenho(n,102,'#fffcec');c.restore()}
   }
  }
  for(const a of d.tracos){
   const w=[84,45,57][a[0]],cores=[['#ffe5bc9f','#ffffec'],['#45180999','#4f2315'],['#9c3d1294','#f6a64d']][a[0]];
   for(const [j,k] of cores.entries()){
    c.lineWidth=w+(j===0?22:0);c.strokeStyle=k;c.beginPath();c.moveTo(a[1],a[2]);for(let i=3;i<a.length;i+=2)c.lineTo(a[i],a[i+1]);c.stroke();
    if(a.length===3)fille(a[1],a[2],c.lineWidth/2,k)
   }
  }
  if(guia&&n<ps.length){
   c.save();c.setLineDash([17,51]);desenho(ps.length,14,'#fff1caac');c.restore();
   const [x,y]=ps[n];fille(x,y,93,'#163b30');fille(x,y,69,'#95ffd9');fille(x,y,35,'#0d664a');
   if(n+1<ps.length){const [xx,yy]=ps[n+1];fille(xx,yy,31,'#fff8eb')}
  }
  if(teclado){c.lineWidth=14;c.strokeStyle='#162d26';c.beginPath();c.arc(...d.cursor,56,0,TAU);c.stroke();c.lineWidth=6;c.strokeStyle='#fff';c.stroke()}
  c.restore();superficie.needsUpdate=true
 }
 return {base,superficie,pintar:desenhoCafe}
}
