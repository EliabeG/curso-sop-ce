'use strict';
// Experimentos complementares. Os dados documentais continuam em banco-e1.js.
// Todas as pressões na equação de estado são absolutas. O pistão tem escala própria em cada caso.
const gases32=(()=>{
 const n=(x,d=2)=>x.toLocaleString('pt-BR',{minimumFractionDigits:d,maximumFractionDigits:d});
 function ensaio(id){
  const caso=(sensores,controle,un,min,max,padrao,passo,lei,medir)=>({sensores,controle,un,min,max,padrao,passo,lei,medir});
  const dado=(valor,texto,volume=.7,velocidade=1,termico=0,quantidade=1)=>({valor,texto,volume,velocidade,termico,quantidade});
  const p=x=>n(x,1)+' kPa';
  switch(id){
   case 'Q02':return caso(['Atmosfera|100 kPa','Manômetro|+200 kPa'],'Pressão manométrica','kPa',-80,400,200,10,
    'p abs = p atm + p man. A atmosfera local fica em 100 kPa. O zero do manômetro corresponde à atmosfera.',
    x=>dado(x+100,p(x+100)));
   case 'Q06':case 'AV19':case 'CR19':{
    const [qtd,t,v,r,un]=id==='Q06'?[1,300,.861,.287,'m³']:id==='AV19'?[2,300,49.2,.082,'L']:[3,330,85.4,.082,'L'];
    const ar=id==='Q06';
    return caso([(ar?'Massa':'Quantidade')+'|'+qtd+(ar?' kg':' mol'),'Volume|'+n(v,ar?3:1)+' '+un,'Termômetro|'+t+' K'],
      'Temperatura','K',150,600,t,10,ar?'p = mRT/V. Com m e V fixos, dobrar T dobra p. Cada kJ/m³ equivale a 1 kPa.':
       'p = nRT/V. Mantenha n e V fixos. Use R em atm·L/(mol·K) com volume em litros.',
      x=>{const y=qtd*r*x/v;return dado(y,ar?p(y):n(y,4)+' atm',.7,Math.sqrt(x/t),(x-t)/300,ar?1:qtd/3)})
   }
   case 'AV18':case 'AV24':{
    const rig=id==='AV18',fim=rig?450:360;
    return caso([rig?'Pressão inicial|200 kPa':'Massa e volume|Constantes','Início|300 K','Fim|'+fim+' K'],'Temperatura final','K',150,600,fim,10,
      'p₂/p₁ = T₂/T₁. Com massa e volume fixos, compare temperaturas em kelvin.'+(rig?' O pistão está travado.':' O aumento percentual é (p₂/p₁ − 1) × 100%.'),
      x=>{const y=(rig?200:1)*x/300;return dado(y,rig?p(y):'p₂/p₁ = '+n(y),.7,Math.sqrt(x/300),(x-300)/300)})
   }
   case 'AV58':return caso(['Pressão inicial|100 kPa','Volume inicial|0,20 m³','Volume final|0,050 m³'],'Volume final','m³',.05,.2,.05,.005,
    'p₂ = p₁V₁/V₂. Com temperatura e massa fixas, o produto pV permanece constante.',
    x=>dado(20/x,p(20/x),x/.2));
   case 'AV25':case 'CR25':return caso(['Quantidade|Fixa','Pressão|Duplica','Volume|Aumenta 50%'],'Razão V₂/V₁','',.5,2,1.5,.05,
    'T₂/T₁ = (p₂/p₁)(V₂/V₁). Aqui p₂/p₁ = 2. Para achar o aumento, desconte o valor inicial.',
    x=>dado(2*x,'T₂/T₁ = '+n(2*x),x/2,Math.sqrt(2*x),(2*x-1)/3));
   case 'CR18':return caso(['Quantidade|Fixa','Início|300 K','Fim|1.200 K'],'Temperatura final','K',300,1500,1200,30,
    '(p₂V₂)/(p₁V₁) = T₂/T₁. Só o produto é determinado. O desenho mostra uma hipótese com volume fixo. Triplicar ambos exigiria produto 9 vezes maior.',
    x=>dado(x/300,'pV × '+n(x/300),.7,Math.sqrt(x/300),(x-300)/1200));
  }
 }
 // Alvos editoriais, sem alterar a nota, os selos ou o estado de prova.
 const alvos={
  Q02:[-50,'Faça o visor marcar 50 kPa absolutos.','Uma leitura manométrica negativa ainda pode dar pressão absoluta positiva.'],
  Q06:[450,'Ajuste a pressão para 150 kPa.','A pressão e a temperatura aumentaram 50% em relação à questão.'],
  AV19:[600,'Dobre a pressão até 2 atm.','Dobrar a temperatura em kelvin dobrou a pressão.'],
  CR19:[320,'Ache a maior temperatura disponível com pressão abaixo de 0,94 atm.','A 320 K são cerca de 0,922 atm. A 330 K já passa do limite.'],
  AV18:[150,'Reduza a pressão para metade dos 200 kPa iniciais.','A 150 K a pressão é 100 kPa. A massa e o volume continuam iguais.'],
  AV24:[450,'Eleve a pressão em 50% sobre a inicial.','O fator 1,50 significa aumento de 50%.'],
  AV25:[1,'Mantenha a pressão duplicada e obtenha aumento de 100% em T.','Se o volume volta ao inicial, a pressão em dobro já produz o dobro de T.'],
  CR25:[.5,'Com a pressão duplicada, volte à temperatura inicial.','Metade do volume compensa a pressão em dobro.'],
  AV58:[.1,'Comprima o ar até 200 kPa.','Com metade do volume inicial, a pressão dobra.'],
  CR18:[900,'Faça o produto pV triplicar.','A 900 K o produto triplica, sem exigir que os dois fatores tripliquem.']
 };
 function instalar(q,doc,ret){
  const c=ensaio(q.id);
  if(!c)return;
  const destino=ret?.querySelector('p:not(:first-child)')||ret?.firstElementChild||doc;
  const temp=q.id.endsWith('25'),prod=q.id==='CR18',razao=temp||q.id==='AV24';
  const inicio={volume:q.id==='AV58'?1:temp?.5:.7,velocidade:1,quantidade:1,termico:0,ponteiro:null,mostrador:temp?'T₂ / T₁ ?':prod?'pV ?':razao?'p₂ / p₁ ?':'p abs ?'};
  const d=tanque31.cilindro(destino,!!ret,inicio),box=d.area.parentElement;
  box.querySelector('.etiqueta31').textContent=ret?'BANCADA · '+q.id:'INSPEÇÃO · '+q.id;
  const rod=document.createElement('div');rod.className='gas32';
  box.append(rod);
  if(!ret){
   const lidos=new Set();
   rod.innerHTML='<div class="dados32"></div><div role="status"></div>';
   const status=rod.lastChild;
   status.textContent='Confira os sensores antes de calcular. Esquema inicial sem escala.';
   c.sensores.forEach((s,i)=>{
    const [nome,val]=s.split('|'),bot=document.createElement('button');
    bot.type='button';bot.textContent=nome;bot.setAttribute('aria-pressed','false');
    bot.onclick=()=>{
     lidos.add(i);bot.textContent=val;bot.setAttribute('aria-label',nome+' · '+val);bot.setAttribute('aria-pressed','true');
     status.textContent=lidos.size+' de '+c.sensores.length+' · '+nome+' — '+val+(lidos.size===c.sensores.length?'. Confira as unidades.':'');
     if(!muted)bip(lidos.size===c.sensores.length)
    };
    rod.firstChild.append(bot)
   })
  }else{
   rod.innerHTML='<div class="estado32"><span id="tipo32"></span><output id="leitura32" for="controle32"></output></div><div class="trilho32"><label for="controle32">'+c.controle+' <b id="valor32"></b></label><input type="range" id="controle32"><button type="button" id="repor32">Restaurar</button></div><div>'+c.lei+'</div><div class="extra32"><div><b>Missão extra · sem nota</b><div id="meta32"></div></div><button type="button" id="testar32">Testar</button></div><div id="pista32" role="status"></div>';
   const reg=$('controle32'),[alvo,meta,explica]=alvos[q.id];
   $('meta32').textContent=meta;
   $('testar32').onclick=()=>{
    const x=Number(reg.value),ok=Math.abs(x-alvo)<1e-7;
    $('pista32').textContent=ok?'Alvo atingido. '+explica:(x<alvo?'Aumente':'Reduza')+' o valor do controle e teste de novo.';
    $('pista32').setAttribute('data-ok',String(ok));
    if(!muted)bip(ok)
   };
   Object.assign(reg,{min:c.min,max:c.max,step:c.passo,value:c.padrao});
   function ajustar(){
    const x=Number(reg.value),y=c.medir(x),a=c.medir(c.min).valor,b=c.medir(c.max).valor;
    $('pista32').textContent='';
    const base=Math.abs(x-c.padrao)<1e-7;
    const varia=temp||q.id==='AV24';
    $('tipo32').textContent=base?'Dados da questão':'Hipótese de treino';
    $('valor32').textContent=n(x,c.passo===.005?3:c.passo===.05?2:0)+' '+c.un;
    reg.setAttribute('aria-valuetext',$('valor32').textContent);
    const mais=varia?'  ('+(y.valor>=1?'+':'')+n((y.valor-1)*100,1)+'%)':'';
    $('leitura32').textContent=(varia||prod?'':'p abs = ')+y.texto+mais;
    d.gas={...y,mostrador:y.texto,ponteiro:(y.valor-Math.min(a,b))/Math.abs(b-a)};d.mudou=true
   }
   reg.oninput=ajustar;$('repor32').onclick=()=>{reg.value=c.padrao;ajustar()};ajustar()
  }
 }
 return {ensaio,instalar}
})();
