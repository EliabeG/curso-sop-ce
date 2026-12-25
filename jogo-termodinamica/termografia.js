'use strict';
// OR-I01 a OR-I03. Unidades SI, área em m² e temperaturas em °C.
// Módulos independentes, superfícies idealizadas em gabinete abrigado.
const balancoPier=(()=>{
 const ambiente=30,duracao=6;
 const dados=[
  {nome:'Luzes do recife',cor:'#56f8e5',z:-92,letra:'P',unidade:'W',rotulo:'Potência',quantidade:'potência',titulo:'Qual canal consome mais do que deveria?',
   radio:'O controlador das luzes está em sobrecarga. Descubra qual canal voltou da manutenção com potência excessiva.',
   fixo:'A ventilação está normal. O único defeito é uma potência acima da placa.',
   expressao:'P = G × (T − 30)',decisao:'Restaurar potência de placa',falha:'O comando do canal fornecia potência em excesso.',efeito:'O recife voltou a acender.',
   // P nominal, G nominal, potência dissipada, capacidade térmica.
   linhas:[[120,6,120,12],[120,10,240,20],[120,4,120,8]]},
  {nome:'Bombas da enseada',cor:'#ffae72',z:-119,letra:'G',unidade:'W/K',rotulo:'Condutância',quantidade:'condutância',titulo:'Qual duto perdeu ventilação?',
   radio:'As bombas estão na potência de placa. Uma grelha obstruída está reduzindo a retirada de calor.',
   fixo:'A potência dissipada é conhecida. Somente uma condutância térmica G caiu.',
   expressao:'G = P ÷ (T − 30)',decisao:'Desobstruir a grelha',falha:'A grelha obstruída reduziu a troca de calor com o ar.',efeito:'As bombas voltaram a circular a água.',
   // P, G nominal, G efetivo, C
   linhas:[[240,12,6,24],[120,8,8,16],[420,12,12,24]]},
  {nome:'Asas da maré',cor:'#ff93cf',z:-64,letra:'A',unidade:'m²',rotulo:'Área ativa',quantidade:'área',titulo:'Qual dissipador perdeu área ativa?',
   radio:'Um painel de aletas se soltou durante o transporte. Localize a placa que precisa de reposição.',
   fixo:'A potência é conhecida e h vale 20 W/(m²·K) nos três canais. Apenas uma área foi reduzida.',
   expressao:'A = P ÷ [h × (T − 30)]',decisao:'Repor painel de aletas',falha:'A área efetiva havia caído devido à perda de aletas.',efeito:'O espetáculo das marés pode começar.',
   // P, A nominal, A efetiva, C
   h:20,linhas:[[640,.8,.8,32],[240,.6,.6,24],[480,.8,.4,32]]}
 ];
 function canal(indice,pos,rodada=0){
  const e=dados[indice],j=(pos+rodada)%3,[w,b,c,C]=e.linhas[j],p=indice===0?c:w;
  const ref=indice===0?w:b,fator=e.h||1,G=(indice===0?b:c)*fator,normal=b*fator;
  return {p,G,C,ref,real:c,ruim:c!==ref,normal,potencia:w,t0:ambiente+p/G,tf:ambiente+w/normal};
 }
 function temperatura(r,t){
  return r.tf+(r.t0-r.tf)*Math.exp(-r.normal*Math.max(t,0)/r.C);
 }
 function inferir(i,r){
  const d=r.t0-ambiente;
  return i===0?r.G*d:r.p/((dados[i].h||1)*d);
 }
 function resposta(r,t){
  const atual=temperatura(r,t),armazenada=r.C*(atual-r.t0),entrada=r.potencia*t;
  return {atual,entrada,armazenada,cedida:entrada-armazenada};
 }
 return {dados,ambiente,duracao,canal,temperatura,inferir,resposta};
})();
if(typeof module!=='undefined'&&module.exports)module.exports=balancoPier;
