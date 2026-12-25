'use strict';
// Operação Altitude. Balanço editorial durante a fusão a pressão constante.
// O simulador de bordo integra em janelas de 0,1 s. A unidade de energia interna do contador é 0,1 kJ.
const geloAltitude=(()=>{
 const L=334,tf=273.15,ta=303.15,opcoes=[6,8,10,12],chave='orla-aratu-1';
 const tabela=[
  ['Mirante Azul','O gerador do hotel parou. Leve gelo à central de água fria antes que o salão aqueça.',70,24,55,600,3,12,'Quanto calor líquido a carga absorveu durante o período monitorado?', 'kJ',1,['AV78','CR78','Q01']],
  ['Torre do Rádio','A refrigeração da emissora falhou no meio do festival. Entregue a carga e confira o gelo que chegou.',66,32,60,650,4,10,'Que massa de gelo sólido restou no pouso da carga?','kg',3,['Q04','AV78','CR78']],
  ['Hotel da Orla','A feira de gastronomia precisa de água gelada. Dimensione a alimentação do refrigerador de bordo.',87,30,50,750,2.5,14,'Qual a potência elétrica para compensar todo o calor que entra?', 'kW',0,['Q17','Q23','AV77']],
  ['Oficina Oeste','O ensaio das bombas precisa de uma fonte fria. Verifique a rejeição de calor do equipamento auxiliar.',37,40,60,680,4,10,'Ligado e em regime, quanto o condensador rejeita por segundo?', 'kW',0,['AV77','CR77','Q23']],
  ['Estação Norte','O último andar virou um laboratório. A equipe quer medir a mudança de entropia da carga em fusão.',56,36,60,480,3,9,'Qual o aumento de entropia do gelo e da água na caixa?', 'kJ/K',3,['AV43','CR43','Q18']],
  ['Farol do Canal','A rede do porto precisa de uma última carga. A equipe quer quantificar a irreversibilidade da troca direta.',54,48,60,850,3,8,'Quanta entropia foi gerada só na troca direta com o reservatório quente, com o refrigerador desligado?', 'kJ/K',3,['AV43','CR43','Q29']]
 ];
 const dicas=[
  'O refrigerador compensa a entrada enquanto está ligado. Multiplique a taxa de entrada pelo tempo sem refrigeração.',
  'Cada 334 kJ absorvidos fundem 1 kg. Subtraia a massa fundida da inicial. A água fica na caixa.',
  'O COP frigorífico é a taxa retirada da caixa dividida pela potência elétrica.',
  'Some a potência elétrica à taxa retirada da caixa. Para achar a potência, use o COP frigorífico.',
  'Na fusão em equilíbrio, divida o calor líquido absorvido pela temperatura absoluta de fusão.',
  'Considere o ganho de entropia da caixa e a perda do reservatório. Use 273,15 K e 303,15 K sem arredondar os inversos.'
 ];
 const lições=[
  'A massa não atravessa a fronteira da caixa. A energia pode entrar por calor mesmo em um sistema fechado.',
  'Parte do gelo derrete, mas a massa total é constante. A fração de líquido aqui não é o título líquido–vapor.',
  'O COP de refrigeração pode ser maior que um. A máquina transfere energia da fonte fria usando trabalho.',
  'O condensador rejeita tanto o calor retirado pelo evaporador quanto o trabalho recebido pelo ciclo.',
  'A entropia de uma parte pode diminuir no congelamento. Para avaliar a segunda lei, inclua também a vizinhança.',
  'A diferença finita de temperaturas gera entropia. O resultado exclui o período de refrigeração e a propulsão.'
 ];
 const casos=tabela.map(([nome,fala,torre,q,tempo,reserva,cop,bateria,pergunta,un,casas,ids],i)=>({i,nome,fala,torre,q,tempo,reserva,cop,bateria,pergunta,un,casas,ids,dica:dicas[i],licao:lições[i]}));
 const f=(n,d=1)=>n.toFixed(d).replace(/(\.\d*?)0+$/,'$1').replace(/\.$/,'').replace('.',',');
 const saldo=(c,m,t)=>L*m-c.q*t;
 const minimo=c=>opcoes.find(m=>saldo(c,m,c.tempo)>=c.reserva);
 function planejar(c,m){
  if(!casos.includes(c)||!opcoes.includes(m))return 'invalido';
  return m<minimo(c)?'pouco':m>minimo(c)?'excesso':'certo'
 }
 function iniciar(i,m){
  const c=casos[i];if(!Number.isInteger(i)||planejar(c,m)!=='certo')return null;
  return {i,m,n:0,ligado:0,resto:0,ativo:false}
 }
 // Uma ativação consome uma janela inteira a partir da próxima amostra.
 function avanca(s,dt,ligar){
  if(!(dt>=0&&Number.isFinite(dt)))return;
  const c=casos[s.i];s.resto+=dt;
  while(s.resto>=.1-1e-9){
   if(10*L*s.m-c.q*(s.n-s.ligado)<10*c.reserva){s.resto=0;break}
   s.n++;s.resto=Math.max(0,s.resto-.1);
   s.ativo=!!ligar&&s.ligado<c.bateria*10;
   if(s.ativo)s.ligado++
  }
 }
 function ler(s){
  const c=casos[s.i],livre=(s.n-s.ligado)/10,uso=s.ligado/10,ganho=(s.n-s.ligado)*c.q/10;
  const e=L*s.m-ganho,p=c.q/c.cop;
  return {livre,uso,tempo:s.n/10,ganho,e,massa:e/L,p,condensador:c.q+p,bateria:c.bateria-uso,ativa:s.ativo,resta:(e-c.reserva)/c.q,perdeu:e<c.reserva}
 }
 function conta(s){
  const c=casos[s.i],d=ler(s),Q=f(d.ganho);
  const [bruto,formula]=[
   [d.ganho,c.q+' × '+f(d.livre)],
   [d.massa,s.m+' − '+Q+' / 334'],
   [d.p,c.q+' / '+f(c.cop)],
   [d.condensador,c.q+' + '+c.q+' / '+f(c.cop)],
   [d.ganho/tf,Q+' / 273,15'],
   [d.ganho*(1/tf-1/ta),Q+' × (1/273,15 − 1/303,15)']
  ][c.i];
  const n=+bruto.toFixed(c.casas),texto=formula+(c.casas===3?' ≈ ':' = ')+f(n,c.casas)+' '+c.un;
  return {n,texto}
 }
 function conferir(s,v){
  const c=casos[s.i],raw=String(v??'').trim().replace(',','.');
  if(!/^\d{1,6}(?:\.\d{1,3})?$/.test(raw))return 'formato';
  if(ler(s).perdeu)return 'reserva';
  return Number(raw)===conta(s).n?'certo':'rever'
 }
 function registro(i,r){
  const c=casos[i];
  if(!c||!r||!Number.isInteger(r.n)||!Number.isInteger(r.ligado)||r.n<1||r.n>1000||r.ligado<0||r.ligado>Math.min(r.n,10*c.bateria)||typeof r.direto!=='boolean'||typeof r.manual!=='boolean'||!Number.isFinite(r.valor))return null;
  const s=iniciar(i,r.m);if(!s)return null;
  s.n=r.n;s.ligado=r.ligado;
  if(conferir(s,r.valor)!=='certo')return null;
  return {m:s.m,n:s.n,ligado:s.ligado,valor:r.valor,direto:r.direto,manual:r.manual}
 }
 function historico(store=()=>localStorage){
  let itens=[],cor=0,local=true;
  const total=()=>itens.filter(Boolean).length;
  const liberado=k=>k===0||k===1&&total()>=3||k===2&&total()===6;
  try{
   const a=JSON.parse(store().getItem(chave)||'{}');
   itens=casos.map((c,i)=>registro(i,a?.itens?.[i]));
   if(liberado(a?.cor))cor=a.cor
  }catch{local=false}
  function salvar(){try{store().setItem(chave,JSON.stringify({itens,cor}));local=true}catch{local=false}}
  function gravar(s,valor,direto,manual){
   const x=registro(s.i,{...s,valor,direto,manual});
   if(!x)return false;
   const a=itens[s.i];
   if(!a)itens[s.i]=x;
   else itens[s.i]={...a,manual:a.manual||x.manual};
   salvar();return true
  }
  function pintar(n){if(!liberado(n))return false;cor=n;salvar();return true}
  function estado(){return {total:total(),local,cor,itens:casos.map((c,i)=>itens[i]?{...itens[i]}:null)}}
  return {estado,pintar,gravar,liberado}
 }
 return {L,tf,ta,opcoes,casos,f,saldo,minimo,planejar,iniciar,avanca,ler,conta,conferir,historico,chave}
})();
if(typeof module==='object'&&module.exports)module.exports=geloAltitude;
