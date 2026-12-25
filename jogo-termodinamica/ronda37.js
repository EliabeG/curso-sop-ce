'use strict';
// Visão aérea em tempo real. O enquadramento não move o veículo nem o relógio da simulação.
const ronda37=(()=>{
 let f=null;
 const esc=s=>String(s).replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;');
 const disponivel=()=>!plantao.emProva&&!roteiro25.dados().atual();
 const plural=(n,s)=>n+' '+s+(n===1?'':'s');
 const qtd=d=>d.fim?'Concluída':d.previa?'4 postos':d.feitas+' / 4';
 const espera=q=>q.faltam?'Retorno após mais '+plural(q.faltam,'resposta'):'Revisão recomendada agora';
 function capa(){
  const b=$('r37Capa');if(!b)return;
  const d=plantao.dadosRonda();b.hidden=!d;
  if(d){$('r37Convite').textContent=d.previa?'Ronda 4':d.fim?'Vitória':'Ronda '+d.feitas+'/4';b.title='Ronda 4 · Quatro postos de estudo (=)'}
 }
 function montar(){$('r37Capa').onclick=()=>{iniciar();abrirRonda()}}
 const chamada=d=>'<b>Ronda 4</b><span>'+qtd(d)+'</span>'+icon('right');
 function faixa(){
  const d=plantao.dadosRonda();
  return d?'<button class="faixa37" id="sRonda37">'+icon('flag')+chamada(d)+'</button>':''
 }
 function convite(){
  const d=plantao.dadosRonda();if(!d)return;
  const b=document.createElement('button');b.id='r37Etapa';b.className='faixa37';
  b.innerHTML=icon('flag')+chamada(d);content.append(b);b.onclick=()=>abrirRonda()
 }
 function revisao(id){
  const d=plantao.dadosRonda();
  if(!d||d.previa)return;
  const atual=d.lista.find(q=>q.id===id);
  const voltar=d.lista.find(q=>q.rever&&!q.faltam);
  if(!atual&&(!voltar||d.fim))return;
  const alvo=d.lista[d.proxima];
  const b=document.createElement('button');
  b.type='button';b.id='r37Relatorio';b.className='faixa37';
  const txt=d.fim?'Ronda concluída · Maracatu liberada':(d.feitas===4?'Revisar':'Seguir')+' · '+alvo.posto.nome;
  const info=d.fim?d.acertos+'/4 no primeiro envio da ronda':atual?.rever?espera(atual)+' · Pode refazer agora':voltar?'Já pode rever '+voltar.id:'Ronda 4 · '+d.feitas+' de 4 respostas';
  b.innerHTML=icon(d.fim?'check':'flag')+'<span><b>'+esc(txt)+'</b><small>'+esc(info)+'</small></span>'+icon('right');
  b.onclick=()=>abrirRonda();panel.querySelector('.sReply')?.after(b)
 }
 function soltar(){
  if(!f)return;
  const a=f;f=null;$('r37Vista')?.remove();
  camera.clearViewOffset();
  camera.position.copy(a.pos);camera.quaternion.copy(a.giro);
  camera.fov=a.fov;camera.zoom=a.zoom;camera.aspect=innerWidth/innerHeight;
  camera.updateProjectionMatrix();camera.updateMatrixWorld(true);
  for(const o of a.ocultos)o.visible=true;
  $('hud').hidden=a.hud;$('glass').hidden=a.vidro;
  scene.fog.density=a.fog;lastHud=-1;last=performance.now();
  atualizarMundo(elapsed)
 }
 function abrirRonda(nova=false){
  if(!plantao.livreNaFeira())return;
  if(plantao.emProva)return plantao.resumirProva();
  if(roteiro25.dados().atual())return atlas25.abrirMapa(0,'turnos');
  const d=plantao.dadosRonda(nova?'nova':'ver');if(!d||d.lista.length!==4)return;
  abrir('COSTA CLARA　/　SOP-CE','Ronda 4',`
   <div id="r37Vista" aria-hidden="true">
    <div id="r37Bandeira"><b></b><i></i></div>
    <span id="r37Local"></span>
   </div>
   <div id="r37Placar"></div>
   <div id="r37Postos" aria-label="Postos da ronda"></div>
   <section id="r37Dados" aria-live="polite"></section>
   <div id="r37Acoes"></div>
   <details id="r37Ajuda"><summary>Como funciona a ronda?</summary>
   <p>Use o rádio, a vistoria ou a questão para iniciar. Os quatro postos ficam salvos neste navegador. O Plantão dá preferência a erros no prazo de retorno e a itens novos. Os deslocamentos são opcionais.</p>
   <p>Vale o primeiro envio de cada item durante esta ronda, inclusive em outros modos do Plantão. Provas rápidas só entram quando as cinco respostas são entregues. Itens sem nota ficam fora.</p>
   <p>Errou? Tente de novo quando quiser. Depois de três respostas a outros itens do Plantão, o retorno é recomendado. Para ganhar a pintura Maracatu, deixe os quatro itens corretos. Uma ronda encerrada conserva seu resultado.</p></details>
   <div id="r37Aviso" ${d.persistente?'hidden':''}>Progresso apenas nesta sessão.</div>`,'painel37');
  panel.prepend($('r37Vista'));
  const op=[zona,...arrows].filter(o=>o.visible);
  f={d,k:-1,t:0,anterior:0,ocultos:op,hud:$('hud').hidden,vidro:$('glass').hidden,fog:scene.fog.density,
   pos:camera.position.clone(),giro:camera.quaternion.clone(),fov:camera.fov,zoom:camera.zoom};
  op.forEach(o=>o.visible=false);
  $('hud').hidden=$('glass').hidden=true;
  $('r37Placar').innerHTML=d.fim?'<strong>Ronda concluída</strong>　'+d.acertos+'/4 no primeiro envio':d.previa?
   'Quatro postos, quatro pareceres. Acerte todos para liberar a pintura <b>Maracatu</b>.':'<b>'+d.feitas+'/4</b> enviados　·　'+d.acertos+' de primeira　·　'+d.pendentes+' a rever';
  const lista=$('r37Postos');
  d.lista.forEach((q,j)=>{
   const btn=document.createElement('button');btn.type='button';btn.id='r37P'+j;
   btn.innerHTML='<i>0'+(j+1)+'</i><span><b>'+esc(q.posto.nome)+'</b><small>'+q.id+'　·　'+esc(q.posto.tema)+'</small></span><em>'+
    (q.rever?'Rever':q.ok?(q.inicial?'✓':'Corrigida'):icon(q.posto.icone))+'</em>';
   btn.onclick=()=>escolher(j);lista.append(btn)
  });
  escolher(d.fim?3:d.proxima);
  $('heading').tabIndex=-1;$('heading').focus({preventScroll:true});quadro(performance.now())
 }
 function partir(acao){
  if(!f)return;
  if(!disponivel()){fechar();abrirRonda();return}
  const q=f.d.lista[f.k];
  if(plantao.bloqueadaLuz(q.id)){fechar();plantao.central();return}
  const d=plantao.dadosRonda('aceitar');
  if(!d||d.lista[f.k]?.id!==q.id)return abrirRonda();
  fechar();
  if(acao==='taxi')return viagem40.entrar(q.id);
  if(acao==='neve')return neve39.entrar(q.id);
  if(acao==='jato')return jato38.entrar();
  if(acao==='gps'){if(muted)som();central30.partir(q.id)}
  else plantao.visitarAtlas(q.id,acao)
 }
 function escolher(j){
  if(!f||!f.d.lista[j]||j===f.k)return;
  f.k=j;f.t=0;f.anterior=0;
  const d=f.d,q=d.lista[j];
  d.lista.forEach((s,k)=>$('r37P'+k).setAttribute('aria-pressed',String(k===j)));
  const marca=$('r37Bandeira');marca.firstChild.textContent='0'+(j+1);
  $('r37Local').textContent=q.posto.nome;
  const texto=d.fim?'Pintura Maracatu liberada. '+(d.acertos===4?'Você acertou os quatro itens de primeira.':'Você corrigiu todos os erros desta ronda.'):q.rever?
   espera(q)+'. Também pode refazer agora.':q.ok?'Parecer correto. Selecione outro posto ou refaça a questão.':chamadas30[q.id];
  $('r37Dados').innerHTML='<b>'+esc(d.fim?'Quatro postos atendidos':q.titulo)+'</b><p>'+esc(texto)+'</p>';
  const a=$('r37Acoes');a.replaceChildren();
  const bot=(id,nome,click)=>{
   const b=document.createElement('button');b.id='r37'+id;b.type='button';b.textContent=nome;b.onclick=click;a.append(b)
  };
  if(d.fim){
   bot('Premio','Aplicar Maracatu na garagem　›',()=>{fechar();garagem();document.querySelector('#paints [title="Maracatu"]')?.click()});
   bot('Nova','Nova ronda',()=>abrirRonda(true));bot('Cidade','Voltar à rua',fechar)
  }else{
   bot('Gps','Aceitar pelo rádio　›',()=>partir('gps'));
   if(viagem40.disponivel(q.id))bot('Taxi','Táxi 197',()=>partir('taxi'));
   bot('Vistoria','Ir à vistoria',()=>partir('local'));
   bot('Direta',q.rever?'Refazer agora':'Só a questão',()=>partir('questao'));
   if(['Q04','Q26','AV41','CR41'].includes(q.id))bot('Neve','Ponto de Neve　·　Servir sorvete em 3D',()=>partir('neve'))
   if(q.id==='AV74')bot('Jato','Jato de Cobre　·　Limpar tubos em 3D',()=>partir('jato'))
  }
 }
 function quadro(now){
  if(!f)return false;
  if(!panel.open||!$('r37Vista')){soltar();return false}
  if(document.hidden)return true;
  const dt=f.anterior?Math.max(0,Math.min(.075,(now-f.anterior)/1000)):0;
  const fixo=movimentoSuave.matches;
  if(f.anterior&&f.w===innerWidth&&f.h===innerHeight&&(fixo||now-f.anterior<31&&now>f.anterior))return true;
  f.w=innerWidth;f.h=innerHeight;f.anterior=now;f.t+=dt;
  const p=f.d.lista[f.k].posto;
  const w=innerWidth,h=innerHeight,retrato=w<h&&w<=770;
  const y=fixo?0:Math.exp(-f.t*1.25),a=fixo?0:Math.sin(f.t*.31);
  const sinal=p.z<0?-1:1;
  const foco=V(p.porta??p.x,1.1,p.z),cam=V(p.x+(p.x>0?1:-1)*3.7+a*2.55,16+10*y,p.z+sinal*(30+9*y));
  camera.zoom=1;camera.fov=retrato?80:53;camera.position.copy(cam);camera.lookAt(foco);
  const rect=content.getBoundingClientRect();
  const centro=retrato?w/2:(w+rect.right)*.5;
  const alt=retrato?Math.max(46,rect.y*.65):h*.59;
  camera.setViewOffset(w,h,w*.5-centro,h*.5-alt,w,h);camera.updateMatrixWorld(true);
  const root=$('r37Vista');root.style.setProperty('--f37x',centro+'px');root.style.setProperty('--f37y',alt+'px');
  scene.fog.density=noite?.0038:.0031;
  atualizarMundo(elapsed+f.t);
  opticaOrla.render();return true
 }
 return {montar,capa,soltar,convite,faixa,revisao,quadro,abrir:abrirRonda,get ativa(){return !!f}}
})();
