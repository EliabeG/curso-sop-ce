'use strict';
// Roteiro editorial da campanha. O histórico antigo de respostas e os selos comuns não são importados.
const modeloLuz=(()=>{
 const rota=Object.freeze(['Q07','AV19','AV41','Q12','AV69','AV65','Q17','AV38','AV06','Q27']);
 const chave='orla-mare-luz-1';
 function criar(armazenamento){
  let n=0,tarefa='',emCurso=false,local=true;
  try{
   const v=JSON.parse(armazenamento().getItem(chave)||'null');
   if(Array.isArray(v?.feitos)&&v.feitos.length<=rota.length&&v.feitos.every((id,i)=>id===rota[i])){
    n=v.feitos.length;
    if(n<rota.length){
     tarefa=['ajuste','questao'].includes(v.tarefa)?v.tarefa:'';
     emCurso=v.emCurso===true
    }
   }
  }catch{local=false}
  function salvar(){
   try{armazenamento().setItem(chave,JSON.stringify({feitos:rota.slice(0,n),tarefa,emCurso}));local=true}
   catch{local=false}
  }
  const leitura=()=>({n,tarefa,emCurso,local,alvo:rota[n]||null,pronto:n===rota.length});
  const vale=id=>emCurso&&id===rota[n];
  function aceitar(id,bloqueio=false){
   if(bloqueio||id!==rota[n]||n>=rota.length)return false;
   emCurso=true;salvar();return true
  }
  function registrar(id,t,acerto,bloqueio=false){
   if(bloqueio||!vale(id)||!['ajuste','questao'].includes(t))return null;
   const fim=acerto===true&&!!tarefa&&t!==tarefa;
   if(fim){n++;tarefa='';emCurso=false;salvar()}
   else if(acerto===true&&t!==tarefa){tarefa=t;salvar()}
   return {...leitura(),fim}
  }
  return {leitura,aceitar,registrar,vale,pausar(){emCurso=false;salvar()}}
 }
 return {criar,rota,chave}
})();
const progressoLuz=modeloLuz.criar(()=>localStorage);
if(typeof module!=='undefined'&&module.exports)module.exports=modeloLuz;

