'use strict';
// Hidrovoo · dois jatos e sua esteira na baía. A água é um efeito de cena.
// Os bocais e o piloto pertencem ao controle de voo. O efeito só os lê.
const jatos28=(()=>{
 const {sin,cos,min,max,PI}=Math,tau=2*PI,g=10;
 const sat=v=>max(0,min(1,v));
 const vetor=()=>new T.Vector3();
 const cabeca=`
  uniform float noite28,tempo28,linear28;
  uniform sampler2D grao28;
  vec3 tela28(vec3 rgb){return mix(rgb,rgb*rgb,linear28);}
 `;
 function criar(){
  const raiz=new T.Group();raiz.name='Hidrovoo · jatos';
  let semente=66821;
  function amostra(){
   semente=(Math.imul(semente,1664525)+1013904223)>>>0;
   return semente/4294967296
  }
  // Textura própria e repetível, sem consumir a sequência da cidade.
  const tamanho=128,pixels=new Uint8Array(tamanho*tamanho*4);
  for(let i=0;i<pixels.length;i++)pixels[i]=amostra()*256;
  const grao=new T.DataTexture(pixels,tamanho,tamanho);
  grao.wrapS=grao.wrapT=T.RepeatWrapping;grao.magFilter=T.LinearFilter;
  grao.generateMipmaps=true;grao.minFilter=T.LinearMipmapLinearFilter;grao.needsUpdate=true;
  const u={noite28:{value:0},tempo28:{value:0},linear28:reflexoCosta,grao28:{value:grao},
   altura28:{value:1}};
  function objeto(nome,geo,vertexShader,fragmentShader,ordem,pontos=false){
   const m=new T.ShaderMaterial({transparent:true,depthWrite:false,uniforms:u,vertexShader,fragmentShader,
    side:pontos?T.FrontSide:T.DoubleSide});
   m.forceSinglePass=true;
   const o=pontos?new T.Points(geo,m):new T.Mesh(geo,m);
   o.name=nome;o.frustumCulled=false;o.renderOrder=ordem;raiz.add(o);return o
  }
  function buffer(geo,nome,n,d){
   const a=new T.BufferAttribute(new Float32Array(n*d),d).setUsage(T.DynamicDrawUsage);
   geo.setAttribute(nome,a);return a
  }
  // As seções são círculos transportados ao longo da coluna. Cada bocal
  // recebe uma faixa de índices do mesmo buffer e pode terminar noutra seção.
  // Mais seções perto da saída, onde a câmera distingue a quebra do filete.
  const lados=10,aneis=178,passo=1/72,nv=2*lados*aneis,radiais=[];
  const instanteDaSecao=j=>(j<24?j/3:j-16)*passo;
  const secaoDaGota=t=>Math.floor(t<8*passo?3*t/passo:t/passo+16);
  for(let j=0;j<lados;j++)radiais.push([cos(j*tau/lados),sin(j*tau/lados)]);
  const tronco=new T.BufferGeometry(),pos=buffer(tronco,'position',nv,3),norm=buffer(tronco,'normal',nv,3);
  const escoamento=buffer(tronco,'curso28',nv,3);
  const faces=new T.BufferAttribute(new Uint16Array(2*lados*(aneis-1)*6),1).setUsage(T.DynamicDrawUsage);
  tronco.setIndex(faces);
  const coluna=objeto('Colunas de pressão',tronco,`
   attribute vec3 curso28;
   varying vec3 direcao28,normal28,agua28;
   void main(){
    normal28=normal;
    direcao28=cameraPosition-position;
    agua28=curso28;
    gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);
   }`,cabeca+`
   varying vec3 direcao28,normal28,agua28;
   void main(){
    vec3 N=normalize(normal28);
    float frente=dot(N,normalize(direcao28));
    float flanco=1.-max(0.,frente);
    float fase=agua28.x;
    float profundidade=agua28.y;
    float partida=agua28.z;
    vec2 q=vec2(N.x*.061+N.z*.083+fase,partida*.81);
    vec3 n=texture2D(grao28,q).rgb;
    vec3 a=texture2D(grao28,q*vec2(2.08,4.1)+n.xy*.029).bgr;
    float veio=smoothstep(.24,.73,n.r*.66+a.g*.34);
    float ar=smoothstep(.08,1.3,profundidade);
    float luz=.18*max(0.,dot(N,vec3(-.69,.21,.69)))+.24*flanco*flanco;
    vec3 fundo=mix(vec3(.13,.59,.69),vec3(.03,.44,.76),noite28);
    vec3 espuma=mix(vec3(1.,1.,.97),vec3(.63,.98,1.),noite28);
    vec3 cor=mix(fundo,espuma,clamp(.18+.29*ar+veio*.66,0.,1.));
    cor+=luz+smoothstep(.6,.92,a.r)*.25;
    // O perfil se desfaz nas bordas conforme a coluna incorpora ar.
    float perfil=smoothstep(.05,.8,frente+.65*(a.b-.52)+.32*(n.g-.5));
    float alpha=(.41+.58*veio)*(1.-.53*smoothstep(.8,6.,profundidade));
    alpha*=mix(.94,.13+.87*perfil,ar*.69+.31)*smoothstep(-.45,.13,frente);
    gl_FragColor=vec4(tela28(cor),alpha);
   }`,3);
  // A lâmina da baía é plana. Espuma densa no impacto e ondas livres nas
  // coordenadas anteriores, em vez de arrastar a marola com a prancha.
  const pegadas=22,marola=new T.BufferGeometry(),terra=buffer(marola,'position',pegadas*8,3);
  const estado=buffer(marola,'coroa28',pegadas*8,4),indices=[];
  for(let j=0;j<pegadas*8;j+=4)indices.push(j,j+1,j+2,j,j+2,j+3);
  marola.setIndex(indices);
  const espuma=objeto('Ondas de impacto',marola,`
   attribute vec4 coroa28;
   varying vec4 anel28;varying vec2 agua28;
   void main(){
    agua28=position.xz;
    anel28=coroa28;
    gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);
   }`,cabeca+`
   varying vec4 anel28;varying vec2 agua28;
   void main(){
    vec2 q=anel28.xy;
    float idade=anel28.z;
    float potencia=anel28.w;
    vec3 a=texture2D(grao28,agua28*.039+tempo28*vec2(.012,-.009)).rgb;
    vec3 b=texture2D(grao28,agua28*.116+a.rg*.021).rgb;
    float d=length(q)+.162*(a.r-.5)+.063*(b.r-.5);
    float ondas=sin(23.*d-13.*tempo28+a.g*2.3);
    float borda=1.-smoothstep(.8,1.,d);
    float pulso=1.-smoothstep(.014,.095,abs(.35+.43*idade-d));
    float textura=.39+.46*b.b+.26*a.b;
    float espuma=(1.-smoothstep(.03,.51,d))*(1.-idade);
    float alpha=(espuma+.42*pulso+.19*smoothstep(.05,1.,ondas)+.1)*textura;
    alpha*=borda*potencia*(1.-idade);
    vec3 mar=mix(vec3(.14,.8,.77),vec3(.01,.83,.99),noite28);
    vec3 cor=mix(mar,vec3(.96,1.,1.),clamp(espuma+.27*b.r+.22*pulso,0.,1.));
    gl_FragColor=vec4(tela28(cor),min(.98,alpha));
   }`,1);
  // As gotículas usam um único lote de pontos. A escala é em metros
  // projetados, com atenuação suave para os borrifos que passam junto à câmera.
  const maximo=2400,nuvem=new T.BufferGeometry();
  const gotas=buffer(nuvem,'position',maximo,3),aspecto=buffer(nuvem,'gota28',maximo,3);
  const direcoes=buffer(nuvem,'trajeto28',maximo,3);
  const spray=objeto('Borrifos e névoa',nuvem,`
   attribute vec3 gota28,trajeto28;uniform float altura28;
   varying vec4 gotaV28;
   void main(){
    vec4 v=modelViewMatrix*vec4(position,1.);
    gl_Position=projectionMatrix*v;
    gl_PointSize=clamp(gota28.x*altura28*projectionMatrix[1][1]/max(.1,-v.z),1.,72.);
    vec3 eixo=mat3(modelViewMatrix)*trajeto28;
    vec2 dir=eixo.xy+v.xy*(eixo.z/max(.1,-v.z));
    dir.y=-dir.y;
    dir/=max(.001,length(dir));
    gotaV28=vec4(gota28.y*smoothstep(.48,2.2,-v.z),gota28.z,dir);
   }`,cabeca+`
   varying vec4 gotaV28;
   void main(){
    vec2 p=2.*gl_PointCoord-1.;
    float lado=dot(p,vec2(-gotaV28.w,gotaV28.z));
    float r=max(0.,1.-dot(p,p)-lado*lado*(1.-gotaV28.y)*7.);
    vec3 fino=mix(vec3(1.,1.,.98),vec3(.76,1.,1.),noite28);
    vec3 vapor=mix(vec3(.93,.99,1.),vec3(.23,.79,.99),noite28);
    vec3 cor=mix(fino,vapor,gotaV28.y);
    gl_FragColor=vec4(tela28(cor),gotaV28.x*r*mix(1.,r*r,gotaV28.y));
   }`,4,true);
  const sementes=Array.from({length:maximo},()=>{
   const a=tau*amostra();
   return {c:cos(a),s:sin(a),v:amostra(),r:amostra(),b:amostra(),p:amostra()}
  });

  // Histórico circular a resolução de quadro. Inicialização em regime
  // estacionário extrapolando a velocidade da prancha antes da entrada na cena.
  const capacidade=512;
  const bicos=[0,1].map(i=>({
   i,topo:0,total:0,
   historia:Array.from({length:capacidade},()=>({p:vetor(),v:vetor(),origem:vetor(),t:0,choque:vetor()})),
   onda:Array.from({length:pegadas},()=>({p:vetor(),t:0})),nOndas:0,
   eixo:Array.from({length:aneis},()=>({p:vetor(),a:0,d:0})),
   normal:vetor(),entrada:vetor()
  }));
  const temp=vetor(),tangente=vetor(),perp=vetor(),aux=vetor(),vel=vetor();
  let nivel=0,tempo=0,anterior=0,caras=0,vertices=0,pingos=0,quadras=0;
  function passado(b,n){return b.historia[(b.topo+capacidade-n)%capacidade]}
  function lancar(b,jato,vm,u){
   if(!b.total||passado(b,0).t<tempo){
    b.topo=(b.topo+1)%capacidade;b.total=min(capacidade,b.total+1)
   }
   const atual=passado(b,0);
   atual.t=tempo;atual.p.copy(b.entrada);atual.origem.copy(vm);
   atual.v.set(0,-1,0).transformDirection(jato.matrixWorld).multiplyScalar(u).add(vm);
   b.normal.set(1,0,0).transformDirection(jato.matrixWorld);
   return atual
  }
  // A idade percorre as amostras do jato da saída para o fundo. Uma
  // alteração de direção só chega ao mar depois do tempo de queda.
  function trajetoria(b){
   let k=0,h=0;
   for(;k<aneis;k++){
    const a=instanteDaSecao(k),instante=tempo-a,q=b.eixo[k];
    while(h+1<b.total&&passado(b,h+1).t>=instante)h++;
    const novo=passado(b,h);
    if(h+1<b.total){
     const velho=passado(b,h+1),r=sat((novo.t-instante)/(novo.t-velho.t));
     q.p.lerpVectors(novo.p,velho.p,r);
     vel.lerpVectors(novo.v,velho.v,r)
    }else{
     q.p.copy(novo.p).addScaledVector(novo.origem,instante-novo.t);
     vel.copy(novo.v)
    }
    q.a=a;q.p.addScaledVector(vel,a);q.p.y-=g*.5*a*a;
    if(k&&q.p.y<=nivel){
     const prev=b.eixo[k-1],f=sat((prev.p.y-nivel)/max(1e-9,prev.p.y-q.p.y));
     q.p.lerp(prev.p,1-f);q.p.y=nivel;q.a=prev.a+f*(a-prev.a);break
    }
   }
   const ultimo=min(k,aneis-1);
   for(let j=1;j<=ultimo;j++){
    const q=b.eixo[j],ant=b.eixo[j-1];
    q.d=ant.d+q.p.distanceTo(ant.p)
   }
   passado(b,0).choque.copy(b.eixo[ultimo].p);
   return ultimo
  }
  function tubo(b,fim,f,baixo){
   const pts=b.eixo;
   let j=0;
   for(;;){
    const q=pts[j],a=q.a;
    if(j===0)tangente.copy(passado(b,0).v).sub(passado(b,0).origem).normalize();
    else tangente.subVectors(pts[min(fim,j+1)].p,pts[j-1].p).normalize();
    if(tangente.lengthSq()<.01)tangente.set(0,-1,0);
    perp.crossVectors(tangente,b.normal);
    if(perp.lengthSq()<1e-6)perp.set(0,0,1).cross(tangente);
    if(perp.lengthSq()<1e-6)perp.set(1,0,0).cross(tangente);
    perp.normalize();b.normal.crossVectors(perp,tangente).normalize();
    // Turbulência transversal progressiva. Os harmônicos 3 e 4 perturbam
    // o contorno sem mudar o centro das seções ou a trajetória balística.
    const mistura=sat(q.d*1.77),partida=a-u.tempo28.value*.36;
    const fase=partida*88+3*b.i,onda=.11*sin(fase*1.4)+.055*cos(fase*3.32);
    const raio=.048+.016*f+min(.28,q.d*(.046+.021*f));
    for(let i=0;i<lados;i++){
     const [c,s]=radiais[i],v=vertices+i;
     aux.copy(b.normal).multiplyScalar(c).addScaledVector(perp,s);
     const r=raio*(1+mistura*(onda+.17*sin(fase+3*tau*i/lados)+.108*cos(fase*1.71-4*tau*i/lados)));
     pos.setXYZ(v,q.p.x+aux.x*r,q.p.y+aux.y*r,q.p.z+aux.z*r);
     norm.setXYZ(v,aux.x,aux.y,aux.z);
     escoamento.setXYZ(v,b.i*.45,q.d,partida);
     if(j>0){
      const ant=v-lados,prox=vertices+(i+1)%lados;
      faces.array[caras++]=ant;faces.array[caras++]=prox-lados;faces.array[caras++]=v;
      faces.array[caras++]=v;faces.array[caras++]=prox-lados;faces.array[caras++]=prox
     }
    }
    vertices+=lados;
    if(j===fim)break;
    j=min(fim,j+(baixo&&j>=2?2:1))
   }
  }
  function marca(p,idade,forca){
   const r=(1.83+forca*1.15)*(1+.66*idade),y=nivel+.021;
   for(let j=0;j<4;j++){
    const x=j===1||j===2?1:-1,z=j>=2?1:-1,v=quadras*4+j;
    terra.setXYZ(v,p.x+x*r,y,p.z+z*r);
    estado.setXYZW(v,x,z,idade,forca)
   }
   quadras++
  }
  function mancha(b,f,baixo){
   const p=passado(b,0).choque,ondas=b.onda;
   const maximo=baixo?9:pegadas;
   let n=min(b.nOndas,maximo);
   if(!n||tempo-ondas[0].t>(baixo?.113:.062)&&p.distanceToSquared(ondas[0].p)>.32){
    // Reaproveitar o registro mais antigo.
    const q=ondas[maximo-1];
    for(let j=maximo-1;j>0;j--)ondas[j]=ondas[j-1];
    ondas[0]=q;q.p.copy(p);q.t=tempo;n=min(n+1,maximo)
   }
   let visiveis=0;
   for(let j=0;j<n;j++){
    const a=(tempo-ondas[j].t)/1.4;
    if(a>1)break;
    visiveis++;
    if(ondas[j].p.distanceToSquared(p)>.2)marca(ondas[j].p,a,.71)
   }
   b.nOndas=visiveis;
   marca(p,0,.76+.24*f)
  }
  function gota(x,y,z,d,a,nevoa,dx,dy,dz){
   if(y<=nivel||a<.004)return;
   gotas.setXYZ(pingos,x,y,z);aspecto.setXYZ(pingos,d,a,nevoa);
   direcoes.setXYZ(pingos,dx,dy,dz);pingos++
  }
  function borrifo(b,fim,f,baixo,reduzir){
   const n=baixo?372:maximo/2,limite=Math.floor(n*.61);
   const fase=tempo*(reduzir?.34:1),forca=.49+f*.51,p=b.eixo;
   const escala=(reduzir?.68:1)*(baixo?1.25:1);
   const tempoVoo=p[fim].a;
   for(let i=0;i<n;i++){
    const s=sementes[i+b.i*maximo/2],vapor=s.p<.31;
    if(i<limite){
     // Cada gota se afasta gradualmente do miolo conservando o instante
     // em que saiu do bocal. Não há deslocamento de textura com a câmera.
     const ciclo=i<limite*.69?.245:1.85;
     const idade=(s.b*ciclo+fase)%ciclo;
     if(idade>=tempoVoo)continue;
     const h=min(fim-1,secaoDaGota(idade)),u=p[h],v=p[h+1];
     const k=sat((idade-u.a)/max(1e-9,v.a-u.a));
     temp.lerpVectors(u.p,v.p,k);
     const l=u.d+(v.d-u.d)*k;
     const d=.044+min(1.64,l*(.045+.236*s.r*s.r)),aberto=sat(l*2.24);
     const largura=vapor?min(.56,.075+l*(.114+s.v*.143)):.036+(.032+.046*s.v)*aberto;
     const brilho=(vapor?.26:.91)*aberto*(.56+s.v*.44);
     gota(temp.x+s.c*d,temp.y,temp.z+s.s*d,largura,escala*brilho,vapor?1:0,
      v.p.x-u.p.x,v.p.y-u.p.y,v.p.z-u.p.z)
    }else{
     // Na superfície, cada gota sobe e cai a partir do ponto atingido
     // naquele instante, ainda que o piloto já tenha se deslocado.
     const idade=(s.b*.85+fase)%.85,instante=tempo-idade;
     const vy=(1.26+3.27*s.r)*forca,altura=idade*(vy-g*.5*idade);
     if(altura<=0)continue;
     let inf=0,sup=b.total-1;
     while(sup-inf>1){
      const k=(sup+inf)>>1;
      if(passado(b,k).t>instante)inf=k;else sup=k
     }
     const a=passado(b,inf),z=passado(b,sup);
     temp.lerpVectors(a.choque,z.choque,sat((a.t-instante)/max(1e-9,a.t-z.t)));
     const d=.092+idade*(1.26+3.24*s.v);
     const largura=vapor?.28+.64*idade:.026+.059*s.p;
     gota(temp.x+s.c*d,nivel+.034+altura,temp.z+s.s*d,largura,
      escala*(vapor?.28:.92)*(1-idade),vapor?1:0,s.c,vy-g*idade,s.s)
    }
   }
  }

  function limpar(){
   for(const b of bicos){b.total=0;b.topo=0;b.nOndas=0}
   for(const a of [tronco,marola,nuvem])a.setDrawRange(0,0);
   raiz.visible=false
  }
  function atualizar(t,dt,jatos,velocidade,forca,noite,eco,reduzir,velocidadeJato=20){
   const f=sat(forca);
   anterior=tempo;tempo=t;
   nivel=ocean.position.y;
   const salto=t<anterior||t-anterior>.25||dt>.25;
   for(const b of bicos)b.entrada.setFromMatrixPosition(jatos[b.i].matrixWorld);
   if(salto||bicos.some(b=>b.total&&b.entrada.distanceToSquared(passado(b,0).p)>36))limpar();
   u.noite28.value=noite?1:0;
   u.tempo28.value=tempo*(reduzir?.25:1);
   u.altura28.value=renderer.domElement.height*.5;
   caras=vertices=pingos=quadras=0;
   for(const b of bicos){
    lancar(b,jatos[b.i],velocidade,velocidadeJato);
    const fim=trajetoria(b);
    tubo(b,fim,f,eco);
    mancha(b,f,eco);
    borrifo(b,fim,f,eco,reduzir)
   }
   for(const a of [faces,pos,norm,escoamento,terra,estado,gotas,aspecto,direcoes])a.needsUpdate=true;
   tronco.setDrawRange(0,caras);nuvem.setDrawRange(0,pingos);marola.setDrawRange(0,quadras*6);
   spray.visible=pingos>0;coluna.visible=espuma.visible=raiz.visible=true
  }
  limpar();
  return {raiz,atualizar,limpar}
 }
 return {criar}
})();
