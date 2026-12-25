'use strict';
// A escala afeta somente a imagem da cidade. A interface continua em pixels
// de tela e a escolha não interfere na física, no relógio nem nas missões.
const qualidadeOrla=(()=>{
 const modos=['Automática','Alta','Desempenho'],chave='orla-qualidade';
 const escalas=[1,.87,.74];
 let modo=0,nivel=0,tempo=0,quadros=0,lentas=0,rapidas=0,espera=0;
 try{
  const salvo=localStorage.getItem(chave);
  if(salvo==='alta')modo=1;
  if(salvo==='desempenho')modo=2;
 }catch{}
 function nome(){return modos[modo]}
 function escala(){return modo===0?escalas[nivel]:modo===1?1:escalas[2]}
 function limpar(){
  tempo=quadros=lentas=rapidas=0;
 }
 function trocar(){
  if(eco)return nome();
  modo=(modo+1)%modos.length;
  try{localStorage.setItem(chave,['auto','alta','desempenho'][modo])}catch{}
  limpar();espera=0;nivel=0;
  resize(true);
  return nome();
 }
 function amostra(ms){
  // Uma pausa encerra a série. O nível e o tempo de estabilização são mantidos.
  if(eco||modo!==0||!Number.isFinite(ms)||ms<=0||ms>1000){limpar();return}
  // Limita a influência de uma compilação de shader ou de uma pausa no sistema.
  const intervalo=Math.min(ms,100);
  if(espera>0){espera-=intervalo;return}
  tempo+=intervalo;quadros++;
  if(tempo<1000)return;
  const media=tempo/quadros;
  tempo=quadros=0;
  lentas=media>32?lentas+1:0;
  rapidas=media<21?rapidas+1:0;
  if(lentas>=2&&nivel<2)nivel++;
  else if(rapidas>=8&&nivel>0)nivel--;
  else return;
  limpar();espera=4000;
  resize(true);
 }
 return {amostra,trocar,nome,escala};
})();
