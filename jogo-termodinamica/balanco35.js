'use strict';
// Nível Crítico. A entrada e as bombas têm reguladores ideais, sem interação
// hidrostática além da equação de armazenamento. Unidades SI, kPa, kW e kJ.
const balanco35=(()=>{
 const area=4*6*10,ids=['Q10','Q12','AV40','CR40','Q25'];
 const postos=[
  {nome:'Válvula',x:0,z:-12.43,yaw:0},
  {nome:'Bomba',x:-8.43,z:-7,yaw:Math.PI/2},
  {nome:'Motor',x:-8.43,z:7,yaw:Math.PI/2},
  {nome:'Expansor',x:8.43,z:7,yaw:-Math.PI/2},
  {nome:'Vazão',x:8.43,z:-7,yaw:-Math.PI/2}
 ];
 const fmt=(a,n=0)=>a.toFixed(n).replace('.',',');
 const lim=(x,a,b)=>Math.min(b,Math.max(a,x));
 function criar(n=1){
  const e=(6+(n-1)%7)/10,net=(15+3*((n+1)%4))/10,saida=(Math.round(e*10)+Math.round(net*10))/10;
  const dp=60*(4+(n+1)%7),he=220+5*(n%13),alvo=(8+n%4)/10,inicio=2.6;
  const energia=dp/1000,pot=Math.round(dp*saida),p1=110+n%7*10,p2=p1+dp;
  const questoes=[];
  function posto(un,casas,opcoes,certa,tarefa,dados,pista,conta,conceito){
   const k=questoes.length;
   const pos=opcoes.indexOf(certa);
   if(pos<0)throw Error('Opção ausente '+k);
   const inicial=-1;
   questoes.push({...postos[k],id:ids[k],un,casas,opcoes,certa,inicial,tarefa,dados,pista,conta,conceito,erros:0,ajuda:false})
  }
  posto('kJ/kg',0,[0,1,2,3,4].map(v=>he+10*(v-((n+1)%5))),he,
   'Ajuste a entalpia de saída do ensaio.',
   'Entrada de '+he+' kJ/kg. Estrangulamento adiabático em regime permanente, sem trabalho. Despreze variações de velocidade e altura.',
   'Na primeira lei para uma entrada e uma saída, o calor e o trabalho são nulos. O que sobra no balanço?',
   'h₂ = h₁ = '+he+' kJ/kg',
   'A válvula reduz a pressão e conserva a entalpia neste modelo. A temperatura pode mudar.');
  posto('kJ/kg',2,Array.from({length:7},(_,i)=>(4+i)*.06).map(x=>Number(x.toFixed(2))),energia,
   'Regule o trabalho específico de entrada.',
   'Água incompressível com v = 0,001 m³/kg. De '+p1+' a '+p2+' kPa. Bomba adiabática e reversível em regime permanente. Ignore variações de altura e velocidade entre bocais.',
   'Use w de entrada = v (p₂ − p₁). Um kPa multiplicado por um m³ equivale a um kJ.',
   '0,001 × ('+p2+' − '+p1+') = '+fmt(energia,2)+' kJ/kg',
   'O trabalho de entrada é positivo e eleva a entalpia da água na mesma proporção.');
  const candidatos=[...new Set([pot,dp,Math.round(dp*net),Math.round(1000*saida),Math.round(dp*e),pot+Math.round(dp*e),pot+dp])].sort((a,b)=>a-b);
  posto('kW',0,candidatos,pot,
   'Ajuste a potência para iniciar a drenagem.',
   'A bomba ideal em regime permanente retira '+fmt(saida,1)+' m³/s. Aumento de pressão de '+dp+' kPa. Água incompressível, ρ = 1.000 kg/m³. Despreze variações de altura e velocidade.',
   'Use Δh = v Δp para o bombeamento isentrópico. A potência é a vazão mássica vezes Δh. Considere toda a vazão bombeada.',
   fmt(saida,1)+' × '+dp+' = '+pot+' kW',
   'Δh = '+fmt(energia,2)+' kJ/kg. A potência vale Δp vezes a vazão volumétrica. A entrada de água reduz a velocidade de drenagem.');
  const ordem=[['Cai','Sobe','Fica igual'],['Sobe','Fica igual','Cai'],['Fica igual','Cai','Sobe']][n%3];
  posto('',0,ordem,'Cai',
   'Indique como varia a entalpia.',
   'Ensaio separado. Um fluido simples compressível de composição fixa passa de '+(640+n%4*40)+' para 160 kPa em expansão isentrópica. Volume específico positivo.',
   'Use dh = T ds + v dp. A entropia específica permanece constante. Compare os sinais de dh e dp.',
   'ds = 0 → dh = v dp < 0',
   'Na expansão isentrópica a entalpia cai. No estrangulamento adiabático anterior permaneceu constante.');
  posto('m³/s',1,Array.from({length:7},(_,i)=>(i+6)/10),e,
   'Programe a saída que mantém o nível.',
   'Entram '+Math.round(e*1000)+' L/s. Quatro poços interligados. Ao chegar a '+fmt(alvo,2)+' m, a bomba troca de vazão. Sem outras entradas ou saídas.',
   '1.000 L = 1 m³. Para manter o volume de água, quanto deve sair a cada segundo?',
   Math.round(e*1000)+' / 1.000 = '+fmt(e,1)+' m³/s',
   'Com a densidade constante, vazões volumétricas iguais eliminam o acúmulo nos poços. Ainda é preciso verificar o regime no circuito.');
  const d={n,e,saida,net,dp,p1,p2,pot,energia,he,alvo,inicio,questoes,etapa:0,nivel:inicio,retirado:0,recebido:0,kJ:0,
   segundos:0,tempo:0,marcha:12,pronta:false,ajudaFinal:false,ligadas:postos.map(()=>false),estavel:false,estabilizado:0,
   x:0,z:10.33,yaw:0,vel:0,metros:0,indice:questoes[0].inicial,gesto:0,automatico:false};
  return {d,avancar:(dt,acao)=>avancar(d,dt,acao),testar:()=>testar(d)}
 }
 function valor(q,k){if(k<0)return 'Escolha';const v=q.opcoes[k];return typeof v==='string'?v:fmt(v,q.casas)+' '+q.un}
 function pontos(d){return !d.pronta?0:d.questoes.some(q=>q.erros)?1:d.ajudaFinal||d.questoes.some(q=>q.ajuda)?2:3}
 // A bomba extra inicia só após o terceiro painel. Antes disso o desvio
 // equilibra a entrada. Ao fim da drenagem o regulador de espera iguala a
 // saída à entrada até o comando de manutenção. Cada fase tem seu balanço.
 function drenar(d,dt){
  if(d.etapa<3||!Number.isFinite(dt)||dt<=0)return;
  const fim=(d.inicio-d.alvo)*area/d.net;
  d.segundos=Math.min(fim,d.segundos+dt);
  if(fim-d.segundos<1e-9)d.segundos=fim;
  d.recebido=d.e*d.segundos;
  d.retirado=d.saida*d.segundos;
  d.nivel=d.segundos===fim?d.alvo:d.inicio-(d.retirado-d.recebido)/area;
  d.kJ=d.retirado*d.dp;
  d.estavel=d.segundos===fim
 }
 const alvo=d=>postos[Math.min(4,d.etapa)];
 function perto(d){
  const p=alvo(d);
  return Math.hypot(d.x-p.x,d.z-p.z)<=1.63
 }
 function testar(d){
  if(d.etapa>=5||!perto(d))return false;
  const q=d.questoes[d.etapa];
  if(d.indice<0)return false;
  if(q.opcoes[d.indice]!==q.certa){q.erros++;return false}
  d.ligadas[d.etapa++]=true;
  d.indice=d.questoes[d.etapa]?.inicial??0;
  return true
 }
 function confirmar(d,valor){
  if(d.etapa!==5||!d.estavel||d.estabilizado<10||d.pronta)return false;
  if(valor!==1){d.questoes[4].erros++;return false}
  d.pronta=true;return true
 }
 const dx=x=>lim(Math.round(x/8),-1,1)*8,dz=z=>lim(Math.round(z/12),-1,1)*12;
 function livre(x,z){
  return Math.abs(x)<=8.66&&Math.abs(z)<=12.66&&(Math.abs(x-dx(x))<=.66||Math.abs(z-dz(z))<=.66)
 }
 // Caminho no eixo das passarelas. Cada segmento permanece dentro da guarda.
 const dist=(a,b)=>Math.hypot(a.x-b.x,a.z-b.z);
 function rota(d){
  const a=alvo(d),u=dx(a.x),w=a.z===-12.43?-12:a.z;
  const fim={x:u,z:w},pontos=[];
  function prop(...ns){
   const ps=[{x:d.x,z:d.z}];let total=0;
   for(const p of [...ns,fim,{x:a.x,z:a.z}]){
    const n=dist(p,ps.at(-1));if(n<1e-7)continue;
    ps.push(p);total+=n
   }
   pontos.push({total,ps})
  }
  const x=dx(d.x),z=dz(d.z);
  if(Math.abs(d.x-x)<=.660001){
   if(x===u)prop({x,z:d.z});
   else for(const r of [-12,0,12])prop({x,z:d.z},{x,z:r},{x:u,z:r})
  }
  if(Math.abs(d.z-z)<=.660001)prop({x:d.x,z},{x:u,z});
  return pontos.sort((a,b)=>a.total-b.total)[0]
 }
 function seguir(d){d.trilha=rota(d).ps.slice(1);d.automatico=true}
 function ocupar(d){
  const p=alvo(d);
  d.x=p.x;d.z=p.z;d.yaw=p.yaw;d.vel=0;d.automatico=false
 }
 function passo(d,h,a){
  const mov=Math.hypot(a.x,a.z);
  if(mov>.01)d.automatico=false;
  let vx=0,vz=0;
  if(d.automatico){
   const p=d.trilha[0];
   if(!p){d.automatico=false;d.vel=0;return}
   const tam=dist(d,p),f=Math.min(1,4.6*h/Math.max(1e-10,tam));
   vx=f*(p.x-d.x);vz=f*(p.z-d.z);if(f>=1)d.trilha.shift()
  }else if(mov>.01){
   const v=h*(a.correr?5.8:3.12)/Math.max(mov,1);
   vx=a.x*v;vz=a.z*v
  }
  const xi=d.x,zi=d.z;
  if(livre(d.x+vx,d.z))d.x+=vx;
  if(livre(d.x,d.z+vz))d.z+=vz;
  const s=Math.hypot(d.x-xi,d.z-zi);
  d.vel=s/h;d.metros+=s;
  if(s>1e-9){
   const b=Math.atan2(xi-d.x,zi-d.z)-d.yaw;
   d.yaw+=lim(Math.atan2(Math.sin(b),Math.cos(b)),-h*11,h*11)
  }
  if(d.automatico&&!d.trilha.length){d.automatico=false;d.vel=0;d.yaw=alvo(d).yaw}
 }
 function avancar(d,dt,acao={x:0,z:0}){
  if(d.pronta||!(dt>0&&Number.isFinite(dt)))return;
  d.tempo+=dt;
  const sim=dt*d.marcha,antes=d.segundos;
  drenar(d,sim);
  if(d.etapa===5&&d.estavel)d.estabilizado=Math.min(10,d.estabilizado+Math.max(0,sim-(d.segundos-antes)));
  while(dt>1e-10){
   const h=Math.min(dt,1/120);passo(d,h,acao);dt-=h
  }
 }
 return {criar,valor,pontos,perto,ocupar,rota,seguir,livre,area,postos,ids,confirmar,fmt}
})();
