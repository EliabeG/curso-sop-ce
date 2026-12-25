'use strict';
// O roteiro guarda paradas concluídas. Pontuação e tentativas pertencem ao Plantão.
const roteiro25=(()=>{
 const chave='orla-roteiros-e1-1',perfis={base:'Fundamentos',avalia:'Estilo Avalia',provas:'Provas anteriores',revisao:'Rever erros',aberta:'Sem nota'};
 function criar(foto,storage=()=>localStorage){
  let viagem=null,conquistas={},local=true;
  const aceito=(p,q)=>q&&(p==='aberta'?!q.vale:q.vale&&(p==='revisao'||q.base===({base:'Q',avalia:'AV',provas:'CR'})[p]));
  const realizado=q=>q.cal&&(q.vale?q.c>0:q.lido);
  function validar(r,banco){
   if(!r||typeof r.perfil!=='string'||!Object.hasOwn(perfis,r.perfil)||!Array.isArray(r.ids)||!r.ids.length||r.ids.length>3||!Number.isInteger(r.feitas)||r.feitas<0||r.feitas>r.ids.length)return null;
   const postos=new Set();
   for(const [j,id] of r.ids.entries()){
    const q=banco.find(t=>t.id===id);
    if(!aceito(r.perfil,q)||postos.has(q.posto.i)||j<r.feitas&&!realizado(q))return null;
    postos.add(q.posto.i)
   }
   return {ids:[...r.ids],perfil:r.perfil,feitas:r.feitas}
  }
  try{
   const d=JSON.parse(storage().getItem(chave)||'null'),b=foto();
   viagem=validar(d?.viagem,b);
   for(const p of Object.keys(perfis)){
    const v=validar(d?.conquistas?.[p],b);
    if(v&&v.perfil===p&&v.feitas===v.ids.length)conquistas[p]=v
   }
  }catch{local=false}
  function guardar(){
   try{storage().setItem(chave,JSON.stringify({viagem,conquistas}));local=true}catch{local=false}
  }
  function iniciar(ids,perfil){
   if(!Array.isArray(ids)||!ids.length||typeof perfil!=='string'||!Object.hasOwn(perfis,perfil))return false;
   const banco=foto(),v=validar({ids,perfil,feitas:0},banco);
   if(!v||ids.some(id=>{const q=banco.find(t=>t.id===id);return q.reservada||perfil==='revisao'&&!q.erro}))return false;
   viagem=v;guardar();return true
  }
  function atual(){return viagem?.ids[viagem.feitas]||null}
  function confirmar(id){
   if(!id||id!==atual())return false;
   const q=foto().find(x=>x.id===id);
   if(!q||q.reservada||!realizado(q)||q.vale&&q.erro)return false;
   viagem.feitas++;
   if(!atual()&&(!conquistas[viagem.perfil]||conquistas[viagem.perfil].feitas<viagem.feitas))conquistas[viagem.perfil]=viagem;
   guardar();return true
  }
  function estado(){
   return {viagem:viagem?{...viagem,ids:[...viagem.ids]}:null,local,alvo:atual(),perfis:Object.keys(conquistas),
    premio:Object.values(conquistas).some(r=>r.feitas===3)}
  }
  return {iniciar,confirmar,estado,atual}
 }
 let instancia;
 const dados=()=>instancia||(instancia=criar(()=>plantao.fotoAtlas().itens));
 return {criar,perfis,chave,dados}
})();
if(typeof module==='object'&&module.exports)module.exports=roteiro25;
