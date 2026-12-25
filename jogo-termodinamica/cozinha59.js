'use strict';
// Prática da cozinha na própria casa. O jogo conserva câmera, piso e
// posição do técnico e não registra respostas no banco do concurso.
const cozinha59=(()=>{
 const raiz=document.getElementById('c59'),nomes=['Tempo','Potência de entrada','Massa de água'];
 const registro=new Map(),proximo=new WeakMap();
 const fmt=(x,k=4)=>x.toLocaleString('pt-BR',{maximumFractionDigits:k});
 const tela=id=>document.getElementById('c59'+id);
 let lote=null,f=null,acao=-1,relogio=0,tempo=0,efeito=null,fase='';
 function bancada(l){
    const c=l.c,p=c.pisos[0],o=p.mobilia.find(v=>v.id==='fogao');
    if(!o)return null;
    const pia=p.mobilia.find(v=>v.id==='pia');
    const lado=Math.sign(malha56.giro(-o.yaw,pia.x-o.x,pia.z-o.z).x)||1;
    // Preserve uma linha de visão lateral para a panela. Em cozinhas
    // estreitas, aproxime primeiro e só então aceite ficar em frente a ela.
    const queimador=renda57.conjunto(c).fogao==='trempe'?-.141:.141;
    for(const margem of [.655,.475,0])for(const v of [1.26,1.12,1,.88,.74,.66]){
       for(const u of [-.67,.63,-.81,.81,-.52,-.4,.43,0]){
          if(Math.abs(u-queimador)<margem)continue;
          const r=malha56.giro(o.yaw,u,v);
          const x=o.x+r.x,z=o.z+r.z;
          if(!circulacao56.entrada(l,x,z,null))continue;
          const a=malha56.global(c,x,z);
          // O ombro e a mochila ocultam parte da boca próxima se o técnico
// já está do mesmo lado da panela. Diminuir a convergência da vista
// quando sobrar menos de 75 cm de afastamento lateral.
          const giro=Math.abs(u-queimador)<.75?0:Math.atan2(u*.16,v);
          return {x:a.x,z:a.z,yaw:c.ang+o.yaw+giro,o,lado}
       }
    }
    return null
 }
 function perto(){
    if(!walking||intro||showroom||paused||race||embarque56.ativo||festival.ativo||plantao.destino()||vooLivre.ativo||rastro.ativo||resgate.ativo||postalOrla.ativo||near)return null;
    const estado=circulacao56.estado;
    if(!estado||estado.andar)return null;
    const c=estado.l.c,o=c.pisos[0].mobilia.find(v=>v.id==='fogao');
    if(!o)return null;
    const q=malha56.local(c,player.x,player.z),s=Math.sin(o.yaw),a=Math.cos(o.yaw);
    const dx=q.x-o.x,dz=q.z-o.z,u=dx*a-dz*s,v=dx*s+dz*a;
    if(v<.31||Math.abs(u)>.96||Math.hypot(u,v-.33)>1.24)return null;
    return {c,o}
 }
 function convite(){
    if(!perto())return false;
    const b=$('interact'),t='<kbd>E</kbd> Desafio do fogão';
    b.hidden=false;$('controls').hidden=true;if(b.innerHTML!==t)b.innerHTML=t;
    return true
 }
 function preparar(){
    if(fase||!(lote=perto()))return false;
    paused=true;limpar();silenciar();
    document.body.classList.add('naCozinha59');
    f=balanco59.ficha(lote.c,proximo.get(lote.c)||0);
    montar();raiz.showModal();raiz.scrollTop=0;
    tela('op0').focus({preventScroll:true});return true
 }
 function sair(){
    if(!fase)return;
    limparEfeito();
    fase='';lote=null;f=null;raiz.close();
    document.body.classList.remove('naCozinha59');
    limpar();last=performance.now();lastHud=-1;paused=false;hud();
    if(!$('interact').hidden)$('interact').focus({preventScroll:true})
 }
 function medalhas(){
    const a=registro.get(lote.c.id)||0;
    tela('selos').textContent=String((a&1)+((a>>1)&1)+((a>>2)&1))+'/3 nesta cozinha';
    tela('selos').title='Desafios concluídos nesta sessão'
 }
 function montar(){
    acao=-1;fase='escolha';
    const {k,inicio,alvo,eta,massa,potencia,tempo,opcoes,unidade}=f;
    const medidas=[fmt(tempo)+' s',fmt(potencia)+' kW',fmt(massa)+' kg'];
    const textos=['Por quanto tempo aquecer?','Que potência selecionar?','Quanta água colocar?'];
    raiz.innerHTML=`<header><div><span>OFICINA DE CALOR</span><b id="c59lugar"></b></div>
      <button id="c59sair" type="button" aria-label="Fechar e voltar à casa" title="Voltar à casa (Esc)">×</button></header>
      <div class="placa59">
       <div><small>Água · de ${inicio} °C</small><strong id="c59valor">${inicio} °C</strong></div>
       <div><small>Meta</small><strong>${alvo} °C</strong></div>
       <div class="trilho59"><i id="c59nivel"></i><b></b></div>
      </div>
      <div id="c59dados">${medidas.map((n,i)=>i===k?'':'<div><small>'+nomes[i]+'</small><b>'+n+'</b></div>').join('')}
       <div><small>Rendimento</small><b>${fmt(100*eta)}%</b></div></div>
      <div id="c59pista">Água líquida uniforme · c = 4,2 kJ/(kg·K)</div>
      <div id="c59tarefa"><h2 id="c59titulo">${textos[k]}</h2>
      <div id="c59opcoes">${opcoes.map((x,i)=>'<button type="button" id="c59op'+i+'"><small>'+(i+1)+'</small>'+fmt(x)+' '+unidade+'</button>').join('')}</div></div>
      <div id="c59res" role="status" hidden></div>
      <button id="c59mais" class="passo59" type="button" hidden></button>
      <details><summary>Como calcular</summary><p>Use <b>m c (T − T₀) = η P t</b>. Só a fração η da energia fornecida chega à água. Use η em decimal e P em kW. Cada kW equivale a 1 kJ/s. Uma diferença em °C tem o mesmo valor em K.</p><p>Modelo de treino com dados fictícios. Calor específico, potência e rendimento constantes. Despreze armazenamento no recipiente, evaporação e trabalho. As perdas já entram em η.</p></details>
      <footer><span id="c59selos"></span><span>Dados fictícios · sem nota</span></footer>`;
    tela('lugar').textContent=lote.c.nome;medalhas();tela('sair').onclick=sair;
    opcoes.forEach((_,i)=>tela('op'+i).onclick=()=>escolher(i));
    tela('mais').onclick=()=>{
       if(fase!=='resultado')return;
       f=balanco59.ficha(lote.c,proximo.get(lote.c)||0);
       montar();raiz.scrollTop=0;tela('op0').focus({preventScroll:true})
    };
    raiz.style.setProperty('--marca',((alvo-inicio)/(90-inicio)*100)+'%')
 }
 function aquecer(){
    const {c,o}=lote,tipo=renda57.conjunto(c).fogao,ind=tipo==='inducao';
    const r=malha56.giro(o.yaw,tipo==='trempe'?-.141:.141,.113);
    const a=malha56.global(c,o.x+r.x,o.z+r.z);
    const g=new T.Group();g.position.set(a.x,c.pisos[0].y+(ind?.954:tipo==='trempe'?.957:.954),a.z);
    const mat=new T.MeshBasicMaterial({color:ind?0xff743e:0x4bc9ff,transparent:true,side:T.DoubleSide,depthWrite:false,blending:T.AdditiveBlending});
    const pecas=new T.Mesh(new T.RingGeometry(.109,.118,44),mat);
    pecas.rotation.x=-Math.PI/2;g.add(pecas);
    if(!ind){
       const chama=new T.ConeGeometry(.006,.028,6),q=new T.InstancedMesh(chama,mat,28),m=new T.Matrix4();
       for(let i=0;i<28;i++){
          const b=2*Math.PI*i/28;
          m.makeTranslation(.111*Math.sin(b),.012,.111*Math.cos(b));q.setMatrixAt(i,m)
       }
       g.add(q)
    }
    scene.add(g);g.updateWorldMatrix(true,true);efeito={g,mat}
 }
 function limparEfeito(){
    if(!efeito)return;
    const {g,mat}=efeito;scene.remove(g);
    for(const p of g.children){p.geometry.dispose();if(p.isInstancedMesh)p.dispose()}
    mat.dispose();efeito=null;opticaOrla.render()
 }
 function escolher(i){
    if(fase!=='escolha')return;
    fase='aquecimento';acao=i;tempo=0;relogio=performance.now();
    tela('tarefa').hidden=true;tela('res').hidden=false;
    tela('res').textContent='Aquecendo a água…';tela('sair').focus({preventScroll:true});raiz.scrollTop=0;
    raiz.querySelector('details').open=false;
    aquecer();bip(false);
 }
 function quadro(now){
    if(!fase)return false;
    if(fase==='aquecimento'){
       tempo=Math.max(tempo,now-relogio);
       const t=Math.min(1,tempo/4300),v=balanco59.medir(f,acao,t);
       tela('valor').textContent=(Math.abs(v.temperatura*10-Math.round(v.temperatura*10))>.000001?'≈ ':'')+fmt(v.temperatura,1)+' °C';
       tela('nivel').style.width=(100*(v.temperatura-f.inicio)/(90-f.inicio))+'%';
       tela('res').textContent='Simulação acelerada · ≈ '+fmt(v.tempo,1)+' s · ≈ '+fmt(v.util,1)+' kJ na água';
       efeito.mat.opacity=.74+.13*Math.sin(tempo*.033);
       efeito.g.scale.y=1+.085*Math.sin(tempo*.022);efeito.g.updateWorldMatrix(true,true);
       if(t>=1)resultado(v);else opticaOrla.render()
    }
    return true
 }
 function resultado(v){
    fase='resultado';limparEfeito();bip(v.acerto);
    if(v.acerto){
       registro.set(f.id,(registro.get(f.id)||0)|(1<<f.k));
       proximo.set(lote.c,(f.rodada+1)%3);medalhas()
    }
    const titulo=v.acerto?'Na temperatura certa!':v.desvio>0?'Passou da meta':'Faltou calor';
    const ajustar=['tempo','potência','massa de água'][f.k];
    const aumentar=f.k===2?v.desvio>0:v.desvio<0;
    const ajuste=v.acerto?'':(aumentar?'Aumente ':'Reduza ')+(f.k===0?'o ':'a ')+ajustar+'. ';
    const res=tela('res');
    res.innerHTML='<b class="'+(v.acerto?'certo59':'erro59')+'">'+titulo+'</b><p>'+ajuste+
      'Com '+fmt(f.opcoes[acao])+' '+f.unidade+', a água recebeu '+fmt(v.util)+' kJ dos '+fmt(v.entrada)+' kJ fornecidos.</p>'+
      '<p>ΔT = '+fmt(v.util)+' ÷ ('+fmt(v.massa)+' × 4,2) '+(Math.abs(Math.round((v.temperatura-f.inicio)*1e4)*1e-4-(v.temperatura-f.inicio))>1e-8?'≈ ':'= ')+fmt(v.temperatura-f.inicio)+' K</p>';
    const b=tela('mais');b.hidden=false;b.textContent=v.acerto?'Próximo ajuste':'Tentar de novo';
    b.focus({preventScroll:true});raiz.scrollTop=0
 }
 raiz.oncancel=e=>{e.preventDefault();sair()};
 raiz.addEventListener('keydown',e=>{
    e.stopPropagation();
    if(e.repeat||e.ctrlKey||e.metaKey||e.altKey)return;
    if(e.code==='Escape'){e.preventDefault();sair();return}
    if(fase==='escolha'&&/^(Digit|Numpad)[123]$/.test(e.code)){
       e.preventDefault();escolher(+e.code.slice(-1)-1)
    }
 });
 return {quadro,convite,preparar,perto,bancada,get fase(){return fase}}
})();
