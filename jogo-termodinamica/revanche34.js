'use strict';
// Revanche da Brigada. Exercícios gerados com dados próprios, sem acesso ao gabarito.
// q representa sempre o estoque inicial, em kJ. A incógnita pode ter outra unidade.
const revanche34=(()=>{
 const B=balanco33,chave='orla-revanche-34-v1';
 const temas=[
  ['Energia','T inicial','Massa'],
  ['Energia','Compressor','Tempo'],
  ['Energia','Coef. U','Tempo']
 ];
 const unidade=[['kJ','K','kg'],['kJ','kW','s'],['kJ','W/(m²·K)','s']];
 const textos=[
  'Ar ideal em tanques rígidos e fechados. Use a temperatura final pedida em cada grelha. Use cᵥ constante de 0,75 kJ/(kg·K). Sem trabalho nem outras trocas. A energia a retirar é positiva e ΔU é negativa.',
  'Na câmara fria, cada refrigerador operou em regime permanente. O acumulador recebeu todo o calor do condensador, sem perdas ou outras trocas. A máquina já parou. Frio indica a potência retirada do ambiente frio e comp. indica o trabalho de entrada por segundo. Use o tempo de operação anterior.',
  'Cada trocador funcionou em regime permanente com diferença média de 10 K. O acumulador guardou todo o calor transferido. O tempo é o do ensaio já encerrado. U é o coeficiente global em W/(m²·K).'
 ];
 const conselho=[
  ['Use a queda de temperatura, não a temperatura absoluta.','O gás perde energia. Some a queda à temperatura final.','Divida a energia pela variação por kg de ar.'],
  ['O condensador recebe também o trabalho do compressor.','Desconte a potência frigorífica da potência rejeitada.','Divida a energia pela soma das duas potências.'],
  ['Converta de joules para kJ após multiplicar pelo tempo.','Converta a energia a joules antes de isolar U.','A potência em watts mede joules por segundo.']
 ];
 const permutas=[[0,1,2],[1,2,0],[2,0,1],[0,2,1],[2,1,0],[1,0,2]];
 function questao(i,j,n,k){
  // A medição muda a cada chamada do mesmo tema, inclusive na recuperação.
  const x=n+7*j+3*i;
  const sorteio=(lim,sal)=>{
   let a=Math.imul(n+257*j+1571*i+sal*307,0x9e3779b9);
   a=Math.imul(a^(a>>>16),0x7feb352d);a=Math.imul(a^(a>>>15),0x846ca68b);
   return ((a^(a>>>16))>>>0)%lim
  };
  let m,ti,tf,w,f,a,u,h,q,tempo,valor,passo,dados,lei,conta,pedido;
  if(i===0){
   tf=288+4*(x%6);m=2+sorteio(3,1);ti=tf+20+4*sorteio(5,2);
   q=m*.75*(ti-tf);
   valor=[q,ti,m][j];passo=[m*.75*4,4,1][j];
   dados=[m+' kg · '+ti+' K',m+' kg · '+q+' kJ',ti+' K · '+q+' kJ'][j]+' · até '+tf+' K';
   pedido=['Energia a retirar','Temperatura inicial','Massa de ar'][j];
   lei=['Q = m cᵥ (Tᵢ − Tf)','Tᵢ = Tf + Q / (m cᵥ)','m = Q / [cᵥ (Tᵢ − Tf)]'][j];
   conta=[m+' × 0,75 × ('+ti+' − '+tf+')',tf+' + '+q+' / ('+m+' × 0,75)',q+' / [0,75 × ('+ti+' − '+tf+')]'][j]
  }else if(i===1){
   f=5+x%8;w=2+sorteio(5,1);tempo=3+sorteio(4,2);
   q=(w+f)*tempo;
   valor=[q,w,tempo][j];passo=[w*tempo,1,1][j];
   dados=['Frio '+f+' kW + comp. '+w+' kW · '+tempo+' s','Frio '+f+' kW · '+q+' kJ em '+tempo+' s','Frio '+f+' kW + comp. '+w+' kW · '+q+' kJ'][j];
   pedido=['Energia rejeitada','Potência do compressor','Tempo de operação'][j];
   lei=['Q = (Q̇ frio + Ẇ) Δt','Ẇ = Q / Δt − Q̇ frio','Δt = Q / (Q̇ frio + Ẇ)'][j];
   conta=['('+f+' + '+w+') × '+tempo,q+' / '+tempo+' − '+f,q+' / ('+f+' + '+w+')'][j]
  }else{
   a=3+x%4;u=100*(2+sorteio(4,1));h=10;tempo=2+sorteio(a===6&&u===500?3:4,2);
   q=u*a*h*tempo/1000;
   valor=[q,u,tempo][j];passo=[a*h*tempo/10,100,1][j];
   const coef='U '+u+' W/(m²·K)';
   dados=[coef+' · '+a+' m² · '+tempo+' s',a+' m² · '+q+' kJ em '+tempo+' s',coef+' · '+a+' m² · '+q+' kJ'][j];
   pedido=['Energia transferida','Coeficiente global U','Tempo do ensaio'][j];
   lei=['Q (kJ) = U A ΔTₘ Δt / 1.000','U = 1.000 Q / (A ΔTₘ Δt)','Δt = 1.000 Q / (U A ΔTₘ)'][j];
   conta=[u+' × '+a+' × 10 × '+tempo+' / 1.000','1.000 × '+q+' / ('+a+' × 10 × '+tempo+')','1.000 × '+q+' / ('+u+' × '+a+' × 10)'][j]
  }
  const r=(Math.imul(n+53*i+3,2654435761)>>>0)^(j*137);
  const bits=(Math.imul(r^(r>>>12),2246822519)>>>0),ord=permutas[(bits>>>6)%6];
  const desvios=[[-1,1],[1,2],[-1,2],[-2,-1]][bits%4];
  const candidatos=[valor,...desvios.map(x=>valor+passo*x)];
  if(candidatos[1]<=0||i===0&&j===1&&candidatos[1]<=tf)candidatos[1]=valor+passo*3;
  const opcoes=ord.map(b=>candidatos[b]);
  const un=unidade[i][j],nome=temas[i][j],pista=conselho[i][j];
  return {k,j,nome,pedido,un,q,dados,lei,conta,pista,valor,opcoes,m,ti,tf,f,w,a,u,tempo,errou:false,ajuda:false}
 }
 function gerar(i,n,erro=-1){
  const t=B.turnos[i],alvos=permutas[(n+2*i)%6],ord=permutas[(Math.floor(n/2)+2*i)%6].slice();
  if(erro>=0)ord.unshift(...ord.splice(ord.indexOf(erro),1));
  const fila=ord.map((j,p)=>questao(i,j,n,alvos[p])),cargas=[];
  for(const g of fila)cargas[g.k]=g.q;
  const rev={n,fila,retomada:erro>=0,pendente:erro,primeiro:-1,pistas:0};
  return {...B.iniciar(i),t:{...t,dados:textos[i]},rev,cargas,resta:cargas.slice(),doses:fila[0].opcoes}
 }
 const atual=s=>s.rev.fila[s.concluidos];
 function aplicar(s,k,parte,dt){
  if(s.fim||parte.etapa!==s.concluidos||!(dt>0&&Number.isFinite(dt)))return '';
  const g=atual(s);
  if(!g.opcoes.includes(parte.dose))return '';
  if(k!==g.k){s.usada+=dt;return 'fora'}
  if(parte.dose!==g.valor){
   s.usada+=dt;
   if(!g.errou){
    g.errou=true;s.erro++;
    if(s.rev.primeiro===-1)s.rev.primeiro=g.j
   }
   return 'rever'
  }
  s.usada+=dt;
  const q=Math.min(s.resta[k],dt*s.t.bomba);
  s.resta[k]-=q;s.acerto+=q/s.t.bomba;
  if(s.resta[k]>1e-8)return 'resfriar';
  s.resta[k]=0;s.concluidos++;s.fim=s.concluidos===3;
  if(!s.fim)s.doses=atual(s).opcoes;
  return s.fim?'fim':'pronto'
 }
 const pontos=s=>!s.fim?0:s.erro?1:s.rev.pistas?2:3;

 // O registro do simulado, a pintura Brasa e os tempos clássicos não participam.
 function carreira(armazenar=()=>localStorage){
  let local=true,suv=false;
  const ficha=()=>({n:0,p:0,e:-1}),f=[ficha(),ficha(),ficha()];
  const premio=()=>f.every(o=>o.p>0);
  try{
   const a=JSON.parse(armazenar().getItem(chave));
   if(Array.isArray(a?.f)&&a.f.length===3){
    a.f.forEach((v,i)=>{
     if(Number.isInteger(v?.n)&&v.n>0&&v.n<=9000&&[0,1,2,3].includes(v.p)&&[-1,0,1,2].includes(v.e))f[i]={n:v.n,p:v.p,e:v.e}
    });
    suv=a.suv===true&&premio()
   }
  }catch{local=false}
  function salvar(){
   try{armazenar().setItem(chave,JSON.stringify({f,suv}));local=true}catch{local=false}
  }
  function abrir(i){
   const o=f[i];
   o.n=o.n%9000+1;salvar();
   return gerar(i,o.n,o.e)
  }
  function registrar(s){
   const v=f[s.i];
   if(v.n!==s.rev.n)return;
   const erro=s.rev.primeiro;
   if(erro>=0&&v.e!==erro){v.e=erro;salvar()}
   if(s.fim){
    v.e=erro;v.p=Math.max(v.p,pontos(s));salvar()
   }
  }
  function alternar(){suv=premio()&&!suv;salvar()}
  return {abrir,registrar,alternar,get local(){return local},get suv(){return suv},get premio(){return premio()},
   get fichas(){return f.map(v=>({...v}))}}
 }
 return {temas,gerar,atual,aplicar,pontos,carreira}
})();
