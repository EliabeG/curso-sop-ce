'use strict';
// Céu de Sal. Vaivém ideal, sem tração externa. As duas pinças percorrem a
// mesma distância de arco, em sentidos opostos. Comprimentos em m, energia em kJ.
const linha36=(()=>{
 const H=72,D=480,fl=5,g=10,va=14.4;
 const a=(H-4*fl)/D,b=8*fl/(D*D);
 const integral=u=>(u*Math.hypot(1,u)+Math.asinh(u))/(2*b);
 const base=integral(a),arco=x=>integral(a+b*x)-base,L=arco(D);
 const lim=(x,u,v)=>Math.min(v,Math.max(u,x));
 const plano=x=>x*(a+b*x*.5);
 function ponto(s){
  if(s<=0)return {x:0,h:0,sen:a/Math.hypot(1,a)};
  if(s>=L)return {x:D,h:H,sen:(a+b*D)/Math.hypot(1,a+b*D)};
  let x=D*s/L;
  for(let k=0;k<3;k++)x-=(arco(x)-s)/Math.hypot(1,a+b*x);
  const i=a+b*x;
  return {x,h:plano(x),sen:i/Math.hypot(1,i)}
 }
 const fmt=(v,n=0)=>v.toFixed(n).replace('.',',');
 const ids=['Q07','AV26','AV28','AV34','CR35'];
 const modos=[
  {nome:'Primeira luz',ma:1000,mb:2200,eta:.75,C:18,t:26,bandas:[[8,12],[10,13],[6,9]]},
  {nome:'Mar de cobre',ma:1200,mb:2600,eta:.8,C:14,t:31,bandas:[[9,11],[7,9],[9,11]]},
  {nome:'Noite azul',ma:1100,mb:2500,eta:.65,C:21,t:23,bandas:[[7,9],[11,13],[5,7]]}
 ];
 function criar(i=0,rodada=0,auto=false){
  const caso=modos[i],n=rodada%12;
  const ma=caso.ma+100*(n%3),mb=caso.mb+200*(n%3)+100*Math.floor(n/3);
  const eta=caso.eta,C=caso.C,t=caso.t+n%5,disponivel=(mb-ma)*g*H/1000;
  return {i,n,ma,mb,m:ma+mb,eta,C,t,disponivel,s:0,v:0,h1:0,h2:H,
   tempo:0,grav:0,ec:0,freio:0,bateria:0,interna:0,temp:t,aceleracao:0,brake:false,
   auto,assistiu:auto,vez:0,parado:false,passou:false,acabou:false,acertos:0,limite:0,
   erros:0,pistas:0,pontos:caso.bandas.map(([min,max],k)=>({min,max,s:L*[.18,.5,.86][k],v:null,ok:false}))}
 }
 const acel=(d,s)=>(d.mb*ponto(L-s).sen-d.ma*ponto(s).sen)*g/d.m;
 function saldo(d,s){
  const h1=ponto(s).h,h2=ponto(L-s).h;
  return {h1,h2,grav:(d.mb*(H-h2)-d.ma*h1)*g/1000}
 }
 function liberar(d){
  if(!d.passou||d.parado)return;
  d.passou=false
 }
 function avancar(d,dt,frear){
  if(!Number.isFinite(dt)||dt<=0||d.parado||d.passou)return;
  let h;
  while(dt>1e-9){
   h=Math.min(dt,1/90);dt-=h;
   const alvo=d.pontos[d.vez],fim=alvo?.s??L,v=d.v;
   const livre=acel(d,d.s);
   const ideal=alvo?(alvo.min+alvo.max)/2:Math.min(10,Math.sqrt(1.7*(L-d.s)));
   // A assistência apenas modula o freio. A entrada de energia é gravitacional.
   // Cruze a curva de parada no instante correto. Avançar com aceleração
   // livre até o fim do passo e só depois cortar a velocidade gera um tranco.
   const margem=5.28*(L-d.s)-v*v;
   const ac=!alvo&&margem<=1e-8?-2.64:d.auto?lim((ideal-v)*3.7,-2.65,livre):frear?-2.65:livre;
   if(!alvo&&margem>1e-8&&ac>-2.64){
    const ate=margem/(5.28+2*ac);
    const duracao=2*ate/(v+Math.sqrt(Math.max(0,v*v+2*ac*ate)));
    if(duracao>1e-9&&duracao<h){dt+=h-duracao;h=duracao}
   }
   const uso=ac<0?Math.min(h,-v/ac):h;
   let s=Math.min(fim,d.s+Math.min(14*uso,Math.max(0,v*uso+.5*ac*uso*uso)));
   if(fim-s<1e-8)s=fim;
   const ds=s-d.s;
   const q=saldo(d,s),ganho=q.grav-d.grav;
   // Cinética em ambos os carros. Sem frear todo o ganho vira movimento.
   // O freio ativo realiza trabalho resistente, inclusive no limitador de 14 m/s.
   const cheio=Math.max(0,d.ec+ganho);
   const alvoK=ac>=livre?cheio:Math.max(0,d.ec+ac*ds*d.m/1000);
   let ec=Math.min(cheio,alvoK,d.m*14*14/2000,alvo?Infinity:5.28*(L-s)*d.m/2000);
   if(ac<0&&uso<h&&s<fim)ec=0;
   if(ec<1e-11)ec=0;
   const chegou=s>=L;
   d.brake=cheio-ec>1e-9||ac<0||chegou;
   if(chegou){ec=0;d.parado=true}
   const vel=Math.sqrt(2000*ec/d.m);
   // Os cortes de quadro nos marcos usam só o tempo percorrido até o sensor.
   const parcial=s===fim&&ds>0;
   const antes=chegou?0:vel;
   const gasto=parcial?Math.min(h,2*ds/Math.max(1e-8,v+antes)):h;
   d.aceleracao=chegou?0:lim((vel-v)/Math.max(gasto,1e-7),-2.65,2);
   Object.assign(d,q,{s,v:vel,ec});
   d.tempo+=gasto;if(vel>=14-1e-8)d.limite+=gasto;
   d.freio=Math.max(0,d.grav-d.ec);
   d.bateria=d.eta*d.freio;d.interna=d.freio-d.bateria;
   d.temp=d.t+d.interna/d.C;
   if(chegou)break;
   if(alvo&&s===fim){
    alvo.v=vel;alvo.ok=vel>=alvo.min&&vel<=alvo.max;
    if(alvo.ok)d.acertos++;
    d.vez++;
    if(d.vez===2){d.passou=true;break}
    dt+=Math.max(0,h-gasto)
   }
  }
 }
 function explicar(d,k){
  const M=d.ma,N=d.mb,G=d.disponivel,B=G*d.eta,U=G-B;
  const p=fmt(100*d.eta),v=8+2*((d.n+d.i)%4),delta=U/d.C;
  const q=[
   ['Antes de sair','Qual é a energia potencial que o par perde na viagem inteira?',
    'A vermelha sobe com '+M+' kg. A turquesa desce com '+N+' kg. O desnível é de 72 m para ambas. Adote g = 10 m/s².',
    'A descida libera energia. A subida consome uma parte. Use a diferença entre as massas vezes g e o desnível.',
    '('+N+' − '+M+') × 10 × 72 / 1.000 = '+fmt(G)+' kJ',
    'A cabine mais pesada puxa a mais leve. Como ambas começam e terminam paradas, a redução da energia potencial fica disponível para o sistema de frenagem.',
    'kJ',0,[G,N*.72,M*.72,(M+N)*.72]],
   ['Cruzamento','Qual seria a energia cinética total a '+v+' m/s?',
    'Ensaio de referência. Imagine as cabines de '+M+' e '+N+' kg viajando a '+v+' m/s em sentidos opostos. Use essa velocidade de ensaio, qualquer que seja a sua.',
    'Some ½mv² das duas cabines. A velocidade aparece ao quadrado. Converta joules em quilojoules.',
    '½ × ('+M+' + '+N+') × '+v+'² / 1.000 = '+fmt((M+N)*v*v/2000,1)+' kJ',
    'Os sentidos opostos não cancelam energia cinética. Durante a viagem ela vem da queda de energia potencial. No fim da linha as cabines param.',
    'kJ',1,[M+N,N,M,N-M].map(m=>m*v*v/2000)],
   ['No mirante','Quanto a bateria recebeu nesta viagem?',
    'A energia potencial do par diminuiu '+fmt(G)+' kJ. Partida e chegada em repouso. O freio converte '+p+'% da energia recebida em energia armazenada. Não há outras perdas no percurso.',
    'A energia cinética final e a inicial são nulas. Aplique a fração de recuperação à queda líquida de energia potencial.',
    fmt(G)+' × '+fmt(d.eta,2)+' = '+fmt(B,1)+' kJ',
    'O freio recebe a energia mecânica liberada. A bateria armazena parte dela. A energia restante aumenta a energia interna do freio isolado.',
    'kJ',1,[B,G,U,G+B]],
   ['Inspeção','Qual é a temperatura final do freio?',
    'O conjunto isolado começou a '+d.t+' °C e absorveu '+fmt(U,1)+' kJ por dissipação. Capacidade térmica constante de '+d.C+' kJ/K. Arredonde a uma casa decimal.',
    'Divida o aumento da energia interna pela capacidade térmica. Some essa variação à temperatura inicial. Um intervalo de 1 K equivale a uma variação de 1 °C.',
    d.t+' + '+fmt(U,1)+' / '+d.C+' ≈ '+fmt(d.t+delta,1)+' °C',
    'A dissipação aumenta a energia interna do conjunto. Não há calor trocado com o ambiente neste modelo adiabático.',
    '°C',1,[d.t+delta,delta,d.t+G/d.C,d.t+B/d.C]]
  ][k];
  const [etapa,titulo,dados,dica,conta,licao,un,casas,ns]=q;
  const op=ns.map(x=>fmt(x,casas)+' '+un),certa=op[0];
  let seed=1234+367*d.n+12209*d.i+101*k;
  for(let j=3;j>0;j--){
   seed=(Math.imul(1664525,seed)+1013904223)>>>0;
   const r=(seed>>>8)%(j+1);[op[j],op[r]]=[op[r],op[j]]
  }
  return {etapa,titulo,dados,dica,conta,licao,op,certa,ajuda:false,aceita:false,tentadas:[]}
 }
 function responder(d,q,i){
  if(q.aceita||q.tentadas.includes(i)||!q.op[i])return false;
  if(q.op[i]===q.certa){q.aceita=true;return true}
  q.tentadas.push(i);d.erros++;return false
 }
 function estrelas(d){return !d.acabou?0:1+Number(!d.erros&&!d.pistas)+Number(d.acertos===3&&!d.assistiu)}
 return {ponto,arco,L,H,D,va,plano,g,ids,modos,criar,avancar,liberar,explicar,responder,estrelas,fmt,saldo,acel}
})();
