'use strict';
// Campanha paralela de fiscalização fictícia. Não lê alternativas, nem grava notas de E1.
const contratoMerenda=(()=>{
 const chave='orla-cozinha-1',fmt=n=>Number(n.toFixed(6)).toLocaleString('pt-BR');
 const unidades=[
  {nome:'Câmara fria',zona:'Terminal Frigorífico',posto:9,tema:'Refrigeração',icon:'snow',questoes:['Q17','Q23','AV77','AV78'],grupos:[9,3,4],
   sensores:['Calor retirado','Entrada elétrica','Placa do contrato'],un:['kW','kW',''],
   modelo:'A câmara retira calor continuamente. Considere toda a entrada elétrica do conjunto. Só há troca de calor no evaporador e no condensador. Despreze variações de energia cinética e potencial.',
   dica:'COP de refrigeração = taxa de calor retirada ÷ potência elétrica. É uma razão sem unidade. Pelo balanço de energia, a rejeição de calor é a soma das duas taxas.'},
  {nome:'Trocador de placas',zona:'Pavilhão das Águas',posto:8,tema:'Troca de calor',icon:'bolt',questoes:['Q29','AV69','AV74','AV72'],grupos:[8,0,2],
   sensores:['Vazão de água','Entrada fria','Saída aquecida'],un:['kg/s','°C','°C'],
   modelo:'A água líquida recebe calor. Use c = 4,2 kJ/(kg·K) constante. Sem perdas, trabalho de eixo ou variação relevante de pressão, altura e velocidade.',
   dica:'Potência absorvida = vazão em kg/s × c × (saída − entrada). A diferença de temperatura tem o mesmo valor numérico em °C e K. Multiplique a potência em kW pelo tempo em horas para obter kWh.'},
  {nome:'Motobomba',zona:'Elevatória Central',posto:5,tema:'Potência hidráulica',icon:'gauge',questoes:['Q12','AV40','Q10','Q25'],grupos:[5,1,6,7],
   sensores:['Vazão de água','Pressão de sucção','Pressão de recalque'],un:['L/s','kPa','kPa'],
   modelo:'Água incompressível. Pressões manométricas corrigidas para a mesma cota e referência. Considere velocidades iguais nas seções de ensaio. O desenho é ilustrativo.',
   dica:'Potência hidráulica em kW = (pressão de recalque − pressão de sucção) em kPa × vazão em m³/s. Divida L/s por 1.000. A potência elétrica é a hidráulica dividida pelo rendimento global.'}
 ];
 // Dados de ensaio e limites contratuais criados para o jogo. A..F identificam aquisições simultâneas.
 const visitas=[
  ['Portas fechadas','A merenda chega amanhã. A equipe desconfia do consumo da câmara. Confira o desempenho antes de liberar o lote.',[12,4,3.5]],
  ['Primeiro aquecimento','A cozinha vai usar o calor recuperado para aquecer a água da lavagem. Confira a entrega no lado frio.',[2,20,26]],
  ['Pressão em dúvida','A água mal chega à cozinha. A equipe enviou registros do painel da bomba. Investigue a potência entregue à água.',[12,100,450],[2,500,'X']],
  ['Carga de retorno','A câmara voltou da revisão. Verifique o COP e se o condensador consegue dar conta de todo o calor rejeitado.',[14.4,4,3.5]],
  ['Hora do almoço','Como fica o aquecimento com a nova vazão? A cozinha precisa manter o desempenho por meia hora.',[1.5,21,29],[0,2,'Y']],
  ['Teste da rede elétrica','A bomba foi reajustada. O rendimento global do conjunto é 80%. Confira a entrega à água e a demanda elétrica.',[10,110,590]]
 ];
 const arred=n=>Math.round(n*1e6)/1e6;
 function criar(j){
  const i=j%3,ret=j>=3,u=unidades[i],[titulo,texto,dados,desvio]=visitas[j],lote='ABCDEF'[j],campos=[];
  const [a,b,c]=dados;
  function campo(nome,un,n,conta,limite,max=false){
   const v=arred(n);
   campos.push({nome,un,v,conta:conta+' = '+fmt(v)+(un?' '+un:''),limite,max,passa:max?v<=limite:v>=limite,
    regra:nome+(max?' ≤ ':' ≥ ')+fmt(limite)+(un?' '+un:'')})
  }
  if(i===0){
   campo('COP','',a/b,fmt(a)+' ÷ '+fmt(b),c);
   if(ret)campo('Rejeição','kW',a+b,fmt(a)+' + '+fmt(b),18.5,true)
  }else if(i===1){
   const q=a*4.2*(c-b);
   campo('Calor absorvido por segundo','kW',q,fmt(a)+' × 4,2 × ('+c+' − '+b+')',50.4);
   if(ret)campo('Energia em 30 min','kWh',q*.5,fmt(q)+' × 0,5',25.2)
  }else{
   const p=a*(c-b)/1000;
   campo('Potência hidráulica','kW',p,'('+c+' − '+b+') × '+fmt(a/1000),4.5);
   if(ret)campo('Potência elétrica','kW',p/.8,fmt(p)+' ÷ 0,8',6,true)
  }
  function leituras(sincrono){
   return dados.map((n,k)=>{
    const fora=desvio&&!sincrono&&desvio[0]===k;
    return {nome:u.sensores[k],lote:fora?desvio[2]:lote,valor:i===0&&k===2?'COP ≥ '+fmt(n):fmt(fora?desvio[1]:n)+' '+u.un[k]}
   })
  }
  const ok=campos.every(f=>f.passa);
  const desfecho=[
   'A equipe vai revisar o conjunto. Na volta, confira também o calor que precisa sair pelo condensador.',
   'A potência atingiu exatamente a meta. A cozinha pediu um segundo teste com outra vazão.',
   'O conjunto não entregou a potência mínima. Solicite ajuste e volte para conferir o consumo elétrico.',
   'Com a câmara revisada, a rejeição fica dentro da capacidade indicada e o COP atende ao contrato.',
   'A vazão mudou. A diferença de temperatura maior compensou a redução e a energia atingiu o mínimo.',
   'A pressão subiu o suficiente. A entrada elétrica está no limite permitido e a potência útil atende ao mínimo.'
  ][j];
  return {j,i,u,ret,titulo,texto,campos,lote,leituras,desfecho,ok,diverge:!!desvio}
 }
 const casos=visitas.map((_,j)=>criar(j));
 const numero=s=>/^\d{1,5}([,.]\d{1,4})?$/.test(String(s).trim())?Number(String(s).trim().replace(',','.')):null;
 // O primeiro parecer válido e a consulta de ajuda ficam separados das repetições.
 function iniciar(acesso=()=>localStorage){
  let dados=[],local=true;
  try{const bruto=JSON.parse(acesso().getItem(chave)||'[]');if(Array.isArray(bruto))dados=bruto}catch{local=false}
  const ficha=casos.map((c,j)=>{
   const a=dados[j]||{};
   return {sinc:c.diverge&&a.sinc===true,ok:a.ok===true&&(!c.diverge||a.sinc===true),ajuda:a.ajuda===true,erros:Number.isSafeInteger(a.erros)&&a.erros>0?Math.min(9999,a.erros):0}
  });
  const volta=()=>ficha.slice(0,3).every(x=>x.ok);
  if(!volta())for(let j=3;j<6;j++)ficha[j]={sinc:false,ok:false,ajuda:false,erros:0};
  const pode=j=>!!casos[j]&&(j<3||volta());
  function salvar(){try{acesso().setItem(chave,JSON.stringify(ficha));local=true}catch{local=false}}
  function status(){
   const n=ficha.filter(x=>x.ok).length;
   return {local,n,volta:volta(),terminou:n===6,semAjuda:ficha.filter(x=>x.ok&&!x.erros&&!x.ajuda).length,ficha:ficha.map(x=>({...x}))}
  }
  function ajuda(j){if(pode(j)&&!ficha[j].ok){ficha[j].ajuda=true;salvar()}}
  function enviar(j,lidos,decisao,entrada=[]){
   if(!pode(j)||lidos!==7||!['aceitar','pendencia','medir'].includes(decisao))return 'incompleto';
   const c=casos[j],r=ficha[j],repetir=c.diverge&&!r.sinc;
   function erro(m){if(!r.ok){r.erros=Math.min(9999,r.erros+1);salvar()}return m}
   if(repetir){
    if(decisao!=='medir')return erro('lotes');
    r.sinc=true;salvar();return 'sincronizado'
   }
   if(decisao==='medir')return erro('mesmo');
   const valores=c.campos.map((_,k)=>numero(entrada[k]));
   if(valores.includes(null))return 'numero';
   if(c.campos.some((a,k)=>a.v!==valores[k]))return erro('conta');
   if((decisao==='aceitar')!==c.ok)return erro('limite');
   r.ok=true;salvar();return 'concluido'
  }
  return {pode,ajuda,status,enviar}
 }
 return {chave,unidades,casos,iniciar,fmt,numero}
})();
if(typeof module==='object'&&module.exports)module.exports=contratoMerenda;
