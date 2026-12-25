'use strict';
// Segunda decisão, voluntária e formativa. Não participa de provas, notas, selos ou sequências.
const chamadoE1=(()=>{
 const dados={...radioBase,...radioAV,...radioCR},chave='orla-radio-E1-1',entregues=new Set();
 let seguro=true;
 try{const ids=JSON.parse(localStorage.getItem(chave));if(Array.isArray(ids))for(const id of ids)if(Object.hasOwn(dados,id))entregues.add(id)}catch{seguro=false}
 function guardar(id){
  entregues.add(id);
  try{localStorage.setItem(chave,JSON.stringify([...entregues]));seguro=true}catch{seguro=false}
 }
 const onda=()=>'<span aria-hidden="true" class="ofOnda">'+[4,10,6,20,12,22,8,13,5,16,12,6,9].map((h,k)=>'<i style="height:'+h+'px;animation-delay:-'+(k%5)*.15+'s"></i>').join('')+'</span>';
 function mostrar(el,q,proxima=null){
  const item=dados[q.id],ordem=Math.random()<.5?[2,1]:[1,2];
  let fim=false;
  el.innerHTML='<div class="ofChTopo">'+onda()+'<span>Rádio · '+q.posto.nome+'</span><small>Autoral · sem nota</small></div>'+
   '<p>'+item[0]+'</p><div class="ofResposta">'+ordem.map((i,j)=>'<button class="rrEscolha"><b>'+(j?'B':'A')+'</b><span>'+item[i]+'</span></button>').join('')+'</div>'+
   '<div class="rrComentario" role="status" hidden></div><small class="rrAviso" '+(seguro?'hidden':'')+'>Os registros de rádio valem apenas nesta sessão.</small>';
  const btns=el.querySelectorAll('button'),nota=el.querySelector('.rrComentario');
  btns.forEach((b,k)=>b.onclick=()=>{
   if(fim)return;
   const ok=ordem[k]===1;fim=true;guardar(q.id);
   btns.forEach((n,j)=>{n.disabled=true;n.classList.toggle('rrCerto',ordem[j]===1);n.classList.toggle('rrFalha',n===b&&!ok)});
   nota.hidden=false;
   nota.innerHTML='<b>'+(ok?'Orientação confirmada':'Reveja a orientação')+'</b> '+item[3]+(proxima?'<button type="button" class="primary">Próxima chamada →</button>':'');
   if(proxima)nota.querySelector('button').onclick=proxima;
   el.querySelector('.rrAviso').hidden=seguro;
   bip(ok);
  });
 }
 return {dados,mostrar,enviado:q=>entregues.has(q.id)};
})();

