'use strict';
// Volta térmica • ficha editorial separada das respostas do Plantão.
const volta27=(()=>{
 const chave='orla-volta-termica-1',minimo=20,limite=6,cor='#72ffda',amarelo='#ffce79';
 const n=(v,d=1)=>Number(v).toFixed(d).replace('.',','),graus=v=>n(v)+' °C',sinal=v=>(v>0?'+':'')+n(v);
 const el=(id)=>document.getElementById(id),bot=(id,t,p='secondary')=>'<button id="'+id+'" class="'+p+'">'+t+'</button>';
 const esc=v=>String(v).replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;');
 const ligar=(id,f)=>{if(el(id))el(id).onclick=f};
 const disponivel=()=>plantao.livreNaFeira()&&!raliSol.ativa&&!altitude23.ativa&&!usinaVentos.ativa;
 const trilha=()=>disponivel()&&!postalOrla.destino();
 const posto=id=>plantao.todos.find(q=>q.id===id)?.posto;
 let voo=null,ultimo=null,lista=[],estrelas={},serie=0,local=true,selecionado=null;
 const pode=s=>Number.isFinite(s)&&Math.abs(s)<1e10;
 function validar(v){
  const a=v?.r;
  if(!a||typeof v.id!=='string'||!posto(v.id)||![0,1,2].includes(v.tipo)||typeof v.ok!=='boolean')return false;
  if(!['ti','tf','entrada','saida','delta','distancia','tempo','pico','ventilou','turbo','erro'].every(k=>pode(a[k])))return false;
  if(a.tempo<=0||a.distancia<minimo||a.distancia>51*a.tempo+1e-5||a.erro<0||a.erro>1e-5||a.pico<Math.max(a.ti,a.tf)||typeof a.choque!=='boolean'||
   Math.abs(a.entrada-a.saida-a.delta)>1e-5||Math.abs(20*(a.tf-a.ti)-a.delta)>1e-5)return false;
  const l=a.amostras;
  if(!Array.isArray(l)||l.length<2||l.length>240||l.some((p,i)=>!p||![p.s,p.t,p.v].every(pode)||p.s<0||p.s>a.tempo+1e-5||i&&p.s<l[i-1].s))return false;
  const primeiro=l[0],fim=l.at(-1);
  if(a.ventilou<0||a.turbo<0||a.turbo+a.ventilou>a.tempo+1e-6||a.pico>999||a.ti<0||
     primeiro.s!==0||primeiro.t!==a.ti||fim.s!==a.tempo||fim.t!==a.tf||Math.abs(fim.v)>2||
     l.some(p=>p.t<0||p.t>a.pico+1e-7||Math.abs(p.v)>51.000001))return false;
  return !!calor27.desafio(a,v.tipo)
 }
 function carregar(){
  try{
   const a=JSON.parse(localStorage.getItem(chave)||'{}');
   if(a&&Array.isArray(a.lista))lista=a.lista.filter(validar).slice(0,10);
   if(a&&Number.isSafeInteger(a.serie)&&a.serie>=0)serie=a.serie;
   for(const q of plantao.todos){
    const m=a?.estrelas?.[q.id];
    if([1,2,3].includes(m))estrelas[q.id]=m
   }
  }catch{local=false}
 }
 function salvar(){
  try{localStorage.setItem(chave,JSON.stringify({lista,estrelas,serie}));local=true}catch{local=false}
 }
 const somar=()=>Object.keys(estrelas).length;
 const premio=()=>somar()>=3;
 const subida=t=>Math.round(t*10)/10;
 const nota=r=>1+Number(!r.choque)+Number(subida(r.pico-r.ti)<=limite);
 const tipo=()=>serie%3;
 function cortar(manter=false){voo=null;if(!manter)ultimo=null}
 function iniciar(q){
  cortar();
  if(!q?.posto)return;
  voo={id:q.id,p:q.posto,ini:player.t,t:player.t,x:player.x,z:player.z,km:0,pico:player.t,choque:false,medidor:null}
 }
 function passo(dt,valorAnterior,impacto,vi){
  const a=voo;if(!a)return;
  if(!trilha()||walking||plantao.destino()!==a.p||Math.abs(valorAnterior-a.t)>1e-7){cortar();return}
  const ds=Math.hypot(player.x-a.x,player.z-a.z);
  if(ds>dt*60+.05){cortar();return}
  a.x=player.x;a.z=player.z;a.t=player.t;
  if(!a.medidor){
   if(ds<1e-5){a.ini=a.pico=a.t;return}
   a.ini=a.pico=valorAnterior;a.medidor=calor27.criar(valorAnterior,vi)
  }
  a.km+=ds;a.pico=Math.max(a.pico,a.t);a.choque||=impacto;
  a.medidor.passo(dt,a.t,player.v,flux,cooling,boost,impacto,ds);
  if(a.km<minimo||Math.abs(player.v)>2||D(player,a.p)>=6.35)return;
  const r=a.medidor.fim(),v={id:a.id,r,tipo:tipo(),ok:false};
  voo=null;
  if(!validar(v))return;
  ultimo=v;lista.unshift(v);lista=lista.slice(0,10);serie++;salvar();bip(true);
 }
 function grafico(r){
  const w=610,h=204,x=76,y=21,base=170,direita=590;
  const ps=r.amostras,min=Math.floor(Math.min(...ps.map(p=>p.t),r.ti)-1),top=Math.ceil(Math.max(r.pico,r.ti+limite)+1);
  const cx=s=>x+s/Math.max(1e-9,r.tempo)*(direita-x),cy=t=>base-(t-min)/(top-min)*(base-y);
  const serie=ps.map(p=>nSvg(cx(p.s))+','+nSvg(cy(p.t))).join(' ');
  function nSvg(z){return z.toFixed(2)}
  const faixa=cy(r.ti+limite);
  return '<svg viewBox="0 0 '+w+' '+h+'" role="img" aria-label="Temperatura do fluido durante a condução. Pico de '+graus(r.pico)+'. Linha tracejada em '+graus(r.ti+limite)+'.">'+
   '<defs><linearGradient id="v27Agua" x1="0" y1="0" x2="0" y2="1"><stop stop-color="'+cor+'" stop-opacity=".42"/><stop offset="1" stop-color="'+cor+'" stop-opacity=".015"/></linearGradient></defs>'+
   '<rect x="'+x+'" y="'+y+'" width="514" height="'+(faixa-y)+'" fill="#f88a3717"/>'+
   Array.from({length:5},(_,i)=>{const t=min+(top-min)*i/4,b=cy(t);return '<path d="M76 '+b+'H590" stroke="#b9daef27"/><text x="68" y="'+(b+5)+'" text-anchor="end">'+n(t,1)+'</text>'}).join('')+
   '<path d="M76 170 L'+serie+' L590 170 Z" fill="url(#v27Agua)"/>'+
   '<path d="M76 '+faixa+'H590" stroke="'+amarelo+'" stroke-width="2" stroke-dasharray="6 5"/>'+
   '<polyline points="'+serie+'" stroke="'+cor+'" stroke-width="3" fill="none" stroke-linejoin="round"/>'+
   '<circle cx="590" cy="'+cy(r.tf)+'" r="5" fill="white"/><text x="76" y="195">0 s</text><text x="590" y="195" text-anchor="end">'+n(r.tempo,2)+' s</text></svg>'
 }
 const como='<details class="v27Ajuda"><summary>Como ganhar as três estrelas</summary><p>Marque GPS em uma vistoria do Plantão. Dirija ao menos 20 m e pare na zona de chegada. A leitura começa no primeiro movimento e termina quando você está a menos de 6,35 m da marca com velocidade de até 2 m/s (7,2 km/h). Viagem rápida, caminhada, reposição e troca de atividade não geram laudo.</p>'+
  '<p>Acerte o balanço para obter uma estrela. Ganhe mais uma se o pico ficar até 6,0 °C acima da partida e outra se evitar impactos fortes. A elevação é avaliada em décimos de grau. Use Q para ventilar e evite o turbo quando se aproximar da linha dourada.</p>'+
  '<p>Resolva laudos de três códigos diferentes para liberar a pintura Prisma. As dez viagens registradas mais recentes ficam aqui. Os melhores resultados por código continuam salvos separadamente. Este treino é opcional, sem nota no Plantão.</p></details>';
 const lerAcertos=()=>'<div class="v27Premio">'+icon('car')+'<span><b>Prisma</b> &nbsp; '+(premio()?'Pintura liberada':somar()+' / 3 códigos')+'</span>'+(premio()?bot('v27Pintar','Aplicar'):'')+'</div>';
 function trilhos(){
  return '<div class="v27Nav">'+bot('v27Sair','Voltar à rua')+bot('v27Mapa',icon('map')+' Mapa 3D')+bot('v27Central','Plantão SOP-CE')+'</div>'
 }
 function comuns(){
  ligar('v27Sair',fechar);ligar('v27Mapa',()=>atlas25.abrirMapa(0,'postos'));ligar('v27Central',plantao.central);
  ligar('v27Pintar',()=>{if(!premio())return;pilot.paint=24;pintar();guardarPiloto();fechar();garagem()});
  ligar('v27Lista',()=>abrirVolta(null));
  if(!local)$('content').insertAdjacentHTML('beforeend','<p class="v27Falha" role="alert">Gravação local indisponível. As novas viagens podem se perder ao sair.</p>')
 }
 function circuito(){
  const barras=Array.from({length:6},(_,i)=>'<path d="M'+(28+i*10)+' 45v11"/>').join('');
  const aletas=Array.from({length:12},(_,i)=>'<path d="M'+(339+i*5)+' 36v62"/>').join('');
  const pas=Array.from({length:6},(_,i)=>'<path transform="rotate('+i*60+')" d="M0 0C-8-9-7-22 2-23L10-19Q2-16 4-4Z"/>').join('');
  return '<svg class="v27Esquema" role="img" aria-label="O motor transfere calor ao fluido. O fluido cede calor ao radiador." viewBox="0 0 420 144">'+
   '<g fill="none" stroke="#ffa86b" stroke-width="3" stroke-linejoin="round" stroke-linecap="round">'+
   '<path d="M18 55H89V88H75L68 98H37L28 87H18ZM25 55V41H81V55M42 41V32H66V41M11 62V80M18 70H11" fill="#f78e4526"/>'+barras+
   '<path d="M54 61L43 77H53L50 87L64 70H54Z" fill="#ffc372" stroke="none"/>'+
   '<path d="M102 66H155" class="v27Calor"/><path d="M147 59L156 66L147 73"/>'+
   '<g stroke="#6afad9"><rect x="176" y="32" width="68" height="69" rx="14" fill="#49dcb418"/>'+
   '<path d="M178 66Q186 58 198 66T221 66T242 66V87Q242 99 230 99H190Q178 99 178 87Z" fill="#49ebbb50" stroke="none"/>'+
   '<path d="M182 66Q189 60 198 66T221 66T238 66M192 47V52M201 47V52M210 47V52M219 47V52M228 47V52"/>'+
   '<path d="M207 70V82M213 70V82"/><circle cx="210" cy="84" r="6" fill="#133246"/>'+
   '<path d="M262 66H314" class="v27Calor"/><path d="M306 59L315 66L306 73"/></g>'+
   '<g stroke="#76ceff"><rect x="331" y="32" width="71" height="70" rx="8"/><g opacity=".43" stroke-width="2">'+aletas+'</g>'+
   '<circle cx="366.5" cy="67" r="27" fill="#0b2538"/><g transform="translate(366.5 67)"><g class="v27Ventoinha" stroke="none" fill="#76ceff">'+pas+'</g></g>'+
   '<circle cx="366.5" cy="67" r="5" fill="#132942"/></g></g>'+
   '<g text-anchor="middle"><text x="53" y="128" fill="#ffc372">MOTOR</text><text x="210" y="128" fill="#6afad9">FLUIDO</text><text x="367" y="128" fill="#76ceff">RADIADOR</text>'+
   '<text x="128" y="51" fill="#ffd3aa">Entra</text><text x="287" y="51" fill="#bcffee">Sai</text></g></svg>'
 }
 function menu(){
  const f=plantao.fotoAtlas(),inicio=walking&&parked?parked:player;
  const opcoes=f.itens.filter(q=>q.base==='AV'&&!q.reservada&&!estrelas[q.id]&&D(inicio,q.posto)>=35);
  const q=opcoes.find(q=>q.id==='AV26'&&!serie)||opcoes.sort((a,b)=>D(inicio,a.posto)-D(inicio,b.posto))[0]||f.itens.find(q=>!q.reservada&&D(inicio,q.posto)>55);
  const atual=voo&&trilha(),p=atual?voo.p:q?.posto;
  abrir('SOP-CE &nbsp; / &nbsp; E1 &nbsp; / &nbsp; PRIMEIRA LEI','Volta térmica',
   '<div class="v27Grade"><section class="v27Box"><div class="v27Tag">'+icon('thermo')+(atual?'PERCURSO ATIVO':'PRÓXIMO DESTINO')+'</div>'+
   '<h2>'+esc(p.nome)+'</h2><p>'+esc(atual?voo.id:q.id)+' &nbsp; · &nbsp; '+esc(p.tema)+'</p>'+
   '<p>Dirija pelo menos <b>20 m</b> até o posto e estacione na marca. Tente manter o pico do fluido até <b>6,0 °C</b> acima da temperatura de partida.</p>'+
   '<p>Segure <kbd>Q</kbd> para ventilar. O turbo aquece mais. Pare na zona e aperte <kbd>1</kbd> para resolver o balanço da sua viagem.</p>'+
   (atual?'<div class="v27Flux"><b>'+graus(player.t)+'</b><span>'+Math.floor(voo.km)+' m percorridos</span></div>':'')+
   bot('v27Iniciar',atual?'Continuar viagem':(postalOrla.destino()?'Substituir GPS do postal · ':'Marcar GPS · ')+esc(q.id)+' '+icon('right'),'primary')+como+'</section>'+
   '<section class="v27Box"><div class="v27Tag">OFICINA &nbsp; / &nbsp; '+serie+(serie===1?' VIAGEM':' VIAGENS')+'</div>'+lerAcertos()+
   (lista.length?'<h3>Laudos recentes</h3><div class="v27Historico">'+lista.map((t,i)=>'<button data-viagem="'+i+'"><span><b>'+esc(posto(t.id).nome)+'</b><small>'+t.id+' · '+n(t.r.distancia,0)+' m</small></span><b>'+(t.ok?'★'.repeat(nota(t.r)):'Resolver')+' ›</b></button>').join('')+'</div>':
   '<p>O carro registra calor recebido, calor rejeitado e temperatura. A primeira viagem gera um exercício com os seus próprios dados.</p>'+circuito())+'</section></div>'+trilhos(),'v27Panel');
  ligar('v27Iniciar',()=>atual?fechar():plantao.visitarAtlas(q.id,'gps'));
  for(const b of panel.querySelectorAll('[data-viagem]'))b.onclick=()=>abrirVolta(lista[+b.dataset.viagem]);
  comuns()
 }
 function abrirVolta(v=ultimo&&!ultimo.ok?ultimo:null){
  if(!disponivel())return;
  selecionado=v;
  if(!v)return menu();
  const {r,id,ok}=v,d=calor27.desafio(r,v.tipo),p=posto(id);
  const elev=subida(r.pico-r.ti);
  const ajuda=['ΔU = Q recebido − Q cedido','Q cedido = Q recebido − ΔU','T final = T inicial + ΔU / C'][v.tipo];
  const selo=(sim,t)=>'<span class="'+(sim?'sim':'')+'">'+(sim?'★':'☆')+' '+t+'</span>';
  abrir('VOLTA TÉRMICA &nbsp; / &nbsp; '+id+' &nbsp; / &nbsp; SEM NOTA',p.nome,
   '<div class="v27Grade"><section class="v27Box graf"><div class="v27Tag">'+icon('gauge')+' REGISTRO DE BORDO</div>'+
   '<div class="v27Resumo"><span><b>'+n(r.distancia,0)+' m</b> Percurso</span><span><b>'+n(r.tempo,1)+' s</b> Viagem</span><span><b>'+n(r.ventilou)+' s</b> Ventilação</span></div>'+
   '<div class="v27Graf"><small>Fluido do motor · °C</small><small>Limite do desafio</small>'+grafico(r)+'</div>'+
   '<div class="v27Provas">'+selo(elev<=limite,'Elevação máxima '+sinal(elev)+' °C · até +6,0 °C')+selo(!r.choque,r.choque?'Impacto forte':'Sem impacto forte')+selo(ok,'Balanço resolvido')+'</div>'+
   '<p>O gráfico mostra a tendência. Para calcular, use as leituras do exercício.</p></section>'+
   '<section class="v27Box"><div class="v27Tag">'+icon('thermo')+' PRIMEIRA LEI &nbsp; / &nbsp; E1</div><h2>'+d.titulo+'</h2>'+
   '<div class="v27Dados">'+d.dados.split(' · ').map(t=>'<span>'+esc(t)+'</span>').join('')+'</div><p class="v27Regra">'+esc(d.regra)+'</p>'+
   (ok?'<div class="v27Selo" role="status">'+(nota(r)===3?'Condução de ouro':'Laudo concluído')+' &nbsp; '+'★'.repeat(nota(r))+'</div><p>'+esc(d.solucao)+'</p>'+lerAcertos():
    '<form id="v27Form"><label for="v27Conta">'+esc(d.pergunta)+'</label><div class="v27Linha"><input id="v27Conta" type="text" autocomplete="off" inputmode="'+(v.tipo===0?'text':'decimal')+'" maxlength="32" placeholder="0,0"><b>'+d.un+'</b><button class="primary" type="submit">Conferir</button></div>'+
    '<div role="status" id="v27Status"></div></form><details class="v27Ajuda"><summary>Consultar relação</summary><p>'+ajuda+'</p></details>')+
   '</section></div><div class="v27Nav">'+bot('v27Lista','Outros laudos')+bot('v27Central','Plantão')+bot('v27Sair',ultimo===v&&plantao.destino()?'Continuar vistoria':'Voltar à rua','primary')+'</div>','v27Panel');
  comuns();
  if(ok)return;
  $('v27Form').onsubmit=e=>{
   e.preventDefault();
   if(v.ok||selecionado!==v)return;
   const valor=$('v27Conta'),z=calor27.conferir(d,valor.value);
   if(z==='ok'){
    v.ok=true;estrelas[id]=Math.max(estrelas[id]||0,nota(r));salvar();bip(true);abrirVolta(v);
    $('v27Sair').focus({preventScroll:true});return
   }
   $('v27Status').textContent=z==='vazio'?'Digite um número com uma casa decimal.':(z==='baixo'?'Abaixo':'Acima')+' do valor. Confira o sinal e as unidades.';
   valor.focus();valor.select()
  }
 }
 let guia=null,visivel=false,carro=false;
 function limparGuia(){
  if(visivel){guia.ocultar();visivel=false}
 }
 function cena(){
  if(carro&&!trilha()){
   limparGuia();carro=false;mais(false);document.body.classList.remove('rua27','viagem27');
   if(voo&&!showroom&&!postalOrla.ativo)cortar()
  }
  if(visivel&&document.body.classList.contains('naFeira'))limparGuia();
  if(visivel)guia.quadro(elapsed,noite,movimentoSuave.matches)
 }
 function pista(track,d){
  if(faixa45.estado){limparGuia();zona.visible=false;arrows.forEach(a=>a.visible=false);return true}
  if(!trilha()||walking||!d){limparGuia();return false}
  guia||=balizas27.criar(scene);guia.traçar(track,d,d.porta!=null);visivel=true;
  zona.visible=false;arrows.forEach(a=>a.visible=false);return true
 }
 function atualizar(){
  cena();if(!trilha())return;
  if(!carro){document.body.classList.add('rua27');carro=true}
  if(walking||(!plantao.destino()&&livre()))limparGuia();
  if(voo&&(walking||plantao.destino()!==voo.p))cortar();
  const a=voo,v=ultimo&&!ultimo.ok?ultimo:null;
  const vis=!!(a||v);
  document.body.classList.toggle('viagem27',vis);
  const botao=el('v27HUD');botao.hidden=!vis;
  if(vis){
   const pico=subida(a?a.pico-a.ini:v.r.pico-v.r.ti),quente=pico>limite;
   const nome=a?a.km<minimo?'Meta 20 m · '+Math.floor(a.km)+' m':quente?'Pico excedido · siga':a.choque?'Impacto · siga':'Pico até +6,0 °C':'Resolver laudo';
   const dado=a?'Pico '+sinal(pico)+' °C':v.id;
   if(el('v27Nome').textContent!==nome)el('v27Nome').textContent=nome;
   if(el('v27Dado').textContent!==dado)el('v27Dado').textContent=dado;
   botao.classList.toggle('fim',!a);botao.classList.toggle('alto',!!a&&quente);
   el('v27Bar').style.width=(a?Math.min(100,pico*100/limite):100)+'%';
  }
  if(Math.abs(player.v)>3&&document.body.classList.contains('extra27')&&keys.size)mais(false)
 }
 function mais(abrir){
  document.body.classList.toggle('extra27',abrir);el('v27Mais').ariaExpanded=String(abrir)
 }
 function montar(){
  carregar();ligar('v27Mais',()=>mais(!document.body.classList.contains('extra27')));
  ligar('v27HUD',()=>abrirVolta());ligar('v27Ficha',()=>abrirVolta());
 }
 function faixa(){
  return '<button id="sVolta27">'+icon('thermo')+'<b>Volta térmica</b><span>'+(ultimo&&!ultimo.ok?'Resolver '+ultimo.id:premio()?'Prisma liberada':somar()+' / 3 códigos')+'</span>'+icon('right')+'</button>'
 }
 return {iniciar,cortar,passo,trilha,atualizar,montar,faixa,abrirVolta,cena,pista,limparGuia,premio,chave,
  get estado(){return {ativo:!!voo,chegada:ultimo,km:voo?.km,lista:lista.slice(),serie,local,estrelas:{...estrelas},premio:premio()}}}
})();
