(function(root){
'use strict';
function createPlan(course){
const mod=course.modules;
function task(id,topics,label,anchor){return {id,name:mod[id].name,path:'modulos/'+mod[id].file,topics,label:label||'',anchor:anchor||'',sections:[]};}
function spread(id,heads,count){return Array.from({length:count},(_,i)=>{let start=Math.floor(i*heads.length/count),end=Math.floor((i+1)*heads.length/count),slice=heads.slice(start,end);let t=task(id,slice.map(h=>h.title),`${i+1}/${count}`,slice[0]?.id);t.sections=slice.map(h=>h.id);return t;});}
function formulas(id){let f=course.formulas[id],limit=id==='e1'?100:80;return [0,1].map(i=>{let first=i?limit/2+1:1,last=i?limit:limit/2,card=f.cards.find(x=>x.number===first);if(!card||!card.id)throw Error('Ficha não encontrada: '+id+' '+first);return {id:'form-'+id,name:'Formulário · '+mod[id].name,path:'formulas/'+f.file,topics:[`Fichas ${first} a ${last}: estudar fórmulas, condições de uso e unidades`],label:`${i+1}/2`,anchor:card.id,sections:[]};});}
function thermal(id){let h=mod[id].headings, theory=h.filter(x=>!['h-questoes-reais','h-treino-avalia','h-flashcards','h-glossario','h-resumo','h-fontes'].includes(x.id));let after=h.filter(x=>['h-flashcards','h-glossario','h-resumo','h-fontes'].includes(x.id));let list=spread(id,theory,id==='e1'?6:8);
for(const bank of [{id:'h-questoes-reais',prefix:'Questões reais',max:id==='e1'?80:40},{id:'h-treino-avalia',prefix:'Treino autoral estilo Avalia',max:80}]){for(let start=1;start<=bank.max;start+=20){let t=task(id,[`${bank.prefix}: questões ${start} a ${Math.min(start+19,bank.max)}; resolver e corrigir`],'',(bank.id==='h-questoes-reais'?'cr-':'av-')+id+'-'+String(start).padStart(2,'0'));t.sections=[bank.id];list.push(t);}}
list.push(...spread(id,after,2));return list;}
let spec=[task('00',mod['00'].headings.map(h=>h.title),'Guia completo')];spec[0].sections=mod['00'].headings.map(h=>h.id);
for(const [id,n] of course.specific){let items=id==='e1'||id==='e2'?thermal(id):spread(id,mod[id].headings,n);if(items.length!==n)throw Error('Contagem de '+id);spec.push(...items);if(id==='e1'||id==='e2')spec.push(...formulas(id));}
let sim=mod.sim.headings;spec.push(task('sim',['Simulado objetivo: questões 1 a 40, sem consulta'], 'Simulado 1/2',sim[1].id),task('sim',['Simulado objetivo: questões 41 a 80, sem consulta'], 'Simulado 2/2',sim[1].id),task('rev',mod.rev.headings.map(h=>h.title),'Revisão integrada'));spec[spec.length-1].sections=mod.rev.headings.map(h=>h.id);
let gen=course.general.flatMap(([id,n])=>spread(id,mod[id].headings,n));
let dh=mod.disc.headings;let disc=[task('disc',[dh[0].title,dh[1].title,dh[2].title],'Método e exemplo')];disc[0].sections=dh.slice(0,3).map(h=>h.id);for(let i=1;i<=10;i++){let t=task('disc',[`Estudo de caso ${i}: planejar, redigir e comparar com a resposta-modelo`],`Caso ${i}/10`,dh[3].id);t.sections=[dh[3].id];disc.push(t);}let last=task('disc',[dh[4].title,dh[5].title],'Oficina e autocorreção');last.sections=dh.slice(4).map(h=>h.id);disc.push(last);
const discByDay={2:0,5:11,16:1,17:3,18:7,22:4,23:5,25:2,26:10,32:6,33:9,34:8};
const flex=[];let gi=0,di=0;for(let d=0;d<36;d++){flex.push(gen[gi++]);if(Object.prototype.hasOwnProperty.call(discByDay,d)){flex.push(disc[discByDay[d]]);di++;}else if(d===11)flex.push(task('rev',['Revisar cartões integrados e registrar dúvidas pendentes'],'Revisão'));else if(d===35)flex.push(task('sim',[sim[0].title,'Corrigir as 80 questões e usar o mapa de revisão',sim[2].title],'Correção do simulado'));else flex.push(gen[gi++]);}
if(spec.length!==108||flex.length!==72||gi!==58||di!==12)throw Error(`Distribuição inválida ${spec.length}/${flex.length}/${gi}/${di}`);
const simCorrection=flex.find(t=>t.id==='sim');simCorrection.sections=sim.map(h=>h.id);let days=[],si=0,fi=0;for(let d=0;d<36;d++)days.push([[spec[si++],spec[si++]],[flex[fi++]],[spec[si++],flex[fi++]]]);return days;
}
root.createStudyPlan=createPlan;if(typeof module!=='undefined')module.exports=createPlan;
})(typeof globalThis!=='undefined'?globalThis:this);


