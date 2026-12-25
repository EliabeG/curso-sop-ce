'use strict';
// Mantém os nós de E1, seus eventos e o registro de respostas no Plantão.
const ficha31=(()=>{
 const classe=(tag,cl,nome)=>{
  const e=document.createElement(tag);e.className=cl;if(nome)e.textContent=nome;return e
 };
 function botao(id,nome,acao,cl='bot31'){
  const b=classe('button',cl,nome);b.type='button';if(id)b.id=id;b.onclick=acao;return b
 }
 const compacto=()=>matchMedia('(max-width: 800px)').matches;
 const iconeConta='<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9"><rect x="4" y="2" width="16" height="20" rx="3"/><path d="M8 7h8M8 12h2m3 0h3m-8 5h2m3 0h3"/></svg>';
 function criarConta(aba,retornar){
  const titulo=classe('div','topConta31');
  titulo.append(classe('strong','','Calculadora de treino'),botao('voltar31','Voltar',retornar));
  const edit=classe('input','');edit.id='conta31';edit.type='text';edit.autocomplete='off';edit.spellcheck=false;
  edit.placeholder='Digite uma conta';edit.inputMode='text';edit.setAttribute('aria-label','Expressão matemática');
  const valor=classe('output','');valor.id='total31';valor.setAttribute('aria-live','polite');
  const corpo=classe('div','visor31');corpo.append(edit,valor);
  const teclas=classe('div','digitos31');
  let ans=0,pronto=false;
  function mensagem(t,erro=false){valor.classList.toggle('aviso31',erro);valor.textContent=t}
  function anterior(){pronto=false;mensagem('Ans = '+calculo31.formatar(ans))}
  edit.oninput=anterior;anterior();
  const foco=()=>edit.focus({preventScroll:true});
  function pressionar(k){
   if(k==='='){
    try{
     const atual=calculo31.avaliar(edit.value,ans),s=calculo31.formatar(atual);
     ans=atual;mensagem(s);pronto=true;edit.select()
    }catch(e){pronto=false;mensagem(e.message,true)}
   }else if(k==='AC'){ans=0;edit.value='';anterior()}
   else{
    if(pronto){
     if(['+','−','×','÷','^','%'].includes(k)){edit.value='Ans';edit.setSelectionRange(3,3)}
     else edit.value=''
    }
    let a=edit.selectionStart,b=edit.selectionEnd;
    if(k==='⌫'&&a===b)a=Math.max(0,a-1);
    const str=k==='⌫'?'':['ln','exp','√'].includes(k)?k+'(':k;
    edit.setRangeText(str,a,b,'end');anterior();
    if(edit.value.length>256)mensagem('Limite de 256 caracteres.',true)
   }
   if(!matchMedia('(pointer:coarse)').matches)foco()
  }
  for(const k of ['AC','(',')','⌫','÷','√','7','8','9','×','^','4','5','6','−','ln','1','2','3','+','exp','0',',','Ans','=','π','E','%']){
   const tipo=/^[0-9,]$/.test(k)?'num':k==='='?'ok':k==='AC'||k==='⌫'?'reset':'op';
   const b=botao('',k,()=>pressionar(k),tipo);
   const nome={'⌫':'Apagar um caractere','AC':'Limpar conta e memória','E':'Expoente decimal','Ans':'Último resultado','√':'Raiz quadrada','ln':'Logaritmo natural','exp':'Exponencial','%':'Dividir por cem','=':'Calcular'}[k];
   if(nome){b.title=nome;b.setAttribute('aria-label',nome)}
   teclas.append(b)
  }
  const ajuda=classe('small','memo31','Use × entre fatores e vírgula ou ponto decimal, sem separador de milhar. E indica potência de 10. % divide por 100. Ans guarda o último resultado com a precisão do cálculo.');
  aba.append(titulo,corpo,teclas,ajuda);
  edit.onkeydown=e=>{
   if(e.ctrlKey||e.altKey||e.metaKey)return;
   if(e.key==='Enter'||e.key==='='){e.preventDefault();if(!e.repeat)pressionar('=');return}
   if(pronto&&e.key.length===1&&edit.selectionStart===0&&edit.selectionEnd===edit.value.length){
    e.preventDefault();pressionar({'-':'−','*':'×','/':'÷'}[e.key]||e.key)
   }
  }
 }
 function lente(q,fig){
  const img=fig.querySelector('img,svg');if(!img)return;
  const alt=img.alt||img.querySelector('title')?.textContent||'Figura de '+q.id;
  const abrir=()=>{
   if($('lente31'))return;
   const visor=classe('dialog','lente31');visor.id='lente31';visor.setAttribute('aria-label','Detalhe da figura de '+q.id);
   // A figura original é movida durante a inspeção. SVG, título e referências têm uma única instância.
   const pai=img.parentNode,irmao=img.nextSibling;
   const altura=fig.style.minHeight;
   fig.style.minHeight=fig.getBoundingClientRect().height+'px';
   const a=classe('div','barra31'),moldura=classe('div','lupa31 sDoc'),alvo=classe('div','imagem31');
   const nota=classe('div','nota31',fig.querySelector('figcaption')?.textContent.replace(/Clique para ampliar\.?/ig,'').trim()||alt);
   let f=1;
   const pct=classe('span','','100%');
   function ajustar(k){
    const x=(moldura.scrollLeft+moldura.clientWidth/2)/Math.max(1,moldura.scrollWidth);
    const y=(moldura.scrollTop+moldura.clientHeight/2)/Math.max(1,moldura.scrollHeight);
    f=k===0?1:clamp(f*k,1,6);pct.textContent=Math.round(f*100)+'%';
    const w=img.naturalWidth||img.viewBox?.baseVal.width||img.getAttribute('width')||600;
    const h=img.naturalHeight||img.viewBox?.baseVal.height||img.getAttribute('height')||400;
    const base=Math.min(moldura.clientWidth-6,(moldura.clientHeight-6)*w/h);
    alvo.style.width=Math.max(10,Math.round(base*f))+'px';
    moldura.scrollLeft=x*moldura.scrollWidth-moldura.clientWidth/2;
    moldura.scrollTop=y*moldura.scrollHeight-moldura.clientHeight/2
   }
   const sair=()=>visor.close();
   const m=botao('menos31','−',()=>ajustar(1/1.5)),p=botao('mais31','+',()=>ajustar(1.5));
   m.setAttribute('aria-label','Reduzir');p.setAttribute('aria-label','Ampliar');
   a.append(classe('b','',q.id),m,pct,p,botao('base31','Ajustar',()=>ajustar(0)),botao('fimLente31','Fechar',sair));
   if(q.id==='CR68'){
    const aviso=classe('strong','','Transcrição histórica com dados inválidos. Use os dados corrigidos.');
    nota.prepend(aviso,botao('dados31','Ver dados corrigidos',()=>{visor.dataset.voltar='dados';sair()}))
   }
   visor.append(a,moldura,nota);moldura.append(alvo);moldura.tabIndex=0;
   content.append(visor);alvo.append(img);visor.showModal();
   const atualizar=()=>ajustar(1),obs=new ResizeObserver(atualizar);
   obs.observe(moldura);img.addEventListener('load',atualizar);ajustar(0);
   let gesto=null;
   moldura.onpointerdown=e=>{if(e.pointerType==='mouse'){e.preventDefault();moldura.setPointerCapture(e.pointerId);gesto=[e.clientX+moldura.scrollLeft,e.clientY+moldura.scrollTop]}};
   moldura.onpointermove=e=>{if(gesto){moldura.scrollLeft=gesto[0]-e.clientX;moldura.scrollTop=gesto[1]-e.clientY}};
   moldura.onlostpointercapture=()=>gesto=null;
   visor.onkeydown=e=>{e.stopPropagation();if(e.key==='+'||e.key==='-'){e.preventDefault();ajustar(e.key==='+'?1.5:1/1.5)}};
   visor.onclose=()=>{
    obs.disconnect();img.removeEventListener('load',atualizar);
    pai.insertBefore(img,irmao);fig.style.minHeight=altura;visor.remove();
    if(!b.isConnected)return;
    b.focus({preventScroll:true});
    if(visor.dataset.voltar==='dados')content.querySelector('a[href$="#cr-e1-68-dados-corrigidos"]')?.click()
   }
  };
  const b=botao('','Ampliar',abrir,'zoom31');b.setAttribute('aria-label','Ampliar figura · '+alt);
  img.onclick=abrir;fig.prepend(b)
 }
 let obsCorpo=null;
 function soltar(){
  if(typeof doca32!=='undefined')doca32.sair(false);
  obsCorpo?.disconnect();obsCorpo=null;content.onkeydown=null;
  if(typeof tanque31!=='undefined')tanque31.soltar()
 }
 function destacar(q,resp,ret,envio){
  if(!q.vale||q.chave===resp||!['Q','AV'].includes(q.base)||!envio)return;
  const comentario=Array.from(ret.querySelectorAll('.q-justificativas li[data-letra],.av-comentarios li')).find(o=>
    !o.hidden&&(o.dataset.letra===resp||o.firstElementChild?.textContent?.startsWith(resp+' — ')));
  if(!comentario)return;
  comentario.classList.add('marcada31');comentario.tabIndex=-1;
  const foco=classe('div','foco31');
  foco.append(classe('strong','','Sua alternativa · '+resp));
  if(!comentario.querySelector('math,svg,dl')){
   // Só texto corrente. Fórmulas e suas legendas permanecem no documento de origem.
   const texto=comentario.textContent.replace(/^[A-E] — Comentário:\s*/,'').trim();
   foco.append(classe('p','',texto))
  }
  const atalho=botao('irErro31','Localizar na resolução',()=>{
   for(let el=comentario;el&&el!==panel;el=el.parentElement)if(el.tagName==='DETAILS')el.open=true;
   comentario.focus({preventScroll:true});comentario.scrollIntoView({block:'center'})
  });
  foco.append(atalho);envio.after(foco)
 }
 function montar(q,resultado,prova,resp){
  const head=content.querySelector('header');
  const corpo=classe('div','miolo31'),ler=classe('section','ler31'),responder=classe('section','responder31');
  const calc=classe('section','calcular31');calc.id='calcular31';calc.hidden=true;
  const ret=resultado?content.querySelector('.sSol'):null;
  panel.classList.add('ficha31');if(resultado)panel.classList.add('corrigida31');
  ler.tabIndex=responder.tabIndex=0;ler.setAttribute('aria-label',resultado?'Resolução':'Enunciado');
  responder.setAttribute('aria-label',resultado?'Resultado e ações':'Resposta');
  const doc=content.querySelector('.sDoc');
  if(ret){
   const rever=content.querySelector('details.hint');
   ler.append(classe('div','rot31',q.critico?'Discussão técnica':q.aberto?'Solução e critérios':'Resolução · '+q.id),ret,rever);
  }else{
   while(head.nextElementSibling&&head.nextElementSibling!==doc)ler.append(head.nextElementSibling);
   ler.append(doc);

  }
  while(head.nextElementSibling)responder.append(head.nextElementSibling);
  if(resultado){
   const envio=responder.querySelector('.sReply')||responder.querySelector('.sNote');
   destacar(q,resp,ret,envio);
   if(envio)envio.after(botao('porque31',q.aberto?'Ver critérios':'Ver resolução',()=>pular(ler),'bot31 saltar31'));

  }
  const toca=classe('div','acoes31');head.insertBefore(toca,$('close'));toca.append($('close'));
  corpo.append(ler,responder,calc);content.append(corpo);
  if(!prova&&q.id==='AV26'&&typeof tanque31!=='undefined'){
   if(resultado)tanque31.rever(ler,ret);else tanque31.abrir(doc)
  }
  if(!prova&&!resultado&&q.vale&&typeof doca32!=='undefined')doca32.oferecer(q);
  if(!prova&&typeof gases32!=='undefined')gases32.instalar(q,doc,ret);
  for(const fig of corpo.querySelectorAll('.sDoc figure'))lente(q,fig);
  const destino=resultado?'Resolução':q.aberto?'Laudo':'Responder';
  const primeiro=resultado?responder:ler,segundo=resultado?ler:responder;
  const alternar=botao('atalho31',destino,()=>pular(naSegunda()?primeiro:segundo),'bot31 saltar31');
  toca.prepend(alternar);
  function naSegunda(){return segundo.getBoundingClientRect().top<=corpo.getBoundingClientRect().top+Math.min(70,corpo.clientHeight*.24)||corpo.scrollTop+corpo.clientHeight>=corpo.scrollHeight-3}
  function pular(n){
   if(compacto())corpo.scrollTop+=n.getBoundingClientRect().top-corpo.getBoundingClientRect().top;
   else n.scrollTop=0;
   n.focus({preventScroll:true});atualizar()
  }
  function atualizar(){alternar.textContent=naSegunda()?(resultado?'Resultado':'Questão'):destino;alternar.hidden=corpo.scrollHeight<=corpo.clientHeight+2||!calc.hidden}
  corpo.onscroll=atualizar;
  obsCorpo=new ResizeObserver(atualizar);
  for(const el of [corpo,ler,responder])obsCorpo.observe(el);
  // A calculadora permanece local à questão atual, sem ler alternativas nem escrever na ficha.
  if(!prova&&typeof calculo31!=='undefined'){
   let volta=0;
   const acao=botao('abrirConta31','',()=>trocar(calc.hidden));
   function descrever(){
    acao.innerHTML=iconeConta+'<span>'+(calc.hidden?'Calcular':'Voltar')+'</span>';
    acao.setAttribute('aria-label',calc.hidden?'Abrir calculadora':'Voltar à missão');
    acao.setAttribute('aria-expanded',String(!calc.hidden))
   }
   function trocar(abrir){
    if(abrir)volta=corpo.scrollTop;
    responder.hidden=abrir;calc.hidden=!abrir;panel.classList.toggle('contando31',abrir);
    descrever();
    if(abrir){
     if(compacto())corpo.scrollTop+=calc.getBoundingClientRect().top-corpo.getBoundingClientRect().top;
     if(matchMedia('(pointer:coarse)').matches)$('voltar31').focus({preventScroll:true});else $('conta31').focus({preventScroll:true})
    }else{corpo.scrollTop=volta;acao.focus({preventScroll:true})}
    atualizar()
   }
   descrever();alternar.after(acao);criarConta(calc,()=>trocar(false));
   content.onkeydown=e=>{
    if($('lente31'))return;
    if(e.key==='Escape'&&content.querySelector('.inteiro31')){e.preventDefault();e.stopPropagation();$('t31Max').click();return}
    if(!calc.isConnected||calc.hidden)return;
    if(e.key==='Escape'){e.preventDefault();e.stopPropagation();trocar(false)}
   }
  }else content.onkeydown=null;
  corpo.scrollTop=ler.scrollTop=responder.scrollTop=0;
  atualizar();
  for(const img of corpo.querySelectorAll("img"))img.addEventListener('load',atualizar);
  corpo.addEventListener('toggle',atualizar,true)
 }
 return {montar,soltar}
})();
