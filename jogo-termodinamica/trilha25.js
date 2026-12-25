/* GPS do mapa ortográfico. O traçado segue o leito das ruas em coordenadas
   da cena. A espessura e a sinalização são medidas em pixels da interface. */
const trilha25=(()=>{
  'use strict';

  // Cada trecho se expande em um retângulo no plano da câmera. Os extremos
  // arredondados se sobrepõem, inclusive em retornos e esquinas muito agudas.
  const vertRua=`
    attribute vec4 trecho;
    uniform float escala;
    varying vec4 faixa;
    varying float projecao;
    void main(){
      vec4 p=modelViewMatrix*vec4(position,1.);
      vec2 frente=(modelViewMatrix*vec4(trecho.x,0.,trecho.y,0.)).xy;
      projecao=max(length(frente),.0001);
      frente/=projecao;
      float comprimento=trecho.z*projecao/escala;
      float raio=12.;
      faixa=vec4((uv.x*.5+.5)*comprimento+uv.x*raio,uv.y*raio,comprimento,trecho.w/escala);
      p.xy+=(frente*uv.x+vec2(-frente.y,frente.x)*uv.y)*raio*escala;
      gl_Position=projectionMatrix*p;
    }`;
  // O halo, a moldura de contraste e o miolo são compostos nessa ordem em
  // toda a rota. Assim a moldura nunca corta o encontro entre duas ruas.
  const fragRua=`
    uniform vec3 tinta;
    uniform float passo;
    varying vec4 faixa;
    varying float projecao;
    void main(){
      float x=faixa.x,y=abs(faixa.y),borda=min(x,faixa.z-x);
      float d=length(vec2(max(-borda,0.),y));
      vec3 marinho=vec3(.002,.011,.025);
      #if CAMADA == 0
        float a=max(d-4.,0.);
        gl_FragColor=vec4(tinta,.34*exp(-.049*a*a)*(1.-smoothstep(10.,12.,d)));
      #elif CAMADA == 1
        gl_FragColor=vec4(marinho,1.-smoothstep(4.6,5.65,d));
      #else
        float u=(mod(faixa.w+x/projecao-passo+24.,48.)-24.)*projecao;
        float seta=(1.-smoothstep(.75,1.68,abs(u+.98*y)))*
                   (1.-smoothstep(2.35,3.3,y))*smoothstep(1.,6.,borda);
        vec3 cor=mix(tinta,vec3(1.),.13*(1.-smoothstep(.1,2.6,y)));
        gl_FragColor=vec4(mix(cor,marinho,.94*seta),1.-smoothstep(2.93,3.76,d));
      #endif
      #include <colorspace_fragment>
    }`;
  const vertBase=`
    uniform float escala;
    varying vec2 local;
    void main(){
      vec4 p=modelViewMatrix*vec4(0.,0.,0.,1.);
      local=position.xy;
      p.xy+=local*escala;
      gl_Position=projectionMatrix*p;
    }`;
  const fragBase=`
    uniform float pulso;
    varying vec2 local;
    void main(){
      float r=length(local);
      vec3 menta=vec3(.055,.97,.74);
      vec3 fundo=mix(vec3(.002,.011,.025),vec3(.009,.07,.119),smoothstep(-18.,18.,local.y));
      float onda=(1.-smoothstep(.5,1.45,abs(r-21.-10.*pulso)))*(1.-pulso)*.7;
      float luz=.33*(1.-smoothstep(18.,29.,r))+onda;
      float disco=1.-smoothstep(19.6,20.65,r);
      float aro=smoothstep(15.7,16.8,r)*(1.-smoothstep(17.8,18.95,r));
      gl_FragColor=vec4(mix(menta,mix(fundo,menta,aro),disco),max(disco,luz));
      #include <colorspace_fragment>
    }`;
  // A seta conserva seu tamanho, mas a direção é a do veículo projetada na
  // câmera. O desnível entre as faces aparece ao inclinar o mapa.
  const vertAgulha=`
    uniform float escala;
    attribute vec3 pigmento;
    varying vec3 esmalte;
    void main(){
      vec4 p=modelViewMatrix*vec4(0.,0.,0.,1.);
      vec2 frente=normalize((modelViewMatrix*vec4(0.,0.,-1.,0.)).xy);
      vec2 cima=(modelViewMatrix*vec4(0.,1.,0.,0.)).xy;
      p.xy+=(vec2(frente.y,-frente.x)*position.x-frente*position.z+cima*position.y)*escala;
      esmalte=pigmento;
      gl_Position=projectionMatrix*p;
    }`;
  const fragAgulha=`
    varying vec3 esmalte;
    void main(){
      gl_FragColor=vec4(esmalte,1.);
      #include <colorspace_fragment>
    }`;
  function agulha(){
    const pos=[],cores=[];
    function face(a,b,c,hex){
      pos.push(...a,...b,...c);
      const cor=new T.Color(hex);
      for(let j=0;j<3;j++)cores.push(cor.r,cor.g,cor.b);
    }
    const ponta=[0,0,-13.7],esq=[-10.7,0,10.2],dir=[10.7,0,10.2],vinco=[0,2.15,3.85];
    const contorno=[ponta,esq,vinco,dir];
    for(let i=0;i<4;i++){
      const a=contorno[i],b=contorno[(i+1)%4],c=[a[0],-1.1,a[2]],d=[b[0],-1.1,b[2]];
      face(a,c,b,0x147381);face(c,d,b,0x0f5b71);
    }
    face(esq,ponta,vinco,0xffffff);face(ponta,dir,vinco,0xc1e5f0);
    face([-7.8,0,11.5],[0,1.5,6.95],[0,1,10.1],0x5affd9);
    face([7.8,0,11.5],[0,1.5,6.95],[0,1,10.1],0x1cdcb6);
    const g=new T.BufferGeometry();
    g.setAttribute('position',new T.Float32BufferAttribute(pos,3));
    g.setAttribute('pigmento',new T.Float32BufferAttribute(cores,3));
    return g;
  }
  function buffer(n){
    const g=new T.BufferGeometry(),indices=[];
    for(const [nome,k] of [['position',3],['trecho',4],['uv',2]]){
      g.setAttribute(nome,new T.BufferAttribute(new Float32Array(4*k*n),k).setUsage(T.DynamicDrawUsage));
    }
    for(let i=0;i<4*n;i+=4){
      indices.push(i,i+2,i+1,i+1,i+2,i+3);
      for(let j=0;j<4;j++)g.attributes.uv.setXY(i+j,j<2?-1:1,j%2?-1:1);
    }
    g.setIndex(indices);g.setDrawRange(0,0);
    return g;
  }
  function criar(scene){
    const grupo=new T.Group();
    grupo.name='GPS da orla';grupo.renderOrder=40250;grupo.visible=false;
    scene.add(grupo);
    const u={tinta:{value:new T.Color(0x59ffdd)},escala:{value:1},passo:{value:21},pulso:{value:1}};
    function malha(nome,g,v,f,camada){
      const m=new T.ShaderMaterial({vertexShader:v,fragmentShader:f,uniforms:u,
        defines:{CAMADA:camada},side:T.DoubleSide,transparent:true,depthTest:false,
        depthWrite:false,toneMapped:false,fog:false});
      m.forceSinglePass=true;
      const objeto=new T.Mesh(g,m);
      objeto.name=nome;objeto.frustumCulled=false;objeto.renderOrder=grupo.renderOrder+camada;
      grupo.add(objeto);return objeto;
    }
    let capacidade=8,g=buffer(capacidade);
    const camadas=['Aura','Contorno','Rota'].map((nome,k)=>malha(nome,g,vertRua,fragRua,k));
    for(const obj of camadas)obj.visible=false;
    const disco=malha('Origem',new T.PlaneGeometry(68,68),vertBase,fragBase,3);
    const ponteiro=malha('Rumo',agulha(),vertAgulha,fragAgulha,4);
    function tracar(pontos,cor=0x59ffdd){
      const n=Array.isArray(pontos)?pontos.length:0;
      if(n-1>capacidade){
        while(n-1>capacidade)capacidade*=2;
        const antigo=g;
        g=buffer(capacidade);
        for(const obj of camadas)obj.geometry=g;
        antigo.dispose();
      }
      const {position,trecho}=g.attributes;
      let anterior=null,distancia=0,q=0;
      for(let i=0;i<n;i++){
        const ponto=pontos[i];
        if(!ponto||!Number.isFinite(ponto.x)||!Number.isFinite(ponto.z)){anterior=null;continue;}
        if(anterior){
          const dx=ponto.x-anterior.x,dz=ponto.z-anterior.z,d=Math.hypot(dx,dz);
          if(d<.0001)continue;
          for(let j=0;j<4;j++){
            const p=j<2?anterior:ponto;
            position.setXYZ(q+j,p.x,.035,p.z);
            trecho.setXYZW(q+j,dx/d,dz/d,d,distancia);
          }
          q+=4;distancia+=d;
        }
        anterior=ponto;
      }
      u.tinta.value.setHex(cor);
      position.needsUpdate=true;trecho.needsUpdate=true;
      g.setDrawRange(0,q/4*6);
      for(const obj of camadas)obj.visible=q>0;
    }
    function atualizar(t,metrosPorPixel,calmo,origem=player){
      grupo.visible=true;
      u.escala.value=Number.isFinite(metrosPorPixel)&&metrosPorPixel>0?metrosPorPixel:1;
      u.passo.value=calmo?21:(21+t*15)%48;
      u.pulso.value=calmo?1:(t*.56)%1;
      disco.position.set(origem.x,.035,origem.z);
      ponteiro.position.copy(disco.position);
      ponteiro.rotation.y=origem.yaw;
    }
    function ocultar(){grupo.visible=false;}
    return {tracar,atualizar,ocultar};
  }
  return {criar};
})();
