'use strict';
// Galpão 06. Gás ideal monoatômico fechado, nR = 1 kJ/K. p absoluta em kPa, V em m³.
// Cada estado da malha usa o algarismo das dezenas para V e o das unidades para p/100.
const motorPulso=(()=>{
 const chave='orla-galpao06-1',fmt=n=>n.toLocaleString('pt-BR',{maximumFractionDigits:2});
 const teclas={C:'↑',D:'→',B:'↓',E:'←'};
 const botao={C:'Elevar pressão',B:'Baixar pressão',D:'Expandir',E:'Comprimir'};
 const campos={
  w:['Trabalho do gás','kJ'],q:['Calor líquido recebido','kJ'],u:['Variação de U','kJ'],
  t:['Temperatura final','K'],razao:['T final / T inicial','×'],uf:['U final','kJ'],
  ganho:['Calor total absorvido','kJ'],perda:['Calor rejeitado em módulo','kJ'],eta:['Rendimento · uma decimal','%']
 };
 const dados=[
  ['Primeiro impulso',12,32,'DD','w','Q08 Q01','Mova a fronteira vedada até 3 m³ sem variar a pressão.','Cada avanço varre 1 m³. Multiplique a pressão pela variação total de volume.'],
  ['Trava de aço',21,23,'CC','q','AV34','Trave o êmbolo e leve a pressão até 300 kPa.','A trava mantém o volume. Toda a energia recebida por calor aumenta U.'],
  ['Marcha a ré',32,12,'EE','u w','AV29 CR29','Comprima a 200 kPa até 1 m³. A camisa retira calor.','A compressão reduz V. O gás recebe trabalho e esfria neste processo.'],
  ['Sensor às cegas',11,22,'CD','t','AV19 CR19 AV21 CR21 Q06','Ajuste 2 m³ e 200 kPa. Recupere a leitura do termômetro.','Conhecendo p e V, divida o produto por nR para achar T absoluta.'],
  ['Termômetro a gás',31,33,'CC','razao u','AV24 AV13 CR13','Mantenha o pistão a 3 m³. Triplique a pressão absoluta.','Com V fixo, T é proporcional a p. Use a diferença de temperaturas para calcular ΔU.'],
  ['Rota alta',11,33,'CCDD','w u','AV02 CR02 Q07','Chegue a 3 m³ e 300 kPa fazendo o maior trabalho possível.','O avanço rende mais na pressão mais alta. A variação de U só depende dos extremos.',600],
  ['Rota baixa',11,33,'DDCC','w q','Q13 AV02 CR02','Repita os extremos da rota alta, agora fazendo o menor trabalho possível.','Avance com a pressão mais baixa. Calor e trabalho dependem do caminho.',200],
  ['Energia de volta',31,13,'EECC','q uf','AV28 CR28','Termine a 1 m³ e 300 kPa com o menor trabalho de compressão em módulo. Use U inicial = 450 kJ.','Comprima na menor pressão. Os produtos pV nos extremos coincidem. U final é U inicial mais ΔU.',-200],
  ['Volta motora',11,11,'CDBE','w','Q09','Feche uma volta em sentido horário, produzindo trabalho.','Suba no gráfico antes de avançar. O trabalho líquido é a área orientada do ciclo.',100],
  ['Volta inversa',22,22,'DCEB','w q','Q09 Q13','Feche uma volta anti-horária que consuma trabalho.','Avance na pressão menor e volte na maior. Em um ciclo, ΔU = 0.',-100],
  ['Força máxima',11,11,'CCDDBBEE','ganho eta','Q15 AV42 CR42','Em uma volta, extraia o maior trabalho líquido possível.','Contorne a borda em sentido horário. Some apenas as entradas de calor no denominador.',400],
  ['Linha de corte',11,11,'CCDBDBEE','perda eta','Q15 AV42 CR42 Q09','Vença a final. Maximize o trabalho em uma volta sem passar de 600 K.','O canto superior direito ultrapassa o limite. Recorte esse canto e mantenha o sentido horário.',300,600]
 ];
 function estado(n){
  const v=Math.floor(n/10),p=n%10*100,t=p*v;
  return {n,v,p,t,u:1.5*t}
 }
 const contratos=dados.map(([titulo,a,b,rota,alvos,refs,texto,pista,w,max=900],i)=>({
  i,titulo,a:estado(a),b:estado(b),rota,passos:rota.length,alvos:alvos.split(' '),refs:refs.split(' '),texto,pista,w,max
 }));
 const livre={i:12,titulo:'Bancada livre',a:estado(22),passos:24,max:900,refs:[]};
 function mover(a,d){
  if(!Object.hasOwn(teclas,d))return null;
  const n=a.n+({C:1,B:-1,D:10,E:-10})[d],b=estado(n);
  if(b.p<100||b.p>300||b.v<1||b.v>3)return null;
  const w=a.p*(b.v-a.v),u=b.u-a.u;
  return {d,a,b,w,u,q:u+w}
 }
 function medir(c,rota){
  const trecho=[];let fim=c.a,w=0,ganho=0,perda=0;
  if(typeof rota!=='string'||rota.length>c.passos)return null;
  for(const d of rota){
   const s=mover(fim,d);if(!s||s.b.t>c.max)return null;
   trecho.push(s);fim=s.b;w+=s.w;ganho+=Math.max(0,s.q);perda+=Math.max(0,-s.q)
  }
  const q=ganho-perda,u=fim.u-c.a.u,ciclo=fim.n===c.a.n,eta=ciclo&&w>0?Math.round(w*1000/ganho)/10:null;
  return {fim,trecho,w,ganho,perda,q,u,eta,uf:fim.u,t:fim.t,razao:fim.t/c.a.t,ciclo}
 }
 function julgar(c,rota){
  const m=medir(c,rota);
  if(!m||c===livre||rota.length<c.passos)return 'incompleta';
  if(m.fim.n!==c.b.n)return 'destino';
  if(c.w!==undefined&&m.w!==c.w)return c.a.n===c.b.n&&m.w*c.w<0?'sentido':'trabalho';
  return 'pronta'
 }
 function numero(x){
  const s=String(x).trim().replace('−','-').replace(',','.');
  return /^[-+]?\d{1,7}(\.\d{1,4})?$/.test(s)?Number(s):null
 }
 function iniciar(acesso=()=>localStorage){
  let raw=[],local=true;
  try{const x=JSON.parse(acesso().getItem(chave)||'[]');if(Array.isArray(x))raw=x}catch{local=false}
  const ficha=contratos.map((c,i)=>{
   const a=raw[i]||{};
   return {rota:julgar(c,a.rota)==='pronta'?a.rota:'',dica:a.dica===true,erros:Number.isInteger(a.erros)&&a.erros>0?Math.min(a.erros,9999):0}
  });
  function salvar(){try{acesso().setItem(chave,JSON.stringify(ficha));local=true}catch{local=false}}
  const n=()=>ficha.filter(a=>a.rota).length;
  function dica(i){const a=ficha[i];if(a&&!a.rota){a.dica=true;salvar()}}
  function enviar(i,rota,vetor){
   const c=contratos[i],a=ficha[i];
   if(!c||julgar(c,rota)!=='pronta'||!Array.isArray(vetor)||vetor.length!==c.alvos.length)return 'rota';
   const m=medir(c,rota),val=vetor.map(numero);
   if(val.includes(null))return 'numero';
   if(c.alvos.some((k,j)=>val[j]!==m[k])){
    if(!a.rota){a.erros=Math.min(9999,a.erros+1);salvar()}
    return 'conta'
   }
   if(!a.rota){a.rota=rota;salvar()}return 'ok'
  }
  return {dica,enviar,status:()=>({n:n(),local,ficha:ficha.map(a=>({...a})),proximo:Math.max(0,ficha.findIndex(a=>!a.rota))})}
 }
 return {contratos,livre,estado,mover,medir,julgar,numero,iniciar,teclas,botao,campos,fmt,chave}
})();
if(typeof module==='object'&&module.exports)module.exports=motorPulso;
