'use strict';
// Ocorrências de treino. Energia retirada positiva, armazenada nos três circuitos independentes.
// A animação representa uma instalação fictícia, sem parâmetros de operação de máquinas reais.
const balanco33=(()=>{
 const nomes=['A','B','C'];
 const turnos=[
  {id:'AV13',nome:'Ar sob pressão',local:'Avenida da Praia',x:0,z:-150,inicio:[2.55,172],bomba:18,
   relato:'A bancada de gases travou. Traga os três reservatórios de volta a 300 K.',
   lei:'Q retirado = m cᵥ (Tᵢ − 300 K)',
   dados:'Ar ideal em tanques rígidos e fechados. Cada um tem 2 kg de ar com cᵥ constante de 0,75 kJ/(kg·K). Sem trabalho nem outras trocas.',
   regra:'Resfrie até 300 K. Use 2 kg e cᵥ = 0,75 kJ/(kg·K).',
   motivo:'A energia interna diminui. A dose é o módulo dessa variação.',
   medidas:[336,348,324],rotulo:t=>t+' K',energia:t=>2*.75*(t-300),conta:t=>'2 × 0,75 × ('+t+' − 300)'},
  {id:'AV77',nome:'Câmara fria',local:'Distrito Central',x:-100,z:-50,inicio:[2.55,268],bomba:16,
   relato:'Três condensadores encheram os acumuladores térmicos. Retire a energia de quatro segundos de operação.',
   lei:'Q rejeitado = (Q̇ frio + Ẇ) × Δt',
   dados:'Refrigeradores em regime permanente por 4 s. Cada acumulador recebeu todo o calor do seu condensador. Sem perdas ou outras trocas. Máquinas já desligadas.',
   regra:'Some a potência frigorífica à do compressor. Foram 4 s.',
   motivo:'A energia rejeitada inclui a retirada do lado frio e o trabalho de entrada. Um kW equivale a um kJ/s.',
   medidas:[[12,4],[6,2],[9,3]],rotulo:([q,w])=>q+' + '+w+' kW',energia:([q,w])=>(q+w)*4,conta:([q,w])=>'('+q+' + '+w+') × 4'},
  {id:'AV74',nome:'Incrustação',local:'Parque Industrial',x:-300,z:-150,inicio:[-97.45,255],bomba:15,
   relato:'Depósitos mudaram a troca de calor. Remova a energia acumulada durante um ensaio de dois segundos.',
   lei:'Q (kJ) = U A ΔTₘ Δt / 1.000',
   dados:'Três trocadores, cada um com 5 m² e diferença média de 10 K, em regime permanente por 2 s. Cada acumulador reteve todo o calor transferido. Ensaio encerrado.',
   regra:'U em W/(m²·K), área 5 m², diferença média 10 K por 2 s.',
   motivo:'U vezes a área e a diferença média dá watts. Multiplique pelo tempo para obter joules e divida por 1.000 para converter em kJ.',
   medidas:[300,600,450],rotulo:u=>'U = '+u,energia:u=>u*5*10*2/1000,conta:u=>u+' × 5 × 10 × 2 / 1.000'}
 ];
 function iniciar(i){
  const t=turnos[i],cargas=t.medidas.map(t.energia),resta=cargas.slice(),doses=cargas.slice().sort((a,b)=>a-b);
  return {i,t,cargas,resta,doses,usada:0,acerto:0,erro:0,recusada:-1,fim:false,concluidos:0}
 }
 // Cada parcela de jato chega após o tempo de voo. Só o controlador do circuito
 // com a dose correta abre a válvula. Um acerto parcial preserva o saldo em kJ.
 function aplicar(s,k,dose,dt){
  if(s.fim||!Number.isFinite(dt)||dt<=0||!s.doses.includes(dose))return '';
  s.usada+=dt;
  if(!Number.isInteger(k)||!s.resta[k]){s.recusada=-1;return 'fora'}
  if(s.cargas[k]!==dose){
   if(s.recusada!==k){s.erro++;s.recusada=k}
   return 'rever'
  }
  s.recusada=-1;
  const q=Math.min(s.resta[k],dt*s.t.bomba);
  s.resta[k]-=q;s.acerto+=q/s.t.bomba;
  if(s.resta[k]>1e-8)return 'resfriar';
  s.resta[k]=0;s.concluidos++;s.fim=s.concluidos===3;
  return s.fim?'fim':'pronto'
 }
 const precisao=s=>s.usada?Math.min(100,Math.round(s.acerto/s.usada*100)):0;
 const pontos=s=>!s.fim?0:s.erro===0&&precisao(s)>=90?3:precisao(s)>=65?2:1;
 // O canhão usa azimute positivo à esquerda. Pivô 2,87 m e 1,03 m até a boca.
 const g=9.81,v=26,distancia=14,plano=distancia-.58,l=1.03,y0=2.87;
 function voo(az,alt){
  const sa=Math.sin(az),ca=Math.cos(az),sb=Math.sin(alt),cb=Math.cos(alt);
  const tempo=(plano/(ca*cb)-l)/v;
  const ponto=t=>({x:-sa*cb*(l+v*t),y:y0+sb*(l+v*t)-g*t*t*.5,z:plano-ca*cb*(l+v*t)});
  const p=ponto(tempo),k=[-4,0,4].findIndex(x=>Math.abs(x-p.x)<=1.30+1e-8&&Math.abs(p.y-2.85)<=1.30+1e-8);
  return {az,alt,tempo,ponto,p,k}
 }
 function mirar(x,y){
  const az=Math.atan2(-Math.max(-6.4,Math.min(6.4,x)),plano);
  let a=-.22,b=.68;
  for(let i=0;i<34;i++){
   const h=(a+b)/2;
   if(voo(az,h).p.y<y)a=h;else b=h
  }
  return voo(az,(a+b)/2)
 }
 return {turnos,nomes,iniciar,aplicar,precisao,pontos,voo,mirar,distancia}
})();
