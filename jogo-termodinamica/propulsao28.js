'use strict';
// Hidrovoo • referências editoriais do Plantão E1, isoladas do banco.
// Em equilíbrio a vazão mássica total dos dois jatos é constante.
// A alimentação entra na referência z = 0. Indicador de pressão manométrica.
const propulsao28=(()=>{
 const g=10,rho=1000,base=121,mar=-.65,salto=1/120;
 const rotas=[
  {nome:'Brisa',tema:'Energia cinética e elevação',id:'Q12',m:50,u:20,eta:.80,p:0,perda:0,H:[8,10,12],
   faixa:[[0,3.5],[4,6],[-2,0],[-6,5],[1,9]]},
  {nome:'Correnteza',tema:'Perdas na tubulação',id:'Q25',m:40,u:24,eta:.8,p:0,perda:60,H:[12,14,10],
   faixa:[[0,4],[-5,8],[1,0],[7,8],[-2,4],[-7,9],[0,15]]},
  {nome:'Mar aberto',tema:'Pressão na entrada',id:'AV40',m:50,u:18,eta:.75,p:60,perda:30,H:[15,18,12],
   faixa:[[0,5],[6,10],[-1,0],[-7,11],[0,5],[6,10],[-3,15],[1,8]]}
 ];
 const limitar=(v,a,b)=>Math.min(b,Math.max(a,v)),exato=v=>Math.round(v*1e6)/1e6;
 function potencia(c,h,u=c.u){
  return c.m*(u*u/2+g*h+c.perda-c.p*1000/rho)/(1000*c.eta)
 }
 function altura(c,kw){return (1000*kw*c.eta/c.m+c.p*1000/rho-c.u*c.u/2-c.perda)/g}
 function prova(i=0,rodada=0){
  const r=rotas[i],j=rodada%3,h=r.H[j],kw=exato(potencia(r,h));
  const ec=r.u*r.u/2,ep=g*h,bomba=ec+ep+r.perda-r.p*1000/rho;
  // Distratores por grandeza omitida na conta. As quatro opções são exatas.
  const ficha=(valor,texto)=>({valor:exato(valor),texto});
  const opcoes=[
   ficha(kw,'A potência útil cobre a diferença de energia mecânica e as perdas da linha.'),
   ficha(kw*r.eta,'Esse é o valor útil. Para obter a potência no eixo, divida pelo rendimento da bomba.'),
   i===0?ficha(potencia(r,0),'Inclua a energia potencial para elevar a água.'):
    i===1?ficha(kw-r.m*r.perda/(1000*r.eta),'O trabalho da bomba também precisa suprir as perdas na tubulação.'):
    ficha(kw+r.m*r.p/(1000*r.eta),'A pressão disponível na entrada reduz a potência necessária.'),
   i===2?ficha(kw+2*r.m*r.p/(1000*r.eta),'A contribuição da pressão na entrada deve ser subtraída, e não somada.'):
    ficha(potencia(r,h+4),'A carga adotada está alta. Confira o desnível entre a entrada e os bicos.')
  ];
  const or=[2,0,3,1],desloc=(j+i*2+1)%4;
  const arcos=r.faixa.map(([x,a],k)=>({x:base+x,y:mar+(a||h)+1,z:162-k*49,r:[3.35,3.04,2.79][i],h:a||h}));
  return {...r,i,j,h,kw,ec,ep,bomba,arcos,opcoes:or.map((_,k)=>opcoes[or[(k+desloc)%4]])}
 }
 function conferir(c,valor){
  const q=c.opcoes.find(o=>o.valor===valor);if(!q)return null;
  return {ok:valor===c.kw,h:exato(altura(c,valor)),texto:q.texto}
 }
 function largada(c,guia=true){
  return {x:base,z:197,h:1.65,vx:0,vz:0,vy:0,frente:0,lado:0,u:c.u,k:0,tempo:0,centros:0,erros:0,falhas:0,guia,impulso:0,ajustado:false}
 }
 function alinhar(p,c,calibrado=false){
  const a=c.arcos[p.k-1];
  p.x=a?.x??base;p.z=a?a.z-5:197;
  p.h=calibrado?c.h:a?.h??1.65;
  p.vx=p.vy=p.vz=p.frente=p.lado=0;p.u=c.u;p.travou=-1
 }
 // Passos fixos. Controle de atitude assistido e amortecimento de jogo.
 // A altura leva por referência a saída dos bocais. No arco miramos 1 m acima.
 function passo(p,c,x,y,modo=0){
  const dt=salto,a=c.arcos[p.k];if(!a)return '';
  const dx=a.x-p.x,dh=a.h-p.h;
  p.tempo+=dt;
  const vx=p.guia&&!x?limitar(dx*1.2,-4,4):x*5;
  const vz=modo===1?15:modo===-1?4:10.8;
  if(modo===1)p.impulso+=dt;
  let vy=y*5.7;
  // Na assistência, segurar a direção correta aciona o nivelamento na cota.
  if(!y||p.travou!==p.k||p.sinal!==y){p.travou=y&&dh*y>=-.25?p.k:-1;p.sinal=y}
  if(p.guia&&(!y&&Math.abs(dh)<2.35||y&&p.travou===p.k))vy=limitar(1.9*dh,-5.7,5.7);
  const ax=limitar((vx-p.vx)*2.1,-4.4,4.4);
  const az=limitar((vz+p.vz)*1.65,-4.1,3.25);
  const ay=limitar((vy-p.vy)*3.6,-4,4);
  // A saída vertical em repouso é u. A massa virtual é m·u/g.
  // O avanço recebe auxílio do reboque e o controle compensa a inclinação.
  p.lado+=dt*8*(limitar(ax*.052+vx*.018,-.31,.31)-p.lado);
  p.frente+=dt*7*(limitar(az*.046+vz*.013,-.25,.31)-p.frente);
  const proj=Math.cos(p.lado)*Math.cos(p.frente);
  p.u=limitar((1+ay/g)*c.u/proj,10,32);
  p.vy+=dt*g*(p.u*proj/c.u-1);p.vx+=dt*ax;p.vz-=dt*az;
  const x0=p.x,z0=p.z,h0=p.h;
  p.x=limitar(p.x+dt*p.vx,base-14,base+14);
  p.z+=dt*p.vz;p.h=limitar(p.h+dt*p.vy,.26,22);
  if(p.x===base+14||p.x===base-14)p.vx=0;
  if(p.h===.26||p.h===22)p.vy=0;
  if(p.z>a.z)return '';
  const f=(z0-a.z)/(z0-p.z),ex=x0+f*(p.x-x0)-a.x,ey=h0+f*(p.h-h0)-a.h,d=Math.hypot(ex,ey);
  p.desvio={ex,ey,d};
  if(d>a.r-1.06){p.erros++;return 'fora'}
  if(d<=.85)p.centros++;
  ++p.k;
  return p.k===c.arcos.length?'fim':p.k===2?'bomba':'passou'
 }
 function pontos(p){return Math.max(0,p.k*500+p.centros*150+(!p.falhas?500:0)+(!p.guia?450:0)+Math.min(195,Math.round(p.impulso*8))-p.erros*200-p.falhas*80)}
 // Relógio do rival em passos da simulação de voo. Não avança na calibração.
 const metas=[2640,3360,3780];
 function duelo(c,p){
  const meta=metas[c.i],n=Math.round(p.tempo/salto),final=c.arcos.at(-1);
  const v=(197-final.z)*120/meta,z=197-(197-final.z)*Math.min(1,n/meta);
  const j=c.arcos.findIndex(a=>a.z<=z);
  const a=j>0?c.arcos[j-1]:{x:base,z:197,h:2.6},b=c.arcos[j]||final;
  const t=limitar((a.z-z)/(a.z-b.z),0,1),s=t*t*(3-2*t);
  const x=a.x+(b.x-a.x)*s+2.7+4.35*limitar((197-z)/26,0,1);
  return {meta,n,z,x,h:a.h+(b.h-a.h)*s+1.34,v:n<meta?v:0,ganhou:p.k===c.arcos.length&&n<meta}
 }
 return {duelo,prova,potencia,altura,conferir,largada,alinhar,passo,pontos,g,rho,salto,mar,base}
})();
if(typeof module==='object'&&module.exports)module.exports=propulsao28;
