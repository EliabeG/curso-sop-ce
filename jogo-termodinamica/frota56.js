'use strict';
// Costa Clara · ferramental comum dos automóveis. As coordenadas são locais,
// em metros, com a frente em −Z. Nenhum gerador consome a semente de mundo.
// Veículos civis. Cada contato pertence à instância atingida.
// O protótipo, as suas cópias e os eixos móveis permanecem intactos.
// As fissuras são compostas sobre triângulos copiados do vidro atingido.
// O mapa pertence apenas a essa janela, nunca ao molde ou ao material de fábrica.
const vidro87=(()=>{
 const {min,max,abs,hypot,cos,sin,PI}=Math;
 const registros=new WeakMap(),lim=(v,a,b)=>max(a,min(b,v));
 const raiz=o=>o?.car||o||chassi;
 const chave=ext=>ext===-1?'frente':ext===1?'tras':ext===-2?'esquerda':'direita';
 const ordem=['frente','tras','esquerda','direita'];
 function estado(o){
    const d=registros.get(raiz(o)),n=ordem.map(k=>d?.[k]||0);
    return {total:n[0]+n[1]+n[2]+n[3],frente:n[0],tras:n[1],laterais:n.slice(2)}
 }
 const objetos=o=>Array.from(registros.get(raiz(o))?.paineis.values()||[],a=>a.m).filter(Boolean);
 function aleatorio(s){
    let n=s|0;
    return ()=>{n=Math.imul(n,1664525)+1013904223|0;return (n>>>0)/4294967296}
 }
 function desenhar(p,a){
    const {canvas}=p,w=canvas.width,h=canvas.height,g=canvas.getContext('2d',{willReadFrequently:true});
    const {u,v,k,seed}=a,r=aleatorio(seed),tau=PI*2;
    const x=w*u,y=h*(1-v),laminado=p.ext===-1;
    const escala=w/1100,raio=w*(.13+.25*k)*(p.lado?1.22:1);
    g.save();g.beginPath();g.rect(4,4,w-8,h-8);g.clip();
    g.lineJoin='round';g.lineCap='round';
    function linha(lista,esp,op){
       g.beginPath();g.moveTo(lista[0][0],lista[0][1]);
       for(let i=1;i<lista.length;i++)g.lineTo(lista[i][0],lista[i][1]);
       const s=esp*escala;
       g.globalAlpha=op*.72;g.lineWidth=s*1.58;g.strokeStyle='#111d26';g.stroke();
       g.save();g.translate(-.55*s,-.69*s);g.globalAlpha=op;g.lineWidth=s;
       g.strokeStyle=r()<.28?'#b6d6db':'#f6fdff';g.stroke();g.restore()
    }
    function fenda(cx,cy,ang,d,esp,q,ramo){
       let px=cx,py=cy,b=ang;
       const lista=[[px,py]];
       for(let i=0;i<q;i++){
          const l=d/q*(.45+1.09*r());
          b+=.325*(r()-.5)+.18*(ang-b);
          const j=b+.35*(r()-.5);
          px+=l*cos(j);py+=l*sin(j);
          lista.push([px,py]);
          if(ramo&&i>1&&i<q-2&&r()<.17){
             fenda(px,py,j+(r()<.5?-1:1)*(.34+.77*r()),d*(.085+.22*r()),esp*.64,5,false)
          }
       }
       linha(lista,esp,.6+.37*r());return lista
    }
    // Vidro temperado. A concentração das fraturas acompanha a área atingida.
    if(!laminado){
       const passo=lim(w/(25+23*k),12,41);
       const col=Math.ceil(w/passo)+2,fil=Math.ceil(h/passo)+2,sitios=[];
       for(let j=0;j<fil;j++)for(let i=0;i<col;i++)sitios.push([(i-1+r())*passo,(j-1+r())*passo]);
       for(let j=1;j<fil-1;j++)for(let i=1;i<col-1;i++){
          const m=j*col+i,[cx,cy]=sitios[m],d=hypot(cx-x,cy-y)/raio;
          const peso=lim(1.34-d*.82+.34*k+.31*(r()-.5),.14*k,1);
          if(peso<.07||r()>peso+.24)continue;
          let poly=[[-2,-2],[2,-2],[2,2],[-2,2]].map(([u,v])=>[cx+passo*u,cy+passo*v]);
          for(let jj=max(0,j-2);jj<=min(fil-1,j+2);jj++)for(let ii=max(0,i-2);ii<=min(col-1,i+2);ii++){
             if(jj===j&&ii===i)continue;
             const [xx,yy]=sitios[jj*col+ii],dx=xx-cx,dy=yy-cy,b=(xx*xx+yy*yy-cx*cx-cy*cy)*.5;
             const q=[];
             for(let l=0;l<poly.length;l++){
                const A=poly[l],B=poly[(l+1)%poly.length],u=dx*A[0]+dy*A[1]-b,v=dx*B[0]+dy*B[1]-b;
                if(u<=0)q.push(A);
                if((u<0)!==(v<0))q.push([A[0]+(B[0]-A[0])*u/(u-v),A[1]+(B[1]-A[1])*u/(u-v)])
             }
             poly=q
          }
          if(poly.length<3)continue;
          poly.push(poly[0]);
          g.beginPath();g.moveTo(...poly[0]);for(const e of poly)g.lineTo(...e);
          g.fillStyle=r()<.34?'#102327':'#ddfaff';g.globalAlpha=peso*(.025+.15*r());g.fill();
          if(r()<.73)linha(poly,.65+.88*r(),peso*(.42+.36*r()))
       }
    }
    const n=Math.floor((laminado?10:6)+k*(laminado?13:7)),inicial=tau*r();
    for(let i=0;i<n;i++){
       const b=inicial+tau*(i+.59*r())/n;
       const l=raio*(.28+.87*r()+(i%5===0?.53:0));
       fenda(x,y,b,l,.95+r()*1.75,Math.ceil(l/(12*escala)),true)
    }
    // Arcos incompletos e estilhaços presos no centro do impacto.
    for(let i=0;i<16+21*k;i++){
       const b=tau*r(),l=raio*(.03+.48*r()**2),arco=.35+2.55*r(),lista=[];
       for(let j=0;j<12;j++){
          const f=b+j*arco/11,t=l*(.95+.105*r()+.115*sin(f*4.1+i));
          lista.push([x+t*cos(f),y+t*sin(f)])
       }
       linha(lista,.71+.97*r(),.48+.48*r())
    }
    for(let i=0;i<136+110*k;i++){
       const t=r()*tau,l=escala*(2+52*r()**2),d=escala*(1.1+5*r());
       const px=x+l*cos(t),py=y+l*sin(t);
       g.fillStyle=r()<.24?'#26384a':'#effeff';g.globalAlpha=.38+.59*r();
       g.beginPath();g.moveTo(px,py);g.lineTo(px+d*cos(t),py+d*sin(t));
       g.lineTo(px-d*.49*sin(t),py+d*.49*cos(t));g.fill()
    }
    g.restore();p.tex.needsUpdate=true
 }
 function vidro(p,g,interno=false){
   const m=new T.MeshBasicMaterial({map:p.tex,side:T.DoubleSide,transparent:true,opacity:interno?.78:1,
      toneMapped:false,depthWrite:false,polygonOffset:true,polygonOffsetFactor:-1,polygonOffsetUnits:-1});
   m.forceSinglePass=true;
   const o=new T.Mesh(g,m);
   o.name='Trincas · '+chave(p.ext)+(interno?' · interna':'');o.renderOrder=5;
   o.userData.trinca87=true;o.castShadow=false;o.receiveShadow=false;
   return o
 }
 function geometria(pos,uv,indices){
   const g=new T.BufferGeometry();
   g.setAttribute('position',new T.Float32BufferAttribute(pos,3));
   g.setAttribute('uv',new T.Float32BufferAttribute(uv,2));
   g.setIndex(indices);g.computeBoundingBox();g.computeBoundingSphere();
   return g
 }
 function gt(p){
   const lado=p.lado,fr=p.ext===-1;
   const base=lado?matrizGT56.porta(Math.sign(p.ext)):matrizGT56.vidro;
   if(!base)return null;
   const m=lado?base.children.find(q=>q.userData.metal56==='vidro'):base;
   if(!m)return null;
   const g=m.geometry,P=g.attributes.position,I=g.index;
   const pos=[],uv=[],idx=[],ids=new Map(),a=[],b=[];
   for(let i=0;i<I.count;i+=3){
     const j=I.getX(i);
     // Na peça central do Blender também há os dois vidros triangulares.
     if(!lado&&(fr?P.getZ(j)>=0:P.getZ(j)<.70||abs(P.getX(j))>.48))continue;
     for(let k=0;k<3;k++){
       const id=I.getX(i+k);
       let h=ids.get(id);
       if(h==null){
         h=ids.size;ids.set(id,h);
         const x=P.getX(id),y=P.getY(id),z=P.getZ(id);
         pos.push(x,y,z);
         a.push(lado?z:x);
         b.push(lado?y:fr?.53*y+.848*z:.454*y-.891*z)
       }
       idx.push(h)
     }
   }
   if(!idx.length)return null;
   const x0=min(...a),y0=min(...b),dx=max(...a)-x0,dy=max(...b)-y0;
   for(let k=0;k<a.length;k++)uv.push((a[k]-x0)/dx,(b[k]-y0)/dy);
   p.indices=Array.from(ids.keys());
   p.posFonte=P;p.versao=P.version;
   return {pai:m,g:geometria(pos,uv,idx)}
 }
 // O worker aplica a deformação depois do contato. Acompanhar os pontos
 // originais sem trocar a malha nem a textura que a cabine compartilha.
 function acompanhar(){
    const d=registros.get(chassi);if(!d)return;
    for(const p of d.paineis.values()){
       if(!p.m||p.lado||!p.indices)continue;
       const G=p.m.geometry,F=p.m.parent.geometry,A=G.attributes.position,B=F.attributes.position;
       if(B===p.posFonte&&p.versao===B.version)continue;
       for(let i=0;i<A.count;i++){
          const j=p.indices[i];A.setXYZ(i,B.getX(j),B.getY(j),B.getZ(j))
       }
       A.needsUpdate=true;G.computeBoundingBox();G.computeBoundingSphere();
       p.posFonte=B;p.versao=B.version;p.fonte=F
    }
 }
 function painelCivil(g,p){
   const m=g.children[2],geo=m.geometry,f=geo.userData.pa87?.[p.ext];
   if(!f)return null;
   const P=geo.attributes.position,pos=[],uv=[],idx=[];
   // A superfície original já inclui a deformação da chapa e a curvatura
   // da coluna A. Copiar só a grade atingida, na ordem de Lote.pele.
   for(let i=0;i<=f.n;i++)for(let j=0;j<=f.m;j++){
      const k=i*(f.m+1)+j,l=f.ini+k,t=i/f.n,v=j/f.m;
      let u=t;
      if(p.lado&&f.div){
         const corte=f.div[j];
         u=p.atras?(t-corte)/(1-corte):t/corte
      }
      pos.push(P.getX(l),P.getY(l),P.getZ(l));uv.push(u,v);
      if(i&&j){
         const b=k-f.m-2;
         idx.push(b,k-1,k,b,k,b+1)
      }
   }
   return {pai:m,g:geometria(pos,uv,idx)}
 }
 function destruir(m){
   if(!m)return;
   m.removeFromParent();m.geometry.dispose();m.material.dispose()
 }
 function instalar(g,p){
    if(g!==chassi&&g.userData.nivel56!==2){if(p.m)p.m.visible=false;return}
    const origem=g===chassi?matrizGT56.vidro:g.children[2];
    if(p.m&&p.fonte===origem?.geometry){p.m.visible=true;return}
    const q=g===chassi?gt(p):painelCivil(g,p);if(!q)return;
    destruir(p.m);p.m=vidro(p,q.g);p.fonte=origem?.geometry;q.pai.add(p.m)
 }
 function nivel(g){
    const d=registros.get(g);if(!d)return;
    for(const p of d.paineis.values())instalar(g,p)
 }
 function cabine(interior,icaro){
    const d=registros.get(chassi),p=d?.paineis.get('frente');if(!p)return;
    if(p.interno){p.interno.visible=icaro;return}
    if(!icaro)return;
    // A primeira pessoa usa montantes próprios no referencial do assento.
    // Projetar o mesmo mapa entre eles, atrás do retrovisor e à frente do capô.
    const pos=[],uv=[],idx=[],nx=18,ny=8;
    for(let j=0;j<=ny;j++)for(let i=0;i<=nx;i++){
       const u=i/nx,v=j/ny,f=2*u-1;
       pos.push(.288+f*(.881-.149*v),-.259+.439*v,
          -1.099+.773*v-.075*(1-f*f));
       uv.push(u,v);
       if(i&&j){
          const k=j*(nx+1)+i,b=k-nx-2;
          idx.push(b,k-1,k,b,k,b+1)
       }
    }
    p.interno=vidro(p,geometria(pos,uv,idx),true);interior.add(p.interno)
 }
 function marcar(o,ext,x,vel){
    const g=raiz(o),civil=g!==chassi,t=civil?g.userData.f56:null;
    const lado=abs(ext)===2,fr=ext===-1;
    const limiar=lado?8.4:fr?11.4:12.3;
    if(vel<limiar||!Number.isFinite(vel+x)||civil&&(!t||t.tipo===3&&(ext===1||lado&&x>.38)))return;
    if(!civil&&(!matrizGT56.vidro||lado&&abs(x)>.99))return;
    const div=lado&&civil?[.451,.489,.852,.404][t.tipo]:0;
    const plano=lado&&civil?(x-t.f0)/(t.t0-t.f0):0;
    const atras=!!(lado&&civil&&t.tipo<2&&plano>div);
    const nome=chave(ext),id=nome+(atras?'2':'');
    let d=registros.get(g);
    if(!d){d={paineis:new Map()};registros.set(g,d)}
    let p=d.paineis.get(id);
    if(!p){
       const w=lado?768:1024,canvas=document.createElement('canvas');
       canvas.width=w;canvas.height=lado?512:fr?608:512;
       const tex=new T.CanvasTexture(canvas);
       tex.colorSpace=T.SRGBColorSpace;tex.anisotropy=2;tex.name='Vidro · '+id;
       p={ext,lado,atras,canvas,tex,eventos:0};d.paineis.set(id,p)
    }
    if(p.eventos>=3)return;
    const k=lim((vel-limiar)/11,.08,1);
    const seed=(civil?(o.id+1)*4789:37131)+ext*121+Math.round(x*100)*89+p.eventos*1117;
    const rnd=aleatorio(seed);
    let u=lado?(civil?(atras?(plano-div)/(1-div):plano/div):x+.53):.50+x/(civil?2.19:1.94);
    u=lim(u+(rnd()-.5)*.126,.21,.79);
    // Origem na zona de flexão perto da base, preservando a linha de visão.
    const v=lado?.26+.30*rnd():.235+.148*rnd();
    desenhar(p,{u,v,k,seed});p.eventos++;d[nome]=(d[nome]||0)+1;
    instalar(g,p)
 }
 function soltar(o){
    const g=raiz(o),d=registros.get(g);if(!d)return false;
    for(const p of d.paineis.values()){
       destruir(p.m);destruir(p.interno);p.tex.dispose();
       p.canvas.width=p.canvas.height=1
    }
    registros.delete(g);return true
 }
 function auxiliar(g){
    const m=g.children[2];
    for(const o of [...m.children])if(o.userData.trinca87)m.remove(o)
 }
 return {acompanhar,marcar,soltar,estado,cabine,nivel,auxiliar,objetos(o){
    const lista=objetos(o);
    if(!o){const p=registros.get(chassi)?.paineis.get('frente');if(p?.interno)lista.push(p.interno)}
    return lista
 }}
})();
const frota85=(()=>{
 const {sin,cos,abs,exp,min,max,hypot,sign}=Math;
 const dados=new WeakMap(),pendentes=new WeakMap(),unidade=x=>min(1,max(0,x)),suave=x=>{x=unidade(x);return x*x*(3-2*x)};
 const massa=[1340,1860,2110,2240]; // kg estimados para ajuste de jogabilidade.
 function estado(o){
   const d=dados.get(o.car);
   return d?{total:d.total,frente:d.picos[0],tras:d.picos[1],laterais:d.picos.slice(2),ultimo:d.ultimo,tempo:d.tempo}
      :{total:0,frente:0,tras:0,laterais:[0,0],ultimo:null,tempo:0}
 }
 // O programa de pintura e os mapas continuam os mesmos nos carros intactos.
 function riscar(mat){
   const m=mat.clone(),anterior=mat.onBeforeCompile;
   m.color=mat.color;m.customProgramCacheKey=()=>mat.customProgramCacheKey()+'-impacto85';
   m.onBeforeCompile=s=>{
     anterior.call(mat,s);
     s.vertexShader='attribute vec4 raspado85; varying vec4 risco85;\n'+s.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\nrisco85=raspado85;');
     const antes=s.fragmentShader.includes('#include <opaque_fragment>')?'#include <opaque_fragment>':'#include <output_fragment>';
     s.fragmentShader=`
      varying vec4 risco85;
      float grao85(vec2 p){
         vec3 a=fract(p.xyx*vec3(.1031,.103,.0973));a+=dot(a,a.yzx+33.33);return fract((a.x+a.y)*a.z);
      }
      float manchas85(vec2 p){
         vec2 f=fract(p),i=floor(p);f=f*f*(3.-2.*f);
         return mix(mix(grao85(i),grao85(i+vec2(1.,0.)),f.x),mix(grao85(i+vec2(0.,1.)),grao85(i+vec2(1.)),f.x),f.y);
      }\n`+s.fragmentShader.replace(antes,`
       if(risco85.w>.025){
         vec2 uv85=vec2(risco85.x+.21*risco85.z,risco85.y+.25*abs(risco85.z)+.055*risco85.x);
         float fio85=manchas85(uv85*vec2(11.,263.)),textura85=manchas85(uv85*193.);
         float tira85=manchas85(uv85*vec2(8.,23.))*.43+.34*fio85+.23*textura85;
         float dano85=smoothstep(.783,.898,tira85+risco85.w*.457);
         // Transferência de tinta e abrasão no sentido do arrasto lateral.
         float flanco=smoothstep(.66,.86,abs(risco85.x))*(1.-smoothstep(1.84,2.12,abs(risco85.z)));
         vec2 uvL=vec2(risco85.z,risco85.y+.052*risco85.z+.012*sin(risco85.z*6.1));
         float rasgo=manchas85(uvL*vec2(4.,77.));
         float baseL=manchas85(uvL*vec2(3.3,13.8));
         float faixaL= .43*baseL+.46*rasgo+.11*textura85;
         dano85=mix(dano85,smoothstep(.84,.94,faixaL+.39*risco85.w),flanco);
         fio85=mix(fio85,rasgo*.65,flanco);
         textura85=mix(textura85,.64*baseL+.25*textura85,flanco);
         outgoingLight*=1.-(.26+.22*flanco)*risco85.w;
         outgoingLight=mix(outgoingLight,mix(vec3(.027,.024,.022),vec3(.55,.51,.46),smoothstep(.46,.91,textura85)),.83*dano85);
         outgoingLight+=vec3(.39,.38,.32)*smoothstep(.73,.95,fio85)*risco85.w;
       }\n`+antes)
   };
   return m
 }
 // Não atingir a caixa de roda, mesmo nos níveis em que o pneu integra a malha da carroceria.
 function ponto(d,x,y,z,r){
   r.x=x;r.y=y;r.z=z;r.d=0;
   const t=d.tipo,l=abs(x),u=abs(z),s=z<0?-1:1;
   if(y>t.y+.365||y<.068)return;
   const eixo=z<0?t.a:t.b;
   const roda=suave((l-.55)/.105)*(1-suave((hypot(y-t.r,z-eixo)-t.r-.047)/.113));
   if(roda>=1)return;
   const lista=d.zonas[z<0?0:1],lateral=d.zonas[x<0?2:3];
   const alta=1-suave((y-t.y+.022)/.36);
   if(lateral.length&&l>.54){
     let peso=0;
     for(const c of lateral)peso+=(1-peso)*c.f*exp(-(z-c.x)*(z-c.x)*c.inverso);
     peso*=suave((l-.54)/.28)*suave((y-.092)/.224)*(1-roda)*alta;
     // Região de compressão da porta e vincos do painel sob a maçaneta.
     const faixa=y-.51-.053*sin(z*3.8)-.094*z;
     const friso=.064*exp(-108*faixa*faixa)-.033*exp(-440*(faixa-.112)**2);
     r.x-=sign(x)*peso*(.161+friso+.027*sin(y*17+z*3.9)+.017*sin(z*11.6+y*4.2));
     r.y-=.029*peso;r.d=peso*.88
   }
   if(!lista.length||u<1.078)return;
   const frente=s<0,py=frente?t.placaF:t.placaT;
   // Coordenadas comuns para o suporte e o retângulo texturizado da placa.
   const placa=(1-suave((abs(y-py)-.087)/.164))*(1-suave((l-.242)/.245))*suave((u-1.924)/.237);
   const a=x*(1-placa),b=y+(py-y)*placa,c=u+((frente?2.212:2.19)-u)*placa;
   let f=0,torcao=0;
   for(const h of lista){
      const dx=a-h.x,q=h.f*exp(-dx*dx*h.inverso);
      f+=q*(1-f);torcao+=dx*q
   }
   if(f<.001)return;
   const borda=suave((abs(a)-.47)/.344),inicio=(frente?1.09:1.29)+borda*(frente?.41:.29);
   const zona=suave((c-inicio)/(2.276-inicio));
   const carga=f*(1-roda)*(1-suave((b-t.y+.022)/.36));
   const vinco=sin(10.2*a+.6*b+3.7*c)+.38*sin(29*a-5*b+3*c);
   const longo=zona*carga*(1-.39*borda);
   const topo=suave((b-t.y+.314)/.226)*(1-.76*borda);
   const q=c-(frente?1.726:1.864)+.085*torcao+.028*vinco;
   const dobra=(.128*exp(-q*q*19)-.058*exp(-q*q*191))*topo*carga;
   r.z-=s*longo*((frente?.257:.226)+.014*vinco+.015*sin(b*17+5*a));
   r.y+=dobra+longo*(.021*vinco-.041*topo+.012*sin(23*b+8*a));
   r.x+=.022*longo*torcao;
   r.d=max(r.d,min(1,longo*(.84+.16*sin(b*23+a*7))+.51*abs(dobra)))
 }
 function soltar(g){
   const d=dados.get(g);if(!d||!d.ativo)return;
   for(const a of d.ativo){
     if(a.o.geometry===a.g)a.o.geometry=a.base;
     if(a.mat&&a.o.material===a.mat)a.o.material=a.pintura
   }
   d.ativo=null
 }
 function limparMalhas(d){
   soltar(d.o.car);
   for(const l of d.niveis.values())for(const a of l){a.g.dispose();if(a.mat)a.mat.dispose()}
   d.niveis.clear()
 }
 function converter(o,i,d,n){
   const base=o.geometry,g=base.clone(),p=g.attributes.position,r={};
   const tinta=i===0&&n!==0;
   const cor=tinta?new T.BufferAttribute(new Float32Array(p.count*4),4):null;
   if(cor)g.setAttribute('raspado85',cor);
   for(let j=0;j<p.count;j++){
     const x=p.getX(j),y=p.getY(j),z=p.getZ(j);
     ponto(d,x,y,z,r);p.setXYZ(j,r.x,r.y,r.z);
     if(cor)cor.setXYZW(j,x,y,z,r.d);
     else if(n===0&&i===0&&r.d>0&&g.attributes.color){
       const C=g.attributes.color,k=1-.37*r.d;C.setXYZ(j,C.getX(j)*k,C.getY(j)*k,C.getZ(j)*k)
     }
   }
   if(g.attributes.normal)g.computeVertexNormals();
   g.computeBoundingBox();g.computeBoundingSphere();
   return {o,g,base,mat:tinta?riscar(o.material):null,pintura:o.material}
 }
 function aplicar(g,n){
   const d=dados.get(g);if(!d||!d.total)return;
   let lista=d.niveis.get(n);
   if(!lista){
     lista=[];
     for(const i of [0,1,2,3,4,11])lista.push(converter(g.children[i],i,d,n));
     d.niveis.set(n,lista)
   }
   d.ativo=lista;
   for(const a of lista){
      a.o.geometry=a.g;
      if(a.mat){a.mat.envMap=a.pintura.envMap;a.o.material=a.mat}
   }
 }
 function sinal(o,x,y,z){
   const d=dados.get(o.car);if(!d||!d.total)return null;
   const v={};ponto(d,x,y,z,v);return v
 }
 function amassar(o,ext,x,forca,largura){
   const g=o?.car,t=g?.userData?.f56;
   if(!t||![x,forca,largura].every(Number.isFinite)||forca<=0)return;
   // Registrar a pintura original antes mesmo da primeira passagem da câmera.
   if(g.userData.nivel56==null)frota56.detalhar(g,1);
   let d=dados.get(g);
   if(!d){
     d={o,tipo:t,total:0,niveis:new Map(),zonas:[[],[],[],[]],picos:[0,0,0,0],tempo:0,
        luzes:[o.halo,o.stop].filter(Boolean).map(l=>({l,base:l.position.clone()}))};
     dados.set(g,d)
   }
   const i=ext===-1?0:ext===1?1:ext===-2?2:3;
   const z=d.zonas[i],a=unidade(forca);
   let alvo=z.find(c=>abs(c.x-x)<.174);
   if(!alvo&&z.length>=5)alvo=z.reduce((u,v)=>abs(u.x-x)<abs(v.x-x)?u:v);
   const inv=1/(.51+.47*min(largura,1.32)+.29*a)**2;
   if(!alvo){alvo={x,f:0,inverso:inv};z.push(alvo)}
   const ant=alvo.f;alvo.f+=a*(1-alvo.f);alvo.inverso=min(inv,alvo.inverso);
   d.picos[i]=max(d.picos[i],alvo.f);d.total++;d.ultimo={ext,x,forca:a,largura};
   if(ant<1||!d.niveis.size){
     limparMalhas(d);aplicar(g,g.userData.nivel56??1);
     for(const {l,base} of d.luzes){
        const a=sinal(o,-.664,base.y,base.z),b=sinal(o,.664,base.y,base.z);
        l.position.set((a.x+b.x)/2,(a.y+b.y)/2,(a.z+b.z)/2)
     }
   }
   return d
 }
 function reparar(o){
   limpar86(o);
   const g=o?.car,d=dados.get(g);pendentes.delete(g);vidro87.soltar(o);if(!d)return false;
   limparMalhas(d);for(const {l,base} of d.luzes)l.position.copy(base);
   dados.delete(g);return true
 }
 // Impulso transversal e guinada. O eixo da faixa serve de referência
 // para a velocidade longitudinal até o motorista recuperar a direção.
 const derrapagens=new Map(),lim=(x,a)=>min(a,max(-a,x));
 const faixa=(o,p=o.car.position)=>p.z*o.fx-p.x*o.fz;
 const momento=o=>massa[o.car.userData.f56.tipo];
 function desviar(o,v,giro,q=0){
   let a=derrapagens.get(o);
   if(!a){
     const m=o.mudanca46;
     const meio=m?(m.fase<.5?m.inicio:m.fim):faixa(o);
     a={eixo:m?m.ang:o.ang,meio,v:0,w:0,tempo:0,parcela:0};
     derrapagens.set(o,a);o.mudanca46=null
   }
   a.v=lim(a.v+v,7.6);a.w=lim(a.w+giro,min(1.59,.365*abs(a.v)));
   a.parcela=q;a.tempo=0;
   o.freando=true;o.revisar46=1.2
 }
 function transversal(o,lado,braco,m,v,parcela,p,n,antes){
   // O braço mede a distância do centro à região atingida. O momento de
   // inércia é a aproximação de uma placa retangular homogênea, em kg.m².
   const t=o.car.userData.f56,I=m*((2*t.w)**2+4.64**2)/12;
   const r=lim(braco,1.55),J=1.12*v/(1/1510+1/m+r*r/I);
   desviar(o,-lado*J/m,-lado*r*J/I,parcela);
   const a=derrapagens.get(o);
   if(abs(n)>.7){
      const saida=sign(antes)*(antes+n*J/1510);
      p.v=sign(antes)*max(0,min(saida,.59*abs(a.v),3.35))
   }
   return J
 }
 function limpar86(o,retirada=false){
   const a=derrapagens.get(o);if(!a)return;
   if(retirada){
     if(o.fx)o.car.position.z=a.meio*o.fx;else o.car.position.x=-a.meio*o.fz;
     o.car.position.y=.015
   }
   o.car.rotation.y=o.ang=a.eixo;
   derrapagens.delete(o)
 }
 // A função de deslocamento com atrito seco e arrasto inclui a parada
 // dentro do passo. Usar o mesmo valor para a previsão e para o avanço real.
 function deslizar(v,t,k,f){
    if(!v||t<=0)return {s:0,v};
    const u=abs(v),b=f/k,h=min(t,Math.log1p(u/b)/k),r=exp(-h*k);
    return {s:sign(v)*((u+b)*(1-r)/k-b*h),v:sign(v)*max(0,(u+b)*r-b)}
 }
 const deslocamento=(o,dt)=>deslizar(derrapagens.get(o)?.v||0,dt,1.39,3.68).s;
 const lateral86=o=>derrapagens.get(o)?.v||0;
 // Testar os quatro eixos das duas caixas orientadas. Tanto a carroceria
 // quanto as luzes ficam no nó que realmente se move no mundo.
 function separacao(a,b){
   const x=b.x-a.x,z=b.z-a.z,c=abs(a.c*b.c+a.s*b.s),s=abs(a.s*b.c-a.c*b.s);
   return max(abs(x*a.c-z*a.s)-a.w-c*b.w-s*b.l,abs(x*a.s+z*a.c)-a.l-s*b.w-c*b.l,
              abs(x*b.c-z*b.s)-b.w-c*a.w-s*a.l,abs(x*b.s+z*b.c)-b.l-s*a.w-c*a.l)
 }
 function corpo(o){
    const p=o.car.position;
    return {x:p.x,z:p.z,c:cos(o.ang),s:sin(o.ang),w:o.car.userData.f56.w,l:2.32}
 }
 function livre(o,h,antes){
    const perto=p=>abs(h.x-p.x)<6.5&&abs(h.z-p.z)<6.5;
    const bate=b=>{const q=separacao(h,b);return q<0&&q<separacao(antes,b)-1e-8};
    for(const p of walking&&parked?[player,parked]:[player]){
       if(!perto(p))continue;
       const pe=walking&&p===player;
       if(bate({x:p.x,z:p.z,c:cos(p.yaw),s:sin(p.yaw),w:pe?.46:1.076,l:pe?.46:2.36}))return false
    }
    for(const b of traffic){
       if(o===b||b.retorno||!perto(b.car.position))continue;
       if(bate(corpo(b)))return b
    }
    for(const b of circulacao56.proximos83(h.x,h.z))
      if(bate({x:b.x,z:b.z,c:b.ca,s:b.sa,w:b.rx,l:b.rz}))return false;
    for(const x of [-h.w,h.w])for(const z of [-h.l,h.l]){
       const u=h.x+x*h.c+z*h.s,v=h.z-x*h.s+z*h.c;
       if(!circulacao56.faixa83(u,v)||circulacao56.cota83(u,v)>.1)return false
    }
    return true
 }
 function transmitir(o,a,b){
    // Transferir momento apenas uma vez na aproximação entre os flancos.
    const u=corpo(o),h=corpo(b),x=h.x-u.x,z=h.z-u.z;
    const alinhado=o.fx*b.fx+o.fz*b.fz;
    if(!alinhado||abs(x*o.fx+z*o.fz)>3.65)return;
    const lado=sign(z*o.fx-x*o.fz),r=(a.v-lateral86(b)*alinhado)*lado;
    if(r<1.05)return;
    const m=momento(o),n=momento(b),j=1.08*r/(1/m+1/n);
    const braco=lim((-x*h.s-z*h.c)*.5,1.57);
    const sentido=lado*alinhado;
    const v=j/n*sentido;
    desviar(b,v,v*braco/2.12);
    const intensidade=unidade((r-.85)/8.2);
    const db=amassar(b,-2*sentido,braco,intensidade,1.32);
    const da=amassar(o,2*lado,lim((x*u.s+z*u.c)*.5,1.57),intensidade*n/m,1.32);
    vidro87.marcar(b,-2*sentido,braco,r);
    vidro87.marcar(o,2*lado,lim((x*u.s+z*u.c)*.5,1.57),r);
    vidro87.nivel(o.car);vidro87.nivel(b.car);
    for(const d of [da,db])if(d){
       d.alerta=3.4;d.tempo=max(.95,d.tempo);d.espera=0;d.frear=7.1;
       d.ultimo={...d.ultimo,velocidade:r,impulso:j,secundario:true}
    }
    return lado*max(0,lado*a.v-j/m)
 }
 // Cada trecho de borracha une as posições reais de um pneu, inclusive
 // durante a rotação. O lote circular só nasce ao derrapar e tem tamanho fixo.
 let rastros=null;
 function iniciarMarcas(){
   const n=1536,g=new T.BufferGeometry();
   const pos=new T.BufferAttribute(new Float32Array(n*18),3);
   const dadosPista=new T.BufferAttribute(new Float32Array(n*24),4);
   pos.setUsage(T.DynamicDrawUsage);dadosPista.setUsage(T.DynamicDrawUsage);
   g.setAttribute('position',pos);g.setAttribute('banda',dadosPista);g.setDrawRange(0,0);
   const tempo={value:0};
   const mat=new T.ShaderMaterial({
     transparent:true,depthWrite:false,depthTest:true,toneMapped:false,side:T.DoubleSide,
     polygonOffset:true,polygonOffsetFactor:-1,polygonOffsetUnits:-1,uniforms:{agora:tempo},
     vertexShader:`attribute vec4 banda;
      varying vec4 vBanda;
      void main(){vBanda=banda;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}`,
     fragmentShader:`varying vec4 vBanda;
      uniform float agora;
      float ruido(vec2 p){
         vec3 h=fract(p.xyx*vec3(.1031,.103,.0973));h+=dot(h,h.yzx+33.33);return fract((h.x+h.y)*h.z);
      }
      void main(){
         float x=vBanda.x, y=vBanda.y;
         float g=ruido(floor(vec2(x*38.,y*232.)));
         float borda=1.-smoothstep(.66,.99,abs(x)+.07*g);
         float marcas=.76+.09*sin(35.*x+sin(32.*y)*.7)+.15*g;
         float cobertura=(1.-smoothstep(14.,28.,agora-vBanda.z))*borda*vBanda.w;
         gl_FragColor=vec4(.012,.012,.015,cobertura*marcas);
      }`
   });
   mat.forceSinglePass=true;
   const m=new T.Mesh(g,mat);m.frustumCulled=false;m.name='Derrapagens laterais';m.renderOrder=2;
   scene.add(m);
   return {m,g,n,pos,dadosPista,tempo,i:0,ultima:0}
 }
 function borracha(o,a,origem,dt){
   if(!dt||a.tempo>1.15||abs(a.v)<.44)return;
   const t=o.car.userData.f56,fim=corpo(o);
   const lote=rastros||(rastros=iniciarMarcas()),{pos,dadosPista,g,n,m,tempo}=lote;
   const anterior=a.metros||0;a.metros=anterior+hypot(fim.x-origem.x,fim.z-origem.z);
   for(const x of [-.858,.858])for(const z of [t.a,t.b]){
     const A=origem,B=fim;
     const ax=A.x+x*A.c+z*A.s,az=A.z-x*A.s+z*A.c,bx=B.x+x*B.c+z*B.s,bz=B.z-x*B.s+z*B.c;
     const arrasto=abs((bx-ax)*B.c-(bz-az)*B.s);
     if(arrasto<.001||arrasto/dt<.46)continue;
     const forca=.56*unidade((arrasto/dt-.46)/3.4);
     let j=lote.i*6;
     for(const k of [0,2,3,0,3,1]){
       const s=k%2===0?-1:1,b=k>1,h=b?B:A,l=.148*s;
       pos.setXYZ(j,(b?bx:ax)+h.s*l,.018,(b?bz:az)+h.c*l);
       dadosPista.setXYZW(j++,s,b?a.metros:anterior,tempo.value,forca)
     }
     lote.i=(lote.i+1)%n;
     g.setDrawRange(0,max(g.drawRange.count,j));m.visible=true;
     lote.ultima=tempo.value
   }
   pos.needsUpdate=dadosPista.needsUpdate=true
 }
 function avancar86(o,passo){
    const a=derrapagens.get(o);
    if(!a){
       o.car.position.x+=o.fx*passo;o.car.position.z+=o.fz*passo;frota56.rodar(o,passo);
       return
    }
    a.avanco=passo
 }
 function derrapar(dt){
    if(dt<=0)return;
    if(rastros&&rastros.m.visible){rastros.tempo.value+=dt;if(rastros.tempo.value-rastros.ultima>28)rastros.m.visible=false}
    if(!derrapagens.size)return;
    for(const [o,a] of derrapagens){
       if(o.retorno){limpar86(o);continue}
       const origem=corpo(o),p=o.car.position,t=dt*(1-a.parcela),longo=a.avanco||0;
       a.parcela=0;a.avanco=0;a.tempo+=t;
       const linear=deslizar(a.v,t,1.39,3.68),giro=deslizar(a.w,t,3.07,.48);
       let s=linear.s,r=giro.s;
       const delta=o.ang-a.eixo,desvio=faixa(o)-a.meio;
       const recuperando=a.tempo>1.08&&abs(a.v)<.03&&abs(a.w)<.01;
       if(recuperando&&longo>0){
         // Acertar a direção com a distância rodada. Um carro parado não
         // deve deslizar de volta para a faixa como se estivesse sobre gelo.
         const meta=lim(Math.atan2(desvio,3.55),.416);
         r=lim((meta-delta)*(1-exp(-longo*1.66)),.87*dt);
         s=-longo*sin(delta+r*.5);
         if(abs(desvio)<.006&&abs(delta)<.004){s=-desvio;r=-delta}
       }
       const passos=max(1,Math.ceil((abs(s)+abs(longo)+2.65*abs(r))/.082));
       let rodado=0,bloqueio=false;
       for(let i=0;i<passos;i++){
          const sx=-o.fz*s/passos,sz=o.fx*s/passos;
          const x=p.x+o.fx*longo/passos,z=p.z+o.fz*longo/passos;
          const antes=corpo(o),ang=o.ang+r/passos;
          const alvo={...antes,x:x+sx,z:z+sz,c:cos(ang),s:sin(ang)};
          const ok=livre(o,alvo,antes);
          if(ok!==true){
            // Refinar o último trecho livre até a face de contato.
            let lo=0,hi=1;
            for(let k=0;k<8;k++){
               const j=(lo+hi)/2,ac=o.ang+j*r/passos;
               const h={...antes,x:p.x+j*(alvo.x-p.x),z:p.z+j*(alvo.z-p.z),c:cos(ac),s:sin(ac)};
               if(livre(o,h,antes)===true)lo=j;else hi=j
            }
            p.x+=lo*(alvo.x-p.x);p.z+=lo*(alvo.z-p.z);o.ang+=lo*r/passos;
            rodado+=lo*longo/passos;
            const outro=ok&&ok.car?ok:null;
            a.v=deslizar(a.v,t*(i+lo)/passos,1.39,3.68).v;
            const proxima=outro?transmitir(o,a,outro):0;
            if(outro&&proxima!=null){
               const d=derrapagens.get(outro);
               if(d)d.parcela=1-t/dt*(1-(i+lo)/passos)
            }
            a.w=0;a.v=proxima||0;
            if(longo>0){o.speed=0;o.freando=true}
            bloqueio=true;break
          }
          o.ang=ang;p.x=alvo.x;p.z=alvo.z;rodado+=longo/passos
       }
       borracha(o,a,origem,t);
       if(!bloqueio){a.v=linear.v;a.w=giro.v}
       o.car.rotation.y=o.ang;frota56.rodar(o,rodado);
       if(recuperando&&abs(faixa(o)-a.meio)<.0001&&abs(o.ang-a.eixo)<.0001)limpar86(o)
    }
 }
 // Impulso em função da velocidade relativa no primeiro ponto de contato.
 function impacto(p,h,n,antes,v,parcela){
    const o=h.o.t,g=o.car,t=g.userData.f56;
    if(!t||v<=0)return;
    const nx=h.nx,nz=h.nz,direcao=o.fx*nx+o.fz*nz;
    const m=massa[t.tipo],gt=1510,impulso=1.185*v/(1/gt+1/m);
    const livre=h.o.v85-direcao*impulso/m;
    const retido=o.v<=.01,rapidez=retido?min(2.9,livre):livre;
    const antigo=h.o.v85;
    o.speed=max(0,min(h.o.limite85,34,rapidez));o.freando=true;
    if(abs(n)>.7&&!retido&&direcao<-.67&&livre>0){
      // No alcance, os dois continuam se movendo. Deixar margem para a
      // próxima fração de passo quando o alvo atingiu o limite de velocidade.
      const proj=antes+n*impulso/gt;
      p.v=sign(antes)*min(abs(antes),max(0,sign(antes)*proj),max(0,(abs(direcao)*o.speed-.09)/abs(n)))
    }
    pendentes.set(g,{anterior:antigo,parcela});
    if(v<1.72)return;
    const c=h.o.ca,s=h.o.sa,l=nx*c-nz*s,k=nx*s+nz*c;
    const a=sin(p.yaw),b=cos(p.yaw),ext=abs(k)>=abs(l)?sign(k):2*sign(l);
    const dx=p.x-h.o.x,dz=p.z-h.o.z;
    const x=abs(ext)===1?max(-t.w,min(t.w,dx*c-dz*s)):max(-1.84,min(1.84,dx*s+dz*c));
    const largura=abs(ext)===1?abs(c*b+s*a)*1.076+abs(a*c-b*s)*2.36:1.03;
    const d=amassar(o,ext,x,unidade((v-1.6)*2*gt/((gt+m)*16.2)),largura);
    if(!d)return;
    d.alerta=3.4;d.tempo=.46+min(.92,v*.047);d.frear=retido?10.6:5.6+min(3,v*.19);
    d.espera=retido?0:.105;
    const J=abs(ext)===2?transversal(o,sign(-o.fz*nx+o.fx*nz)||sign(l),x,m,v,parcela,p,n,antes):impulso;
    d.ultimo={...d.ultimo,velocidade:v,antes:antigo,depois:o.speed,impulso:J};
    vidro87.marcar(o,ext,x,v);vidro87.nivel(g)
 }
 function velocidade(o,dt,espaco,teto){
    const d=dados.get(o.car);
    if(pendentes.has(o.car)&&(!d||d.tempo<=0)){
      if(d?.alerta>0)d.alerta=max(0,d.alerta-dt);
      return min(o.speed,Math.sqrt(max(0,11.6*espaco)))
    }
    if(!d)return null;
    if(d.alerta>0)d.alerta=max(0,d.alerta-dt);
    if(d.tempo<=0)return null;
    d.tempo=max(0,d.tempo-dt);
    const seg=Math.sqrt(max(0,11.6*espaco));
    const proxima=d.espera>0?o.speed:max(0,o.speed-d.frear*dt);
    d.espera=max(0,d.espera-dt);
    return min(seg,proxima)
 }
 function metros(o,dt){
    const d=pendentes.get(o.car);
    if(!d||dt<=0)return dt*o.speed;
    const q=d.parcela;pendentes.delete(o.car);
    return dt*(q*d.anterior+(1-q)*o.speed)
 }
 function pisca(o){
    const d=dados.get(o.car);
    return d?.alerta>.000001?(3.4-d.alerta+.000001)%.68<.34:null
 }
 function auxiliar(origem,copia){
   const d=dados.get(origem);if(!d)return;
   for(const {l,base} of d.luzes){
     const o=copia.children[origem.children.indexOf(l)];if(o)o.position.copy(base)
   }
   for(const a of d.ativo||[]){
     const o=copia.children[origem.children.indexOf(a.o)];if(!o)continue;
     o.geometry=a.base;if(a.mat)o.material=a.pintura
   }
 }
 const curvas=[.149,.118,.063,.082];
 const ponta=(tipo,x,z)=>z+(z<0?1:-1)*max(0,(abs(z)-1.81)/.39)**2*x*x*curvas[tipo];
 return {deslocamento,lateral86,limpar86,avancar86,derrapar,desviou:o=>derrapagens.has(o),ponta,metros,pisca,auxiliar,estado,aplicar,soltar,sinal,amassar,reparar,impacto,velocidade}
})();
const frota56=(()=>{
 const {cos,sin,abs,max,min,sqrt}=Math,lados=[-1,1];
 const preto=0x090d13,feltro=0x151b25,grafite=0x282f3a,cromo=0xbac7cd,aco=0x697980;
 const cacheCores=new Map();
 const cor=c=>{
  if(!cacheCores.has(c))cacheCores.set(c,new T.Color(c));
  return cacheCores.get(c)
 };
 const pinturaDePecas=paint(0xffffff,{vertexColors:true,shininess:58,specular:0x262b35,side:T.DoubleSide});
 const serie=(n,f)=>Array.from({length:n+1},(_,i)=>f(i/n));
 // Malhas indexadas. Cada lote une as peças do mesmo acabamento antes do
 // envio à GPU. A solda é local a cada superfície para manter os vincos.
 class Lote{
  constructor(colorido=true){this.p=[];this.i=[];this.c=colorido?[]:null}
  pele(c,n,m,f,inverter=false){
   const base=this.p.length/3,t=this.c&&cor(c),idx=this.i;
   for(let a=0;a<=n;a++)for(let b=0;b<=m;b++){
    const q=f(a/n,b/m);
    this.p.push(q[0],q[1],q[2]);
    if(t)this.c.push(t.r,t.g,t.b);
    if(a&&b){
     const k=base+(a-1)*(m+1)+b-1,l=k+m+1;
     if(inverter)idx.push(k,k+1,l+1,k,l+1,l);
     else idx.push(k,l,l+1,k,l+1,k+1)
    }
   }
  }
  face(c,a,b,d,e){
   this.pele(c,1,1,(u,v)=>u?(v?d:b):(v?e:a))
  }
  bloco(c,x,y,z,w,h,d,rx=0,ry=0,rz=0){
   const q=[],o=V(),r=rx||ry||rz?new T.Euler(rx,ry,rz):null;
   for(let i=0;i<8;i++){
    o.set((i&1?.5:-.5)*w,(i&2?.5:-.5)*h,(i&4?.5:-.5)*d);
    if(r)o.applyEuler(r);
    q.push([x+o.x,y+o.y,z+o.z])
   }
   for(const [a,b,f,e] of [[0,2,3,1],[4,5,7,6],[1,3,7,5],[0,4,6,2],[2,6,7,3],[0,1,5,4]])
    this.face(c,q[a],q[b],q[f],q[e])
  }
  oval(c,x,y,z,w,h,d,n=10,m=6,rx=0){
   this.pele(c,n,m,(u,v)=>{
    const a=u*TAU,b=(v-.5)*PI,k=cos(b);
    const yy=h*sin(b),zz=d*sin(a)*k;
    return [x+w*cos(a)*k,y+yy*cos(rx)-zz*sin(rx),z+zz*cos(rx)+yy*sin(rx)]
   },true)
  }
  // O referencial do tubo acompanha a curva sem girar em torno da tangente.
  fio(c,p,r=.007,n=4){
   const pontos=p.map(a=>V(...a)),u=V(),v=V(),d=V();
   this.pele(c,p.length-1,n,(a,b)=>{
    const i=Math.round(a*(p.length-1)),o=pontos[i];
    if(!b){
     d.subVectors(pontos[min(p.length-1,i+1)],pontos[max(0,i-1)]).normalize();
     if(!i)u.copy(abs(d.y)<.93?V(0,1,0):V(1,0,0));
     v.crossVectors(d,u).normalize();u.crossVectors(v,d).normalize()
    }
    const j=r*cos(TAU*b),k=r*sin(TAU*b);
    return [o.x+j*u.x+k*v.x,o.y+j*u.y+k*v.y,o.z+j*u.z+k*v.z]
   },true)
  }
  // Torno em torno do semieixo local X. x e r definem um perfil de revolução.
  torno(c,s,x,y,z,p,n=32){
   this.pele(c,n,p.length-1,(a,b)=>{
    const [k,r]=p[Math.round(b*(p.length-1))];
    return [s*(x+k),y+r*cos(a*TAU),z+r*sin(a*TAU)]
   },s<0)
  }
  geometria(){
   const g=new T.BufferGeometry();
   g.setAttribute('position',new T.Float32BufferAttribute(this.p,3));
   if(this.c)g.setAttribute('color',new T.Float32BufferAttribute(this.c,3));
   g.setIndex(this.i);g.computeVertexNormals();g.computeBoundingSphere();
   return g
  }
  montar(p,m=pinturaDePecas,nome='',sombra=false){
   const o=mesh(this.geometria(),m,0,0,0,p,sombra);
   o.name=nome;return o
  }
 }
 // Placas fictícias do jogo. Não há dados de veículos ou pessoas reais.
 function imprimir(c,id){
  c.fillStyle='#0c121a';c.fillRect(0,0,512,160);
  c.fillStyle='#f1f4f2';c.beginPath();c.roundRect(4,4,504,152,12);c.fill();
  c.fillStyle='#063a95';c.beginPath();c.roundRect(4,4,504,31,[12,12,0,0]);c.fill();
  c.textAlign='center';c.fillStyle='#fff';c.font='bold 25px Arial';c.fillText('B R A S I L',256,29);
  c.font='bold 13px Arial';c.fillText('MERCOSUL',63,25);
  c.fillStyle='#00a85c';c.fillRect(444,7,42,25);
  c.fillStyle='#ffdb25';c.beginPath();c.moveTo(446,19);c.lineTo(465,8);c.lineTo(484,19);c.lineTo(465,31);c.fill();
  c.fillStyle='#123780';c.beginPath();c.arc(465,19,7,0,TAU);c.fill();
  c.fillStyle='#111923';c.font='bold 117px monospace';c.fillText(id,260,135,425);
  c.font='bold 17px Arial';c.fillText('BR',24,144);
  for(const x of [22,487]){
   c.fillStyle='#212732';c.beginPath();c.arc(x,49,6,0,TAU);c.fill();
   c.fillStyle='#98a0a7';c.fillRect(x-3,46,6,3)
  }
  c.fillStyle='#222936';for(let i=0;i<8;i++)for(let j=0;j<8;j++)if((i*19+j*7+i*j)%13<6)c.fillRect(13+i*3,66+j*3,3,3);
  c.strokeStyle='#879296';c.lineWidth=2;c.beginPath();c.roundRect(5,5,502,150,12);c.stroke()
 }
 function placa(id){return texture(512,160,c=>imprimir(c,id))}
 let atlas;
 function emplacar(o,id){
  if(!atlas){
   atlas=texture(1536,1440,c=>{
    for(let k=0;k<192;k++){
     c.save();c.scale(.375,.375);c.translate((k%8)*512,Math.floor(k/8)*160);
     const n=(k*139+37)%1000;
     imprimir(c,['CST','DUN','ORL','CEV','MAR','VNT','SOP','BCS'][k%8]+n%10+String.fromCharCode(65+(k*7)%26)+String(Math.floor(n/10)).padStart(2,'0'));
     c.restore()
    }
   });
   atlas.wrapS=atlas.wrapT=T.ClampToEdgeWrapping
  }
  const t=o.userData.f56,g=new T.BufferGeometry(),p=[],uv=[];
  const u=(id%8)/8,v=1-Math.floor(id%192/8)/24;
  for(const dir of lados){
   const y=dir<0?t.placaF:t.placaT,z=dir<0?-2.235:2.211;
   for(const i of lados)for(const j of lados){
    p.push(.214*dir*i,y+j*.066,z);
    uv.push(u+(1+i*.986)/16,v-(1-j*.967)/48)
   }
  }
  g.setIndex([0,2,3,0,3,1,4,6,7,4,7,5]);
  g.setAttribute('position',new T.Float32BufferAttribute(p,3));
  g.setAttribute('uv',new T.Float32BufferAttribute(uv,2));
  const placa=o.getObjectByName('Placas');
  placa.geometry=g;placa.material.map=atlas
 }
 // Contato dos quatro pneus e oclusão sob o assoalho, em uma só projeção.
 const sombras=new Map();
 function contato(p,x,a,b,l=4.4){
  const chave=[x,a,b,l].join('/');
  if(!sombras.has(chave)){
   const mapa=texture(192,320,(c,w,h)=>{
    c.translate(w/2,h/2);c.scale(w/3.9,h/6.6);
    for(let i=0;i<25;i++){
     const k=i/24,dx=x+.79-.94*k,dz=l/2+.85-1.17*k;
     c.fillStyle='rgba(9,10,20,'+(.009+.26*k*k)+')';
     c.beginPath();c.roundRect(-dx,-dz,2*dx,2*dz,.38+.24*(1-k));c.fill()
    }
    for(const s of lados)for(const z of [a,b]){
     const r=c.createRadialGradient(s*x,z,.06,s*x,z,.44);
     r.addColorStop(0,'#020410fc');r.addColorStop(.32,'#06030cd6');r.addColorStop(1,'#08061100');
     c.fillStyle=r;c.fillRect(s*x-.45,z-.45,.9,.9)
    }
   });
   sombras.set(chave,flat(0xffffff,{map:mapa,transparent:true,depthWrite:false}))
  }
  const o=mesh(plane,sombras.get(chave),0,.026,0,p,false);
  o.rotation.x=-PI/2;o.scale.set(3.9,6.6,1);o.receiveShadow=false;o.name='Contato';
  return o
 }
 // Interior: partes altas dos bancos, apoios de cabeça, volante, espelho e
 // painel. O assoalho fica abaixo da linha de cintura e não duplica a cabine.
 function cabine(l,y,h,z,esporte,acento,largura=.41){
  const k=h-y,b=y+.47*k,a=b+.16*k;
  l.bloco(0x101621,0,y-.01,z-.018,1.55,.067,1.35);
  for(const s of lados){
   const x=s*largura;
   l.oval(0x232932,x,b-.16*k,z+.19,.242,.337*k,.107,12,6,.16);
   for(const j of lados){
    l.oval(preto,x+j*.177,b-.18*k,z+.133,.071,.317*k,.104,8,5,.16);
    l.fio(acento,[[x+j*.157,y,z+.05],[x+j*.165,b-.055,z+.073],[x+j*.134,b+.04,z+.114]],.006);
    if(!esporte)l.bloco(aco,x+j*.071,b+.039,z+.191,.013,.122,.014)
   }
   l.oval(0x1e242e,x,a,z+.221,esporte?.142:.148,k*.185,.087,12,6,.18);
   if(esporte){
    l.oval(feltro,x,b+.063,z+.186,.17,.11,.094);
    for(const j of lados)l.bloco(acento,x+j*.09,b+.032,z+.112,.067,.034,.028)
   }
  }
  const v=z-.399;
  l.oval(0x151b24,0,y+.007,v-.055,.746,.075,.245,16,6);
  l.oval(0x0c1016,-largura,y+.056,v-.039,.22,.096,.148);
  l.bloco(grafite,0,y+.084,v+.054,.246,.103,.022,-.18);
  l.bloco(0x365366,0,y+.087,v+.064,.225,.084,.012,-.18);
  l.fio(0x151a23,serie(22,u=>[-largura+.162*cos(u*TAU),y+.093+.151*sin(u*TAU),v+.172-.047*sin(u*TAU)]),.018,6);
  l.oval(0x11151d,-largura,y+.093,v+.165,.069,.054,.038);
  for(const s of lados)l.fio(aco,[[-largura+s*.033,y+.084,v+.181],[-largura+s*.153,y+.098,v+.165]],.013);
  l.fio(grafite,[[0,h-.088,z-.387],[0,h-.172,z-.342]],.018);
  l.oval(preto,0,h-.177,z-.336,.128,.04,.024);
  l.oval(aco,0,h-.178,z-.316,.109,.031,.008)
 }
 function piloto(y,h,z,esporte,acento,largura=.41){
  const l=new Lote(),x=-largura,k=h-y;
  const alto=y+k*(esporte?.582:.515);
  l.oval(grafite,x,y+.158*k,z,.226,k*.305,.119);
  l.oval(esporte?feltro:0x7e5542,x,y+.366*k,z-.019,.068,.193*k,.069);
  for(const s of lados){
   l.fio(grafite,[[x+.16*s,y+.26*k,z],[x+.192*s,y+.13*k,z-.131],[x+.145*s,y+.21*k,z-.21]],.046,6);
   l.oval(esporte?preto:0xa2694f,x+.145*s,y+.233*k,z-.215,.039,.047,.049,7,5)
  }
  if(esporte){
   l.oval(0xbac2c7,x,alto,z-.026,.144,.149,.166,16,9);
   l.oval(0x071322,x,alto+.009,z-.113,.141,.064,.093,14,7);
   l.oval(acento,x,alto-.067,z-.141,.109,.054,.064);
   l.fio(0x48798a,serie(12,k=>[x+.137*cos(PI*k),alto+.031,z-.113-.092*sin(PI*k)]),.008);
   l.fio(acento,serie(12,k=>[x+.062,alto+.137*sin(PI*k),z-.026+.148*cos(PI*k)]),.012)
  }else{
   l.oval(0x8c5845,x,alto,z-.042,.097,.126,.11,12,8);
   l.oval(0x855440,x,alto-.041,z-.108,.073,.082,.052);
   l.oval(0x714735,x,alto-.019,z-.15,.023,.034,.027,7,5);
   l.oval(0x271f20,x,alto+.057,z-.032,.104,.089,.11);
   l.oval(0x1f1b1c,x,alto+.018,z+.01,.102,.096,.087);
   for(const s of lados){
    l.oval(0x161f29,x+.041*s,alto+.009,z-.14,.044,.024,.016,8,4);
    l.fio(preto,[[x+.076*s,alto+.013,z-.139],[x+.097*s,alto+.017,z-.048]],.006)
   }
   l.fio(feltro,[[x-.184,y+.356*k,z-.077],[x+.069,y+.057*k,z-.127]],.023)
  }
  return l
 }

 // Rodas forjadas em Y. O cubo e os braços recebem a tinta editável do Ícaro.
 // As pinças estão presas à manga de eixo, fora do conjunto giratório.
 function raios(l,c,s,r,x,altura,z,n,bifurca,esporte=false){
  for(let i=0;i<n;i++)for(const lado of bifurca?lados:[1]){
   const t=TAU*i/n;
   const p=(u,v,d)=>{
    const raio=r*(.206+.79*u);
    const a=t+(bifurca?lado*(.032+.136*u*u):.12*u)+((bifurca?.012:.018)/r)*(v*2-1)/(.35+u*.53);
    const b=x+(esporte?.009:.006)*sin(u*PI)-.014*(1-u)**5+d;
    return [s*b,altura+raio*cos(a),z+raio*sin(a)]
   };
   const m=esporte?5:3;
   l.pele(c,m,2,(u,v)=>p(u,v,-.005*(2*v-1)**2),s<0);
   for(const j of [0,1])l.pele(c,m,1,(u,v)=>p(u,j,-.005-v*.026),j?s>0:s<0);
   if(esporte)l.pele(c,5,1,(u,v)=>p(u,1-v,-.033),s<0)
  }
 }
 function rodaCivil(tipo,s,r,nivel){
  const l=new Lote(),j=tipo===0?.744:tipo===3?.606:.667,h=j*r,n=nivel===2?28:16;
  l.torno(feltro,s,0,0,0,[[-.114,.73*r],[-.108,.925*r],[-.08,r],[.076,r],[.107,r-.018],[.116,r-.047],[.112,h-.006]],n);
  l.torno(preto,s,0,0,0,[[.115,h],[.111,h-.013],[.073,h-.021],[.073,0]],n);
  l.torno(cromo,s,0,0,0,[[.11,h],[.119,h-.004],[.114,h-.016]],n);
  l.torno(0x49535f,s,0,0,0,[[.085,h*.79],[.089,h*.76],[.089,h*.211]],n);
  l.torno(aco,s,0,0,0,[[.105,.07],[.12,.064],[.124,0]],12);
  if(nivel===2){
   l.torno(grafite,s,0,0,0,[[.114,r-.063],[.118,r-.057],[.115,r-.052]],n);
   l.torno(preto,s,0,0,0,[[.124,.032],[.126,0]],12);
   for(let i=0;i<5;i++){
    const a=i*TAU/5;
    l.bloco(cromo,s*.124,.049*cos(a),.049*sin(a),.01,.012,.013,a)
   }
   for(const y of [-.054,.003,.057])l.torno(preto,s,0,0,0,[[y-.004,r+.001],[y+.004,r+.001]],n);
   veicular57.pneu(l,tipo,s,r,h)
  }
  raios(l,tipo===2?0x8a959e:0xbcc8d2,s,h,.112,0,0,tipo===3?8:tipo===2?6:5,nivel===2&&tipo<2);
  return l.geometria()
 }
 const modelos=[
  // Cintura, teto, meia largura, pneu, eixos e bases das colunas A e C.
  ['Sedã',.887,1.432,.938,.341,-1.342,1.339,-1.182,-.368,.763,1.696,.737],
  ['SUV',1.004,1.669,.958,.378,-1.36,1.358,-1.235,-.493,1.51,2.083,.801],
  ['Picape',1.015,1.622,.968,.374,-1.36,1.413,-1.146,-.466,.482,.735,.791],
  ['Furgão',1.125,2.056,.953,.372,-1.314,1.377,-1.486,-.738,1.992,2.145,.837]
 ].map(([nome,y,h,w,r,a,b,f0,f1,t1,t0,teto],tipo)=>({nome,y,h,w,r,a,b,f0,f1,t1,t0,teto,tipo,
  placaF:tipo===0?.442:.488,placaT:tipo===0?.586:tipo===1?.709:tipo===2?.401:.58,
  farol:y-[.232,.211,.201,.279][tipo],lanterna:y-.096}));
 const moldes=[],estacionados=[],ponto=V(),originais=new WeakMap(),distantes=new Map();
 const pinturaDistante=matte(0xffffff,{side:T.DoubleSide,vertexColors:true});
 let materialPlaca,guarnicao,janela;
 function civil(d,nivel){
  const {tipo,y,h,w,r,a,b,f0,f1,t0,t1,teto}=d;
  const van=tipo===3,suv=tipo===1,pic=tipo===2,seda=tipo===0,perto=nivel===2,longe=nivel===0;
  const tinta=new Lote(false),fixo=new Lote(),vidros=new Lote(false),frente=new Lote(false),tras=new Lote(false);
  const cava=r+.037;
  const frenteZ=-2.201,trasZ=2.183;
  const ponta=(x,z)=>frota85.ponta(tipo,x,z);
  const largura=z=>w-.021*max(0,1-(z/.94)**2)-(pic?.055:seda?.093:.081)*max(0,(abs(z)-1.744)/.46)**2;
  const base=z=>(seda?.159:.207)+.081*max(0,(abs(z)-1.774)/.46)**2;
  const cintura=z=>y+.028*z+.023*cos(z*.83)-(seda?.087:suv?.056:pic?.018:.109)*max(0,(-z-1.459)/.759)**2-.055*max(0,(z-1.9)/.31)**2;
  const topo=(f,z)=>{
   const k=abs(f),x=f*largura(z),borda=max(0,(k-.862)/.138);
   const p=clamp((-z-.91)/.441,0,1);
   const nervura=pic?.051*clamp((.584-k)/.139,0,1):suv?.024*cos(k*TAU)-.024:seda?-.032*sin(k*PI)**2:-.027*(1-k*k);
   return [x,cintura(z)+.037*(1-k*k)+.022*max(0,1-abs(k-.736)/.208)-.061*borda*borda+p*nervura,ponta(x,z)]
  };
  const lateral=(s,z,u,arco=false,desvio=0)=>{
   const dis=min(abs(z-a),abs(z-b)),corte=arco?r+sqrt(max(0,cava*cava-dis*dis)):base(z);
   // Na transição do arco as duas superfícies partilham uma geratriz reta,
   // mesmo com discretizações diferentes do topo do vão até a soleira.
   const livre=clamp((dis-cava)/.127,0,1),blend=clamp(abs(dis-cava)/.138,0,1);
   const linha=.009*max(0,1-abs(u-.817)/.078);
   const x=largura(z)+blend*(.014*sin(PI*u)+linha)-livre*(.076*(1-u)**4+.038*sin(PI*u)**2*max(0,1-(z/.942)**2));
   return [s*(x+desvio),mix(corte,cintura(z)-.061,u),ponta(x,z)]
  };
  const deg=perto?14:longe?4:6;
  const tetoFrente=(t,f)=>mix(f0,f1,t)-(.116+.022*t)*(1-f*f)-.032*sin(t*PI);
  const tetoTras=(t,f)=>mix(t0,t1,t)+(van?.015:suv?.05:.089)*(1-f*f)+.036*sin(t*PI);
  const janelaPonto=(s,u,t)=>{
   const z=mix(tetoFrente(t,1),tetoTras(t,1),u);
   const pe=mix(f0,t0,u),borda=h-.058-.051*(2*u-1)**4;
   const x=mix(largura(pe)*.91,teto+.016*sin(PI*u),t)+.027*sin(t*PI);
   return [s*x,mix(cintura(pe)-.001,borda,t),z]
  };
  function parabrisas(dir,f,t){
   const [x,k]=janelaPonto(1,dir<0?0:1,t);
   return [x*f,k+(.012+.047*t)*(1-f*f),dir<0?tetoFrente(t,f):tetoTras(t,f)]
  }
  function tetoPonto(u,f){
   const [x,k]=janelaPonto(1,u,1);
   return [x*f,k+.059*(1-f*f)+.011*sin(u*PI),mix(tetoFrente(1,f),tetoTras(1,f),u)]
  }
  // As máscaras do capô e do porta-malas seguem o contorno dos vidros.
  tinta.pele(0,deg,deg*2,(u,v)=>topo(v*2-1,mix(frenteZ,f0+.05,u)));
  if(!pic)tinta.pele(0,max(2,Math.ceil(deg*.49)),deg*2,(u,v)=>topo(v*2-1,mix(t0-.034,trasZ,u)));
  veicular57.teto(d,nivel,deg,tinta,fixo,vidros,tetoPonto);
  const borda=(dir,t)=>dir===0?.021+.019*t:1-(seda?.084+.092*t:suv?.047+.056*t:van?.026:.067+.031*t);
  const limite=dir=>dir?(seda?.844:van?.927:.901):.95;
  const pa87={};
  if(perto){
    pa87[-1]={ini:vidros.p.length/3,n:deg,m:8};
    if(!van)pa87[1]={ini:vidros.p.length/3+9*(deg+1),n:deg,m:8}
  }
  vidros.pele(0,deg,perto?8:longe?1:4,(u,v)=>parabrisas(-1,(u*2-1)*limite(0),v),true);
  (van?tinta:vidros).pele(0,deg,perto?8:longe?1:4,(u,v)=>parabrisas(1,(u*2-1)*limite(1),v));
  fixo.bloco(preto,0,base(0)+.068,0,1.414,.118,4.18);
  if(perto){
   cabine(fixo,y+.009,h,-.084,false,0x5d656c);
   // O revestimento termina antes das dobras dos quatro cantos. O plano
   // interno contínuo não deve vencer a concavidade nem atravessar a tampa.
   fixo.bloco(feltro,0,y-.061,(f0+t0)/2,1.498,.112,t0-f0-.278);
   if(van)fixo.bloco(grafite,0,(y+h)/2,.373,1.659,h-y-.081,.052);
   if(!van&&!pic){
    fixo.bloco(feltro,0,y+.077,1.045,1.598,.214,.201,.09);
    for(const s of lados)fixo.oval(grafite,s*.471,y+(seda?.214:.288),1.047,.158,.106,.081)
   }
  }
  if(!longe)for(const dir of lados){
   // A borracha termina no encontro com a coluna curva, antes da dobra.
   const friso=(k,t)=>parabrisas(dir,(2*k-1)*limite(dir>0),t);
   fixo.fio(preto,serie(deg,k=>friso(k,.066)),.017);
   fixo.fio(feltro,serie(deg,k=>friso(k,.994)),.014);
   if(perto&&dir<0)for(const s of lados){
    const q=serie(8,u=>{
     const [x,k,z]=parabrisas(-1,(s<0?-.87:-.058)+u*.788,.11+.038*u);
     return [x,k+.009,z-.011]
    });
    fixo.fio(preto,q,.011);fixo.fio(grafite,[q[0],parabrisas(-1,s*.24,.004)],.014)
   }
  }
  for(const s of lados){
   for(const [p,q,n] of [[frenteZ,a-cava,.43],[a+cava,b-cava,1],[b+cava,trasZ,.43]]){
    const m=Math.ceil(deg*n);
    tinta.pele(0,m,perto?11:longe?2:5,(u,v)=>lateral(s,mix(p,q,u),v),s>0);
    fixo.pele(preto,m,1,(u,v)=>{
     const [x,k,z]=lateral(s,mix(p,q,u),0);
     return [mix(x,s*.62,v),k,z]
    })
   }
   const tipoLargo=seda?.008:.021;
   for(const centro of [a,b]){
    const arco=(u,v)=>lateral(s,centro-cava*cos(PI*u),v,true);
    const n=perto?22:longe?5:9;
    tinta.pele(0,n,perto?5:2,arco,s>0);
    fixo.pele(preto,n,1,(u,v)=>{
     const [x,k,z]=arco(u,0);return [mix(x,s*.63,v),k,z]
    });
    fixo.pele(preto,n,1,(u,v)=>{const [,k,z]=arco(u,0);return [s*.63,mix(.179,k,v),z]});
    for(const d of lados){
     const z=centro+cava*d;
     fixo.face(preto,[s*.63,.174,z],[s*largura(z),base(z),z],[s*largura(z),r,z],[s*.63,r,z])
    }
    if(!longe){
     fixo.fio(preto,serie(n,k=>arco(k,0)),tipoLargo,perto?5:3);
     if(perto){
      const contorno=serie(n,u=>{
       const [x,k,z]=arco(u,0),j=seda?.015:.033;
       return [x+.004*s,k+j*sin(u*PI),z-j*cos(u*PI)]
      });
      (seda||van?tinta:fixo).fio(grafite,contorno,seda?.012:.018,5)
     }
    }
    if(!perto){
     const raio=j=>[[.072,j],[.109,j-.015],[.11,0]];
     fixo.torno(feltro,s,.858,r,centro,longe?[[-.093,r],[.113,r],[.113,0]]:[[-.099,r],...raio(r)],longe?10:14);
     fixo.torno(0x909ba4,s,.858,r,centro,[[.115,.68*r],[.117,0]],longe?8:12);
     if(!longe){
      fixo.torno(grafite,s,.858,r,centro,[[.118,.62*r],[.119,0]],12);
      for(let j=0;j<3;j++)fixo.pele(cromo,1,1,(u,v)=>{
       const a=j*PI/3,k=.621*r*(2*u-1),l=.014*(2*v-1);
       return [s*.98,r+k*cos(a)-l*sin(a),centro+k*sin(a)+l*cos(a)]
      })
     }
    }else fixo.bloco(seda?0x92372a:0x576472,s*.951,r+.021,centro+.139,.026,.139,.052,.17)
   }
   // Fecho das bordas, soleiras e carroceria acima da cintura.
   for(const [p,q] of pic?[[f0,t0],[t0,trasZ]]:[[f0,t0]]){
    tinta.pele(0,deg,3,(u,v)=>topo(s*(.846+.154*v),mix(p,q,u)),s<0)
   }
   const corte=van?.404:1;
   if(perto){
      const div=pic||van?null:Array.from({length:7},(_,i)=>{
         const v=i/6;return ((suv?.489:.451)-borda(0,v))/(borda(1,v)-borda(0,v))
      });
      pa87[2*s]={ini:vidros.p.length/3,n:deg,m:6,div}
   }
   vidros.pele(0,deg,perto?6:longe?1:3,(u,v)=>janelaPonto(s,mix(borda(0,v),van?corte:borda(1,v),u),v),s>0);
   if(van)tinta.pele(0,deg,7,(u,v)=>janelaPonto(s,mix(corte,borda(1,v),u),v),s>0);
   for(const dir of [0,1]){
    // A coluna é uma chapa curva, contínua com o vidro e o teto, sem tubos salientes.
    const col=(q,t)=>{
     const a=janelaPonto(s,borda(dir,t),t),b=janelaPonto(s,dir,t),c=parabrisas(dir?1:-1,s*limite(dir),t);
     return a.map((x,i)=>mix(mix(x,b[i],q),mix(b[i],c[i],q),q))
    };
    tinta.pele(0,longe?2:4,perto?7:longe?2:4,col,!!dir===(s>0));
    if(!longe)for(const q of [0,1])fixo.fio(feltro,serie(7,k=>col(q,k)),.009)
   }
   if(longe)continue;
   for(const v of [.028,.984])fixo.fio(feltro,serie(deg,k=>janelaPonto(s,mix(borda(0,v),van?corte:borda(1,v),k),v)),.018);
   const pilar=pic?.852:van?corte:suv?.489:.451;
   for(const u of suv?[pilar,.804]:[pilar]){
    fixo.pele(preto,2,6,(k,t)=>{
     const [x,h,z]=janelaPonto(s,u+.014*(t-.5),t);
     return [x+.009*s,h,z+(.099+.013*t)*(k-.5)]
    })
   }
   if(!van)fixo.fio(seda?cromo:aco,serie(deg,u=>{
    const [x,h,z]=janelaPonto(s,u,.017);return [x+.017*s,h,z]
   }),.008);
   const baseRetro=janelaPonto(s,.058,.124);
   fixo.fio(feltro,[baseRetro,[s*.981,d.farol+.205,-.943],[1.048*s,d.farol+.217,-.929]],.031);
   fixo.oval(feltro,s*1.028,d.farol+.219,-.93,.109,.063,.081,perto?10:6,perto?6:4);
   tinta.oval(0,s*1.031,d.farol+.236,-.946,.106,.054,.073,perto?10:6,perto?6:4);
   if(perto){
    fixo.oval(aco,s*1.034,d.farol+.219,-.871,.085,.04,.009);
    fixo.fio(cromo,[[s*.988,d.farol+.222,-1.017],[s*1.065,d.farol+.224,-1.012],[s*1.115,d.farol+.227,-.986]],.006)
   }
   fixo.bloco(feltro,s*(w-.044),base(0)+.006,0,.085,.082,1.87);
   if(!perto)continue;
   const porta=(z,t,dist=.006)=>lateral(s,z,t,false,dist);
   const friso=serie(18,u=>porta(mix(-.854,.889,u),.827));
   tinta.fio(0,friso,.008);
   const meio=mix(f0,t0,pilar);
   const fim=pic?.582:van?.047:.932;
   const portas=pic||van?[[-.876,fim]]:[[-.901,meio],[meio,fim]];
   for(const [i,[inicio,final]] of portas.entries()){
    const hnd=final-.188;
    const recorte=[[inicio,1],[inicio+.011,.817],[inicio+.024,.73],[inicio+.03,.27],[inicio+.062,.129],[inicio+.114,.092],[mix(inicio,final,.5),.092],[final-.076,.092],[final-.043,.118],[final,.24],[final,.64],[final,.817],[final,1]];
    fixo.fio(feltro,recorte.map(([z,u])=>porta(z,u,.007)),.0048);
    const [x,k,z]=porta(hnd,.879,.014);
    fixo.oval(feltro,x,k,z,.019,.029,.115,10,4);
    (van?fixo:tinta).oval(preto,x+.016*s,k+.004,z,.017,.019,.098,9,4);
    fixo.bloco(van?preto:cromo,x+.032*s,k+.006,z,.004,.007,.128)
   }
   fixo.fio(suv?aco:0x474f59,serie(12,u=>porta(mix(-.894,.926,u),.047,.021)),.012);
   if(van){
    // Porta de correr com trilho, vinco superior e maçaneta vertical.
    const lado=(u,t)=>{
     const [x,h,z]=janelaPonto(s,u,t);return [x+s*.009,h,z]
    };
    for(const u of [.413,.747])fixo.fio(feltro,serie(7,t=>lado(u,t)),.006);
    fixo.fio(aco,serie(9,u=>lado(.467+.508*u,.13)),.014);
    fixo.fio(grafite,serie(12,u=>lado(.423+.315*u,.839)),.007);
    fixo.fio(preto,[lado(.458,.223),lado(.46,.365)],.023);
    for(const t of [.235,.773])tinta.fio(0,serie(12,u=>lado(.52+.426*u,t)),.009)
   }
   if(suv||van){
    const apoios=serie(13,k=>{
     const [x,h,z]=tetoPonto(.106+.81*k,s*.799);
     return [x,h+.038+.039*sin(k*PI),z]
    });
    fixo.fio(grafite,apoios,.029,6);
    for(const i of [0,6,13]){const [x,h,z]=apoios[i];fixo.bloco(preto,x,h-.037,z,.058,.099,.108)}
   }
  }
  if(pic){
   // As laterais da caçamba abraçam uma cuba rebaixada de fato.
   fixo.bloco(0x22262c,0,y-.362,1.422,1.715,.055,1.295);
   fixo.bloco(grafite,0,y-.163,.817,1.648,.391,.087);
   fixo.bloco(grafite,0,y-.166,2.056,1.611,.381,.083);
   tinta.pele(0,3,deg,(u,v)=>topo(v*2-1,mix(2.062,trasZ,u)));
   for(const s of lados){
    fixo.bloco(feltro,.795*s,y-.166,1.411,.052,.42,1.309);
    fixo.bloco(preto,.805*s,y+.063,1.411,.079,.044,1.265);
    if(!longe)fixo.oval(grafite,.741*s,y-.328,b,.159,.201,.331,perto?10:6,perto?6:4);
    if(perto)fixo.fio(aco,[[.777*s,y+.073,1.109],[.771*s,y+.295,.864],[.723*s,y+.318,.836],[0,y+.318,.836]],.037,7)
   }
   if(perto)for(let k=-6;k<=6;k++)fixo.bloco(feltro,k*.112,y-.324,1.403,.069,.039,1.173)
  }
  if(suv){
   // Lábio sobre a tampa. A seção inferior acompanha a curvatura do teto,
   // inclusive nos dois cantos. A luz de freio usa o mesmo contorno.
   const labio=(u,v,t)=>{
    const [x,y,z]=tetoPonto(1,(u-.5)*1.94);
    return [x,y+.009-.026*v-.045*t,z+.198*v]
   };
   tinta.pele(0,deg,2,(u,v)=>labio(u,v,0),true);
   fixo.pele(preto,deg,1,(u,v)=>labio(u,v,1));
   fixo.pele(preto,deg,1,(u,t)=>labio(u,1,t),true);
   for(const i of [0,1])tinta.pele(0,1,1,(v,t)=>labio(i,v,t),!i);
   if(!longe)tras.fio(0,serie(6,u=>labio(.384+.232*u,1.028,.51)),.014)
  }
  // Lentes e tomadas de ar contornam a mesma superfície que o para-choque.
  for(const dir of lados){
   const z=dir<0?frenteZ:trasZ,fr=dir<0,fy=fr?d.farol:d.lanterna;
   const proj=(x,k,a=0)=>[x,k,ponta(x,z)+dir*a];
   tinta.pele(0,deg*2,longe?2:6,(u,v)=>{
    const f=2*u-1,p=topo(f,z),x=f*lateral(1,z,v)[0];
    return proj(x,mix(base(z),p[1],v))
   },fr);
   const faixa=(g,c,s,p,a)=>{
    for(let i=1;i<p.length;i++){
     const [u,j,k]=p[i-1],[x,y,h]=p[i];
     g.pele(c,longe?1:3,1,(m,n)=>proj(s*mix(u,x,m),mix(mix(j,y,m),mix(k,h,m),n),a),s!==dir)
    }
   };
   const tra=(g,c,s,p,a,r)=>g.fio(c,p.map(([x,y])=>proj(s*x,y,a)),r,perto?5:3);
   const lente=fr?frente:tras;
   for(const s of lados){
    if(fr){
     // Grades e recortes próprios. A lente principal mantém a origem das
     // setas da malha urbana, mesmo com alturas de capô e bocas diferentes.
     const alto=fy+(pic?.084:suv?.02:.033);
     const grade=seda?[[0,.272,.492],[.316,.276,.494],[.514,.313,.446],[.541,.341,.404]]:
      suv?[[0,.364,alto],[.323,.371,alto-.014],[.473,.504,alto-.023],[.518,.627,alto-.04]]:
      pic?[[0,.402,alto],[.472,.404,alto],[.499,.45,alto-.042]]:
      [[0,.593,alto],[.363,.59,alto-.022],[.495,.647,alto-.095]];
     faixa(fixo,preto,s,grade,.009);
     if(seda){
      faixa(fixo,feltro,s,[[0,fy-.104,fy+.013],[.284,fy-.071,fy+.025],[.595,fy-.044,fy+.039]],.016);
      tra(fixo,cromo,s,[[.024,fy-.081],[.203,fy-.049],[.442,fy-.035],[.599,fy-.015]],.041,.011)
     }else if(pic){
      tra(fixo,aco,s,[[0,alto],[.471,alto],[.511,alto-.044],[.501,.431]],.026,.024);
      faixa(fixo,grafite,s,[[0,.286,.517],[.776,.293,.534],[.861,.309,.496]],.029);
      if(!longe){
       tra(fixo,aco,s,[[.189,.327],[.383,.332],[.517,.396],[.552,.49]],.047,.024);
       tra(fixo,cromo,s,[[0,fy-.077],[.461,fy-.077]],.039,.017)
      }
     }else if(suv){
      tra(fixo,cromo,s,[[0,alto],[.336,alto-.012],[.522,alto-.038],[.472,.5],[.337,.374]],.026,.012);
      faixa(fixo,0x333c46,s,[[0,.265,.331],[.334,.265,.353],[.426,.291,.322]],.034)
     }else{
      faixa(fixo,0x232a33,s,[[0,.266,.563],[.731,.26,.569],[.849,.304,.512]],.022);
      faixa(fixo,preto,s,[[0,.322,.434],[.453,.32,.449],[.558,.354,.442]],.032);
      tra(fixo,aco,s,[[0,fy-.109],[.211,fy-.124],[.455,fy-.134]],.021,.013)
     }
     if(perto){
      if(suv){
       for(let i=0;i<6;i++){
        const x=.039+i*.074,y=.393+.092*(i/5)**4;
        tra(fixo,0x4a5560,s,[[x,y],[x+.019,.53],[x+.043,alto-.041]],.02,.014)
       }
      }else{
       const m=seda?4:pic?5:3;
       for(let i=0;i<m;i++){
        const k=mix(seda?.303:pic?.539:.637,seda?.453:fy-.057,i/(m-1));
        tra(fixo,pic?0x65737b:0x3a434d,s,[[.008,k],[.212,k],[van?.373:pic?.472:.45,k+.004]],.021,pic?.011:.007)
       }
      }
     }
     const concha=seda?[[.395,fy-.031,fy+.013],[.536,fy-.077,fy+.027],[.694,fy-.062,fy+.057],[.773,fy-.021,fy+.06],[.834,fy+.003,fy+.019]]:
      suv?[[.493,fy-.061,fy+.017],[.592,fy-.044,fy+.034],[.794,fy-.043,fy+.045],[.862,fy-.018,fy+.02]]:
      pic?[[.51,fy-.122,fy+.067],[.545,fy-.143,fy+.074],[.81,fy-.137,fy+.071],[.875,fy-.089,fy+.016]]:
      [[.466,fy-.136,fy-.008],[.581,fy-.162,fy+.022],[.77,fy-.142,fy+.062],[.856,fy-.042,fy+.002]];
     faixa(fixo,feltro,s,concha,.029);
     if(!longe){
      faixa(fixo,0x34414f,s,concha.map(([x,lo,hi])=>[x,.864*lo+.136*hi,.182*lo+.818*hi]),.035);
      if(suv){
       faixa(fixo,preto,s,[[.576,.37,.571],[.745,.344,.674],[.825,.431,.648]],.026);
       tra(fixo,cromo,s,[[.576,.37],[.705,.37],[.768,.448],[.778,.638]],.04,.012)
      }
     }
     function projetor(x,k,r){
      const [u,v,z]=proj(s*x,k,.039);
      fixo.oval(cromo,u,v,z,r,r,.016,10,4);
      fixo.oval(0x1a2530,u,v,z-.009,r*.832,r*.832,.016,10,4);
      frente.oval(0,u,v,z-.022,r*.51,r*.51,.011,8,4)
     }
     if(perto){
      if(pic){projetor(.597,fy-.038,.074);projetor(.742,fy-.036,.062)}
      if(van){projetor(.703,fy-.039,.081);projetor(.563,fy-.078,.038)}
      if(seda)for(let i=0;i<3;i++)projetor(.545+.072*i,fy-.021+.008*i,.031);
      if(suv)for(const k of [.439,.527,.607])projetor(.709,k,.037)
     }
     const assinatura=seda?[[.423,fy-.001],[.593,fy+.021],[.743,fy+.044],[.796,fy+.023]]:
      suv?[[.521,fy+.002],[.676,fy+.014],[.792,fy+.023],[.82,fy+.014],[.825,fy-.034],[.79,fy-.054],[.782,fy-.132]]:
      pic?[[.559,fy+.029],[.764,fy+.029],[.804,fy+.022],[.827,fy-.002],[.826,fy-.086],[.787,fy-.104]]:
      [[.491,fy-.093],[.572,fy-.136],[.737,fy-.113],[.796,fy-.067],[.822,fy-.012]];
     tra(lente,0,s,assinatura,.052,longe?.026:.012);
     if(!longe){
      if(pic)tra(lente,0,s,[[.539,fy-.116],[.712,fy-.106]],.047,.008);
      if(suv)tra(lente,0,s,[[.554,fy-.029],[.719,fy-.022]],.048,.008);
      tra(fixo,0xb57838,s,[[.758,fy+.025],[.812,fy+.011]],.044,.007);
      if(seda){
       faixa(fixo,preto,s,[[.569,.303,.378],[.685,.284,.459],[.768,.319,.49],[.8,.378,.449]],.018);
       tra(fixo,aco,s,[[.615,.317],[.726,.32],[.773,.38]],.032,.009)
      }
      if(perto){
       if(!suv){
        const y=pic?.417:van?.412:.384;
        fixo.oval(preto,...proj(.7*s,y,.035),.079,.042,.011,8,4);
        tra(lente,0,s,[[.664,y],[.739,y+.006]],.057,.009)
       }
       if(!van)for(let j=0;j<(pic?2:1);j++)tinta.fio(0,serie(13,u=>{
        const w=pic?.516+.063*j:seda?.401+.317*u:.617+.123*u;
        const [x,h,a]=topo(s*w,mix(-2.11,f0-.016,u));return [x,h+.002,a]
       }),pic?.012:.008,5);
       fixo.fio(feltro,serie(10,u=>topo(s*(.832+.034*u),mix(-2.081,f0,u))),.004);
       if(van)for(let j=0;j<3;j++)fixo.fio(0x424a51,serie(7,u=>topo(s*(.113+.523*u),f0-.079-j*.043)),.009)
      }
     }
    }else{
     const outer=pic?.798:.821;
     const pri=pic||van?.151:.082;
     const xi=pic||van?.667:.387;
     faixa(fixo,feltro,s,[[xi,fy-pri*.71,fy+.032],[.744,fy-pri,fy+.064],[.862,fy-pri*.642,fy+.042]],.022);
     faixa(fixo,0x701023,s,[[xi+.024,fy-pri*.58,fy+.023],[.744,fy-pri*.911,fy+.047],[.853,fy-pri*.592,fy+.036]],.031);
     const contorno=pic||van?[[.716,fy-pri*.677],[.711,fy+.015],[.783,fy+.026],[.822,fy-.092],[.794,fy-.128]]:
      suv?[[.425,fy-.022],[.752,fy+.023],[.818,fy+.012],[.762,fy-.044],[.657,fy-.04]]:
      [[.426,fy-.009],[.607,fy+.006],[.801,fy+.012],[.817,fy-.043],[.713,fy-.057],[.528,fy-.044]];
     tra(lente,0,s,contorno,.044,longe?.029:.013);
     if(!longe){
      if(suv)tra(lente,0,s,[[.006,fy-.038],[.231,fy-.018],[.473,fy-.004]],.038,.009);
      tra(fixo,cromo,s,[[outer-.097,fy-pri*.729],[outer-.029,fy-pri*.676]],.044,.009);
      if(perto)for(let i=0;i<4;i++){
       const x=xi+.077+i*(pic||van?.015:.056);
       tra(lente,0,s,[[x,fy-.024],[x+.008,fy+.003]],.045,.004)
      }
      if(pic){
       tra(fixo,grafite,s,[[0,.581],[.527,.581],[.622,.609],[.629,fy+.009]],.019,.006);
       if(perto)for(let i=0;i<3;i++)tra(tinta,0,s,[[.17+i*.076,.651],[.183+i*.076,.799]],.012,.012)
      }else if(!van)tra(fixo,feltro,s,[[0,.501],[.384,.502],[.56,.537],[.619,fy-.103]],.013,.005);
      if(perto){
       tra(fixo,0x9c1e25,s,[[.619,.374],[.772,.382]],.024,.014);
       if(!van&&!pic){
        const [x,h,z]=proj(.654*s,.272,.026);
        fixo.oval(aco,x,h,z,.104,.052,.034);
        fixo.oval(preto,x,h,z+.023,.087,.04,.029)
       }
      }
     }
    }
    const alto=fr?.287:pic?.488:.337;
    faixa(fixo,feltro,s,[[0,base(z)-.022,alto],[.639,base(z)-.02,alto],[.818,base(z)+.031,alto+.029]],.017);
    if(!longe&&(!seda||fr))tra(fixo,aco,s,[[0,base(z)+.018],[.359,base(z)+.014],[.583,base(z)+.043]],.027,.014);
    if(!longe){
     const y=fr?fy-.041:pic?.868:fy-.023;
     tra(fixo,cromo,s,[[0,y-.032],[.068,y+.026],[.023,y+.021],[0,y+.005]],.042,.011)
    }
   }
   const k=fr?d.placaF:d.placaT;
   fixo.bloco(feltro,0,k,fr?-2.212:2.19,.475,.158,.038);
   if(!fr&&van){
    fixo.fio(preto,serie(6,t=>parabrisas(1,0,t)),.011);
    fixo.bloco(preto,0,(k+y)/2,z+.01,.019,y-k,.014);
    for(const s of lados){
     const p=(u,v)=>{
      const [x,h,z]=parabrisas(1,s*(.077+u*.801),.136+v*.716);
      return [x,h,z+.008]
     };
     fixo.pele(grafite,perto?6:3,perto?5:2,p);
     fixo.fio(preto,[p(0,0),p(.93,0),p(1,.044),p(1,.953),p(.94,1),p(.024,1),p(0,.966),p(0,0)],.017)
    }
   }
  }
  if(!pic&&!longe){
   if(seda){
    const p=serie(7,u=>parabrisas(1,(u-.5)*.474,.856));
    fixo.fio(preto,p,.019);
    tras.fio(0,p.map(([x,k,z])=>[x,k+.014,z+.015]),.011)
   }else if(van){
    const p=serie(6,u=>parabrisas(1,(u-.5)*.444,.908));
    fixo.fio(preto,p,.022);tras.fio(0,p.map(([x,k,z])=>[x,k,z+.022]),.014)
   }
  }
  veicular57.civil(d,nivel,fixo,tinta,frente,tras,lateral,topo,ponta,janelaPonto,parabrisas,tetoPonto);
  const res={lataria:tinta.geometria(),guarnicao:fixo.geometria(),vidros:vidros.geometria(),facho:frente.geometria(),freio:tras.geometria()};
  if(perto){
   res.vidros.userData.pa87=pa87;
   res.motorista=piloto(y,h,-.084,false,0).geometria();
   res.rodas=lados.map(s=>rodaCivil(tipo,s,r,nivel))
  }
  return res
 }
 function molde(t,n){
  moldes[t]??=[];
  return moldes[t][n]??=civil(modelos[t],n)
 }
 // No plano geral o acabamento vira cor por vértice. A lataria, as rodas
 // e a cabine passam a um único desenho. Só os carros em movimento precisam
 // manter os dois conjuntos ópticos independentes da malha de sinalização.
 function distante(m,tipo,material,parado){
  const id=tipo+'-'+material.color.getHexString()+'-'+parado;
  if(distantes.has(id))return distantes.get(id);
  const l=new Lote();
  const partes=[[m.lataria,material.color],[m.guarnicao,null],[m.vidros,cor(0x27405a)]];
  if(parado)partes.push([m.facho,cor(0xa2b4c5)],[m.freio,cor(0x992034)]);
  for(const [g,c] of partes){
   const pos=g.attributes.position,off=l.p.length/3;
   l.p.push(...pos.array);
   for(const i of g.index.array)l.i.push(i+off);
   if(c)for(let k=0;k<pos.count;k++)l.c.push(c.r,c.g,c.b);
   else l.c.push(...g.attributes.color.array)
  }
  const geometria=l.geometria();distantes.set(id,geometria);return geometria
 }
 const paleta=[0xd74439,0xcccfd0,0x445b76,0xe7e6df,0x14598a,0x244d44,0x922e37,0x397b82,0x343e4b,0xd4ac65];
 function rua(tipo,cor){
  const d=modelos[tipo],g=new T.Group(),m=molde(tipo,1),perto=molde(tipo,2);
  const lataria=paint(cor,{envMap,reflectivity:.134,combine:T.MixOperation,shininess:109,specular:0x82929e,side:T.DoubleSide});
  lataria.userData.lataria=true;
  guarnicao??=paint(0x102135,{envMap,reflectivity:.216,combine:T.MixOperation,shininess:82,side:T.DoubleSide});
  materialPlaca??=flat(0xf3f5f6);
  g.name=d.nome;g.userData.f56=d;
  for(const [nome,mat] of [['lataria',lataria],['guarnicao',pinturaDePecas],['vidros',vidro],['facho',farolApagado],['freio',lanternaTrafego]]){
   mesh(m[nome],mat,0,0,0,g,nome==='lataria').name=nome
  }
  contato(g,.858,d.a,d.b);
  for(const [i,s] of lados.entries())for(const z of [d.a,d.b]){
   const roda=mesh(perto.rodas[i],pinturaDePecas,s*.858,d.r,z,g,false);
   roda.name='roda';roda.visible=false
  }
  const piloto=mesh(perto.motorista,pinturaDePecas,0,0,0,g,false);piloto.visible=false;piloto.name='motorista';
  const placas=mesh(plane,materialPlaca,0,0,0,g,false);placas.name='Placas';placas.visible=false;
  emplacar(g,tipo+131);
  return g
 }
 function detalhar(g,n){
  const dados=g.userData,d=dados.f56,lataria=g.children[0],cristal=g.children[2];
  if(!originais.has(g))originais.set(g,lataria.material);
  if(!janela&&icaro56.vidroGT.material!==vidro)janela=fumê(icaro56.vidroGT.material,.623);
  if(!janela&&cristal.material!==vidro&&cristal.material!==guarnicao){
   janela=cristal.material;fumê(janela,.565)
  }
  if(dados.nivel56===n)return;
  frota85.soltar(g);dados.nivel56=n;
  const m=molde(d.tipo,n),mat=originais.get(g);
  for(let i=0;i<5;i++){
   const o=g.children[i];o.geometry=m[o.name];o.castShadow=i===0&&n!==0;
   o.visible=n!==0||i===0||(!dados.parado56&&i>2)
  }
  if(n===0){
   lataria.geometry=distante(m,d.tipo,mat,!!dados.parado56);
   lataria.material=pinturaDistante
  }else{
   lataria.material=mat
  }
  cristal.material=n===2?(janela||vidro):guarnicao;
  g.children[5].visible=n!==0;
  for(let i=6;i<12;i++)g.children[i].visible=n===2&&(i!==10||!dados.parado56);
  frota85.aplicar(g,n);vidro87.nivel(g)
 }
 function estacionar(x,z,yaw,tipo=0,cor,y=.16){
  const g=frota[tipo].clone(),m=g.children[0].material,c=m.clone(),id=estacionados.length;
  c.customProgramCacheKey=m.customProgramCacheKey;c.onBeforeCompile=m.onBeforeCompile;
  c.color.set(cor??paleta[(7*id+tipo)%paleta.length]);
  g.children[0].material=c;
  g.position.set(x,y,z);g.rotation.y=yaw;
  g.userData.parado56=true;g.visible=false;
  emplacar(g,traffic.length+id);
  estacionados.push(g);return g
 }
 function rodar(o,passo){
  if(o.car.userData.nivel56!==2)return;
  const c=o.car.children,d=o.car.userData.f56;
  for(let i=6;i<10;i++){
   c[i].rotation.order='YXZ';
   c[i].rotation.x=(c[i].rotation.x-passo/d.r)%TAU;
   if(c[i].position.z<0)c[i].rotation.y=o.mudanca46?clamp(o.ang-o.mudanca46.ang,-.24,.24):0
  }
 }
 // Uma cópia de tráfego de missão pode vir de um veículo distante da rua.
 // Recupera o verniz original e descarta o estado da câmera anterior. As
 // trajetórias e as distâncias percorridas continuam definidas pelo modo.
 function auxiliar(origem,id){
  const g=origem.clone();vidro87.auxiliar(g);frota85.auxiliar(origem,g);
  g.children[0].material=originais.get(origem)||origem.children[0].material;
  delete g.userData.nivel56;
  g.children[4].material=lanternaTrafego;
  if(g.children[13])g.children[13].visible=false;
  emplacar(g,id);detalhar(g,1);return g
 }
 const escalaVisual=cam=>(eco?.72:qualidadeOrla.escala())*clamp(cam.zoom/(Math.tan(cam.fov*PI/360)*1.66),.82,1.47);
 function aplicarNivel(g,dist2,escala){
  const perto=g.userData.nivel56===2?22:19,medio=g.userData.nivel56>0?58:51;
  detalhar(g,dist2<(perto*escala)**2?2:dist2<(medio*escala)**2?1:0)
 }
 function trajeto(g,metros,cam=camera){
  aplicarNivel(g,cam.position.distanceToSquared(g.position),escalaVisual(cam));
  originais.get(g).envMap=noite?envNoite:envMap;
  if(g.userData.nivel56!==2)return;
  const ang=(-metros/g.userData.f56.r)%TAU;
  for(let i=6;i<10;i++)g.children[i].rotation.set(ang,0,0,'YXZ')
 }
 function atualizar(cam){
  // pinturaOrla já isolou o material dos vidros dos personagens nesta fase.
  if(!janela&&icaro56.vidroGT.material!==vidro)janela=fumê(icaro56.vidroGT.material,.623);
  const escala=escalaVisual(cam);
  for(const {car} of traffic)if(car.visible)aplicarNivel(car,cam.position.distanceToSquared(car.position),escala);
  for(const g of estacionados){
   g.getWorldPosition(ponto);
   const dist2=cam.position.distanceToSquared(ponto);
   g.visible=dist2<(eco?72:117)**2;
   if(g.visible){
    aplicarNivel(g,dist2,escala);
    originais.get(g).envMap=noite?envNoite:envMap
   }
  }
  guarnicao.envMap=noite?envNoite:envMap
 }
 function fumê(m,opacidade){
  m.transparent=true;m.opacity=opacidade;m.depthWrite=false;
  m.side=T.DoubleSide;m.forceSinglePass=true;m.needsUpdate=true;
  m.userData.fume56=true;return m
 }
 // Curva de seção com derivadas limitadas nos extremos, para que a faixa
 // especular atravesse o capô sem saltos entre os anéis de controle.
 function perfil(p){
  const inc=(i,k)=>(p[i+1][k]-p[i][k])/(p[i+1][0]-p[i][0]);
  function tang(i,k){
   if(!i)return inc(i,k);if(i===p.length-1)return inc(i-1,k);
   const a=inc(i-1,k),b=inc(i,k);return a*b>0?2*a*b/(a+b):0
  }
  return z=>{
   let i=0;while(i<p.length-2&&z>p[i+1][0])i++;
   const a=p[i],b=p[i+1],d=b[0]-a[0],t=clamp((z-a[0])/d,0,1);
   return a.slice(1).map((v,k)=>mix(v,b[k+1],t*t*(3-2*t))+d*t*(1-t)*((1-t)*tang(i,k+1)-t*tang(i+1,k+1)))
  }
 }
 // Perfil da seção longitudinal do Ícaro: largura, eixo do capô, topo do
 // para-lama, base. Os centros e raios permanecem os da transmissão.
 const icaroBase=perfil([
  [-2.354,.886,.538,.663,.152],[-2.157,.991,.606,.732,.142],[-1.947,1.028,.672,.793,.147],
  [-1.712,1.048,.704,.863,.149],[-1.455,1.058,.727,.895,.148],[-1.214,1.042,.757,.859,.153],
  [-.952,1.012,.802,.826,.151],[-.616,.986,.813,.813,.15],[-.212,.964,.819,.814,.151],
  [.19,.966,.822,.826,.15],[.655,1.012,.849,.876,.153],[.93,1.052,.864,.935,.157],
  [1.18,1.079,.889,.977,.162],[1.414,1.087,.901,.996,.171],[1.742,1.078,.913,.991,.183],
  [2.032,1.05,.927,.963,.211],[2.184,1.013,.921,.928,.218],[2.279,.939,.875,.908,.236]
 ]);
 const icaroVidro=perfil([
  [-1.336,.764,.718,.561],[-1.188,.824,.741,.741],[-.971,.945,.767,.829],
  [-.701,1.112,.772,.852],[-.413,1.251,.781,.853],[-.169,1.331,.79,.843],
  [.145,1.362,.807,.839],[.412,1.351,.825,.827],[.691,1.311,.844,.831],
  [.982,1.211,.859,.821],[1.412,1.032,.875,.749],[1.748,.93,.89,.668],[1.877,.9,.885,.609]
 ]);
 function icaro(){
  const a=-1.455,b=1.414,r=.364,cava=.412;
  const tinta=new Lote(false),op=new Lote(),cristal=new Lote(false),fibra=new Lote(false);
  const led=new Lote(false),traseiro=new Lote(false),stop=new Lote(false),re=new Lote(false);
  const oclusao=contato(carro,.933,a,b,4.71);
  const per=(x,z)=>z-Math.sign(z)*(max(0,abs(z)-1.884)/(z<0?.47:.395))**2*x*x*(z<0?.183:.153);
  const cima=(f,z)=>{
   const [w,h,l]=icaroBase(z),k=abs(f),x=f*w;
   const sulco=.043*sin(PI*k)**2+.012*sin(TAU*k)**2;
   return [x,mix(h,l,k*k*(3-2*k))-sulco-.053*max(0,(k-.858)/.142)**2,per(x,z)]
  };
  const lado=(s,z,v,d=0,curvo=false)=>{
   const [w,,l,h]=icaroBase(z),dist=min(abs(z-a),abs(z-b));
   const base=curvo?r+sqrt(max(0,cava*cava-dist*dist)):h;
   const t=clamp((dist-cava)/.149,0,1),baixo=sin(PI*v);
   const x=w+.019*baixo*clamp(abs(dist-cava)/.138,0,1)-t*(.069*(1-v)**3+.076*baixo**2*max(0,1-(z+.056)**2/.841));
   return [s*(x+d),mix(base,l-.053,v),per(x,z)]
  };
  const cupula=(f,z,d=0)=>{
   const [h,k,w]=icaroVidro(z),t=f*PI/2;
   return [(w+d)*sin(t),k+(h-k+d)*max(0,cos(t))**.626,z]
  };
  // Só há chapa nos painéis externos. A superfície inferior dos vidros
  // fecha sobre a bandeja escura, dando profundidade real ao habitáculo.
  for(const [i,j] of [[-2.354,-1.139],[1.667,2.279]])
   tinta.pele(0,22,36,(u,v)=>cima(2*v-1,mix(i,j,u)));
  op.bloco(preto,0,.169,.016,1.415,.137,4.439);
  op.bloco(feltro,0,.765,.154,1.597,.079,2.58);
  op.bloco(grafite,0,.852,1.148,1.471,.152,1.136);
  cristal.pele(0,41,34,(u,v)=>cupula(2*v-1,mix(-1.334,1.877,u)));
  tinta.pele(0,16,22,(u,v)=>{
   const f=2*v-1;return cupula(f*.598,mix(-.365+.10*f*f,.722-.076*f*f,u),.011)
  });
  for(const s of lados){
   const sim=p=>p.map(([x,h,z])=>[s*x,h,z]);
   for(const [i,j,n] of [[-2.354,a-cava,11],[a+cava,b-cava,23],[b+cava,2.279,10]]){
    tinta.pele(0,n,9,(u,v)=>lado(s,mix(i,j,u),v),s>0);
    op.pele(preto,n,1,(u,v)=>{
     const [x,y,z]=lado(s,mix(i,j,u),0);return [mix(x,s*.658,v),y-.022*v,z]
    })
   }
   for(const eixo of [a,b]){
    const arco=(u,v)=>lado(s,eixo-cava*cos(u*PI),v,0,true);
    tinta.pele(0,28,6,arco,s>0);
    op.pele(preto,28,1,(u,v)=>{
     const [x,y,z]=arco(u,0);return [mix(x,s*.662,v),y,z]
    });
    op.pele(preto,28,1,(u,v)=>{const [,y,z]=arco(u,0);return [s*.662,mix(.128,y,v),z]});
    for(const dir of lados){
     const z=eixo+cava*dir,[w,,,base]=icaroBase(z);
     op.face(preto,[s*.658,.131,z],[s*w,base,z],[s*w,r,z],[s*.658,r,z]);
     op.fio(grafite,[[s*w,base,z],[s*w,r,z]],.013)
    }
    op.fio(preto,serie(28,u=>arco(u,0)),.016,5);
    tinta.pele(0,28,4,(u,v)=>{
     const q=PI*u,z=eixo-(cava+.037*v)*cos(q),x=icaroBase(z)[0];
     return [s*(x+.012+.009*sin(v*PI)),r+(cava+.042*v)*sin(q),z]
    },s<0);
    rodaIcaro(s,eixo)
   }
   tinta.pele(0,36,9,(u,v)=>cima(s*mix(.671,1,v),mix(-1.144,1.67,u)),s<0);
   op.pele(feltro,30,1,(u,v)=>{
    const z=mix(-1.14,1.667,u);
    const [x,y]=cima(s*.674,z);
    return [mix(s*.494,x,v),mix(.767,y,v),z]
   });
   tinta.fio(0,serie(28,u=>{
    const z=mix(-1.136,.655,u);
    return cupula(s*(.594+.177*max(-z-.176,0)),z,.012)
   }),.028,7);
   op.fio(preto,serie(17,u=>cupula(s*.966,mix(-1.003,.866,u),.013)),.017);
   op.fio(preto,serie(8,u=>cupula(s*(.593+.362*u),.341+.106*u,.012)),.027,5);
   // Arco lateral que separa a tomada de ar do óculo do motor.
   tinta.pele(0,21,8,(u,v)=>{
    const z=.564+1.196*u;
    const [x,k]=cupula(s*(.59-.261*u),z,.019);
    const [w,y]=cima(s*(.735+.092*u),z);
    return [mix(x,w,v)+s*.019*sin(v*PI),mix(k,y-.012,v)+.029*sin(v*PI),z]
   },s<0);
   fibra.fio(0,serie(16,u=>cupula(s*(.584-.264*u),.685+1.023*u,.018)),.009);
   // A linha de corte e o puxador projetam-se na superfície côncava da porta.
   const painel=([z,t],d=.009)=>lado(s,z,t,d);
   op.fio(feltro,[[-.881,.999],[-.824,.891],[-.8,.743],[-.747,.511],[-.704,.267],[-.657,.173],
    [-.598,.119],[-.363,.107],[-.09,.119],[.237,.139],[.293,.211],[.369,.458],[.445,.669],[.497,.824],[.528,.992]].map(q=>painel(q)),.0056);
   const [xp,yp,zp]=lado(s,.296,.854,.012);
   op.oval(preto,xp,yp,zp,.015,.025,.126);
   tinta.oval(0,xp+s*.011,yp+.005,zp,.013,.014,.105);
   tinta.fio(0,serie(15,u=>lado(s,mix(-.862,.841,u),.807+.158*u,.004)),.007);
   fibra.pele(0,18,6,(u,v)=>lado(s,.293+.684*u,.113+.068*u+(.063+.647*sin(1.51*u))*v,.016+.028*u*v),s>0);
   op.pele(preto,12,5,(u,v)=>lado(s,.526+.401*u,.253+.141*u+v*(.124+.295*u),.038+.017*u),s>0);
   tinta.fio(0,[[.276,.129],[.341,.312],[.51,.584],[.731,.809],[.918,.887]].map(q=>painel(q,.042)),.025,7);
   for(let j=0;j<4;j++){
    const t=.272+j*.101;
    op.fio(0x465363,serie(5,u=>lado(s,mix(.592+j*.043,.925,u),t+.069*u,.058)),.012,5)
   }
   fibra.pele(0,19,5,(u,v)=>{
    const x=.938+.122*v+.041*(2*u-1)**2;
    return [s*x,.126+.049*(1-v)+.042*u**4,-1.039+2.036*u]
   },s<0);
   fibra.bloco(0,.973*s,.148,-.016,.16,.081,1.989);
   op.fio(aco,sim([[1.07,.139,-1.001],[1.076,.129,-.526],[1.072,.136,.426],[1.087,.194,.866]]),.008);
   for(let i=0;i<3;i++)op.fio(i===2?cromo:grafite,[[s*.997,.642,-.674+i*.057],[s*.992,.689,-.619+i*.057]],.009);
   fibra.fio(0,sim([[.842,.803,-.859],[.969,.895,-.772],[1.10,.92,-.723]]),.027,6);
   fibra.oval(0,s*1.09,.931,-.717,.148,.061,.093,14,7);
   tinta.oval(0,s*1.09,.951,-.727,.147,.053,.086,14,7);
   op.oval(0x8897a4,s*1.103,.93,-.656,.123,.045,.018);
   led.fio(0,sim([[1.038,.925,-.799],[1.121,.93,-.811],[1.19,.932,-.782]]),.006);
   op.fio(feltro,serie(17,u=>cima(s*(.512+.128*u),mix(-2.311,-1.113,u))),.004);
   for(let j=0;j<4;j++){
    op.fio(feltro,serie(7,u=>{
     const [x,y,z]=cima(s*(.724+.145*u),-1.524+j*.084+.042*u);return [x,y+.006,z]
    }),.012);
    op.fio(feltro,serie(7,u=>{
     const [x,y,z]=cima(s*(.303+.337*u),1.793+j*.069-.047*u);return [x,y+.01,z]
    }),.016)
   }
  }
  op.fio(preto,serie(18,u=>cupula(.978*u-.489,-1.101+.112*(2*u-1)**2,.009)),.015);
  for(const s of lados)op.fio(grafite,serie(8,u=>cupula(s*.217-.217+.439*u,-1.063+.03*u,.022)),.008);
  for(let j=0;j<5;j++){
   const z=.899+.156*j;
   fibra.fio(0,serie(13,u=>cupula(.711*u-.355,z-.096*(2*u-1)**2,.018)),.014,5)
  }
  stop.fio(0,serie(14,u=>cupula(.403*u-.202,.741,.012)),.011);
  cabine(op,.8,1.356,-.011,true,0x9d6653,.387);
  const condutor=piloto(.8,1.356,-.011,true,0xef702f,.387).montar(chassi,pinturaDePecas,'Condutor');
  
  for(const dir of lados){
   const z=dir<0?-2.354:2.279,[w,,,h]=icaroBase(z);
   const ponto=(x,y,d=0)=>[x,y,per(x,z)+dir*d];
   tinta.pele(0,32,8,(u,v)=>{
    const f=2*u-1;return ponto(f*(w+.018*sin(PI*v)-.069*(1-v)**3),mix(h,cima(f,z)[1],v))
   },dir<0);
   for(const s of lados){
    const faixa=(l,c,p,d)=>{
     for(let j=1;j<p.length;j++){
      const [a,b,h]=p[j-1],[x,y,k]=p[j];
      l.pele(c,4,1,(u,v)=>ponto(s*mix(a,x,u),mix(mix(b,y,u),mix(h,k,u),v),d),s!==dir)
     }
    };
    const traco=(l,c,p,d,r=.011)=>l.fio(c,p.map(([x,y])=>ponto(s*x,y,d)),r,6);
    if(dir<0){
     // Tomadas centrais e canais para os freios com colmeia metálica recuada.
     faixa(fibra,0,[[0,.137,.442],[.317,.152,.425],[.449,.191,.413],[.529,.219,.281]],.012);
     faixa(op,preto,[[0,.168,.421],[.344,.182,.407],[.485,.221,.321]],.02);
     faixa(fibra,0,[[.533,.182,.274],[.617,.19,.451],[.812,.216,.475],[.857,.247,.406]],.011);
     for(let j=0;j<6;j++){
      const x=.034+j*.072;
      traco(op,0x323d48,[[x,.192],[x-.021,.236],[x,.279],[x-.021,.322],[x,.367],[x-.021,.403]],.031,.006);
      traco(op,0x39404c,[[x+.023,.192],[x+.045,.236],[x+.023,.279],[x+.045,.322],[x+.023,.367],[x+.045,.405]],.031,.006)
     }
     for(let j=0;j<3;j++)traco(op,0x525961,[[.608,.24+j*.06],[.734,.254+j*.06],[.802,.267+j*.06]],.027,.012);
     traco(tinta,0,[[.415,.433],[.486,.39],[.528,.304],[.583,.177]],.025,.027);
     traco(fibra,0,[[0,.133],[.472,.128],[.675,.13],[.856,.153],[.93,.194]],.038,.043);
     traco(op,aco,[[0,.113],[.463,.109],[.677,.114],[.866,.134],[.945,.183]],.079,.006);
     // Masque duplo em arco. Cada lente usa uma concha, projetores e lâmina.
     faixa(op,preto,[[.344,.483,.506],[.503,.448,.532],[.714,.467,.596],[.834,.497,.586],[.874,.549,.571]],.014);
     faixa(op,0x2c3949,[[.39,.484,.504],[.54,.458,.527],[.734,.48,.585],[.834,.513,.573]],.023);
     for(let i=0;i<3;i++){
      const x=.561+.091*i,y=.494+.018*i;
      op.oval(0x788895,...ponto(s*x,y,.027),.041,.036,.019);
      op.oval(0x101622,...ponto(s*x,y,.038),.035,.03,.017);
      led.oval(0,...ponto(s*x,y,.052),.018,.017,.009,9,4)
     }
     traco(led,0,[[.375,.49],[.446,.475],[.533,.463],[.707,.479],[.799,.502],[.858,.546]],.042,.011);
     traco(led,0,[[.473,.513],[.627,.553],[.754,.58],[.827,.573]],.043,.008);
     traco(op,0xe8a03e,[[.805,.538],[.846,.548]],.048,.006);
     traco(op,cromo,[[0,.447],[.058,.49],[.023,.481],[0,.466]],.011,.007)
    }else{
     // Conjunto traseiro envolvente, lente interna escura e LED de posição.
     faixa(fibra,0,[[0,.621,.841],[.421,.617,.854],[.732,.601,.862],[.909,.681,.842],[.943,.721,.808]],.011);
     faixa(op,0x280e1a,[[.115,.644,.796],[.467,.623,.82],[.76,.631,.835],[.917,.714,.831]],.026);
     traco(traseiro,0,[[0,.785],[.328,.788],[.563,.803],[.824,.823],[.911,.79],[.891,.739],[.782,.677],[.702,.66],[.404,.655]],.04,.016);
     traco(stop,0,[[.344,.756],[.606,.771],[.798,.782],[.824,.766],[.735,.702],[.559,.686]],.048,.012);
     for(let k=0;k<8;k++){
      const x=.361+k*.041;
      traco(stop,0,[[x,.691+.002*k],[x+.021,.728+.002*k]],.045,.007)
     }
     const canto=serie(12,u=>lado(s,2.273-.322*u,.823-.106*u,.012));
     op.fio(preto,canto,.034,6);traseiro.fio(0,canto.map(([x,h,z])=>[x+.019*s,h+.006,z+.017]),.012);
     traco(re,0,[[.177,.682],[.292,.684]],.039,.01);
     traco(op,cromo,[[0,.694],[.067,.754],[.019,.743],[0,.72]],.039,.008);
     // Moldura em fibra, extrator, aletas inclinadas e pontas de escape ocas.
     faixa(fibra,0,[[0,.134,.547],[.309,.146,.551],[.442,.159,.416],[.764,.183,.412],[.872,.237,.401]],.019);
     faixa(op,preto,[[0,.227,.546],[.273,.221,.559],[.382,.339,.589],[.447,.364,.434]],.025);
     faixa(op,preto,[[.621,.416,.57],[.783,.435,.623],[.86,.497,.635]],.021);
     for(let k=0;k<4;k++)traco(op,0x4e5661,[[.669,.454+k*.034],[.766,.471+k*.034],[.819,.505+k*.034]],.036,.009);
     traco(traseiro,0,[[.442,.544],[.511,.551],[.6,.574]],.026,.008);
     traco(fibra,0,[[0,.136],[.413,.15],[.629,.164],[.816,.189],[.953,.318]],.054,.031);
     traco(op,0x69717c,[[0,.112],[.405,.128],[.702,.148],[.843,.172],[.951,.258]],.079,.007);
     for(let i=0;i<4;i++){
      const x=.055+.114*i;
      fibra.bloco(0,s*x,.198,2.24,.018,.163,.296,-.29,0,-s*x*.44)
     }
     for(let i=0;i<2;i++){
      const x=s*(.562+.169*i);
      const tubo=(c,p)=>{
       op.pele(c,30,p.length-1,(a,v)=>{
        const [z,r]=p[Math.round(v*(p.length-1))];
        return [x+r*cos(a*TAU),.261+r*sin(a*TAU),z]
       })
      };
      tubo(0x151922,[[2.122,.093],[2.296,.089],[2.303,.081]]);
      tubo(0x9eacb1,[[2.251,.083],[2.331,.082],[2.344,.08],[2.345,.069],[2.337,.066]]);
      tubo(0x1f242f,[[2.339,.068],[2.287,.064]]);
      tubo(0x080a12,[[2.291,.064],[2.291,0]])
     }
    }
   }
  }
  for(const dir of lados){
   const y=dir<0?.309:.467,z=dir<0?-2.408:2.333;
   op.bloco(preto,0,y,z,.481,.163,.033);
   const m=mesh(plane,flat(0xffffff,{map:license}),0,y,z+.018*dir,chassi,false);
   m.name='Placa Ícaro';m.scale.set(.436,.136,1);m.rotation.y=dir<0?PI:0
  }
  // A asa ativa e o kit da garagem são componentes independentes.
  const perfilAsa=new Lote(false),placas=new Lote(false);
  for(const s of lados){
   perfilAsa.fio(0,[[s*.622,-.086,-.132],[s*.628,.044,-.064],[s*.629,.082,.034]],.028,6);
   placas.pele(0,3,2,(u,v)=>[s*(1.012+.014*v),.038+v*.114+.023*u,-.133+.278*u+.018*v],s>0)
  }
  const asaPonto=(u,v)=>[(2*u-1)*1.019,.064+.036*(2*u-1)**2+.029*v*v-.009*sin(v*PI),-.13+.267*v-.019*(2*u-1)**2];
  perfilAsa.pele(0,24,5,asaPonto,true);
  perfilAsa.fio(0,serie(23,u=>asaPonto(u,1)),.016,5);
  perfilAsa.fio(0,serie(23,u=>asaPonto(u,0)),.011,5);
  for(const m of [corCarro,acabamento,aro,farol,freio,luzTraseira,luzRe])m.side=T.DoubleSide;
  perfilAsa.montar(asa,acabamento,'Perfil móvel',true);placas.montar(asa,corCarro,'Pontas');
  tinta.montar(chassi,corCarro,'Ícaro GT · painéis',true);
  fibra.montar(chassi,acabamento,'Compostos',true);
  op.montar(chassi,pinturaDePecas,'Interior e molduras');
  led.montar(chassi,farol,'Projetores');
  traseiro.montar(chassi,luzTraseira,'Posição');
  stop.montar(chassi,freio,'Freios');
  re.montar(chassi,luzRe,'Ré');
  const vidroGT=cristal.montar(chassi,vidro,'Para-brisa e janelas');
  return {oclusao,condutor,vidroGT}
 }

 function rodaIcaro(s,z){
  const eixo=group(carro,s*(z<0?.922:.941),.364,z),p=group(eixo);
  if(z<0)direcionais.push(eixo);
  rodas.push(p);eixo.name='eixo';p.name='roda';
  const l=new Lote(),m=new Lote(false),f=new Lote();
  const torno=(c,pts,n=36)=>l.torno(c,s,0,0,0,pts,n);
  torno(0x171a20,[[-.128,.244],[-.14,.307],[-.129,.341],[-.097,.361],[-.081,.364],[.084,.364],[.111,.356],[.133,.331],[.135,.304],[.127,.266]],42);
  torno(0x292b31,[[.135,.319],[.137,.313],[.136,.31],[.133,.308]]);
  torno(0x090c12,[[.133,.281],[.131,.249],[-.094,.232],[-.094,0]]);
  for(const x of [-.064,-.019,.019,.064])torno(preto,[[x-.004,.3646],[x+.004,.3646]]);
  for(let k=0;k<28;k++){
   const a=k*TAU/28;
   for(const t of lados)l.pele(preto,3,1,(u,v)=>{
    const ang=a-.074*u+.013*v,r=.365-.005*u-.016*u**5;
    return [.128*t*s*u,r*cos(ang),r*sin(ang)]
   })
  }
  torno(0x242d35,[[.066,.219],[.096,.21],[.098,.068]]);
  torno(0x80888a,[[.094,.21],[.103,.206],[.103,.11],[.098,.102]]);
  torno(0x353c44,[[.102,.105],[.112,.099],[.113,.058]]);
  for(let i=0;i<24;i++){
   const a=i*TAU/24;
   for(let j=0;j<2;j++){
    const b=a+.043*j,r=.188-j*.039;
    l.bloco(0x262c34,s*.104,r*cos(b),r*sin(b),.003,.012,.011,b)
   }
  }
  m.torno(0,s,0,0,0,[[.101,.274],[.128,.274],[.142,.269],[.142,.255],[.126,.249],[.069,.247]],42);
  m.torno(0,s,0,0,0,[[.126,.078],[.153,.071],[.158,.032],[.158,0]],24);
  raios(m,0,s,.266,.147,0,0,6,true,true);
  torno(0x0d1622,[[.153,.039],[.161,.035],[.163,0]],20);
  for(let i=0;i<6;i++){
   const a=i*TAU/6;
   l.torno(cromo,s,.16,.054*cos(a),.054*sin(a),[[-.009,.011],[.004,.011],[.005,.007],[.006,0]],6);
   if(i<3)l.bloco(aco,s*.165,0,(i-1)*.014,.004,.032,.006,.49)
  }
  // Indicadores da lateral do pneu fundidos à borracha.
  for(const j of lados)for(let i=0;i<7;i++){
   const a=PI*(j>0?1:0)+.079*(i-3);
   l.bloco(0x53565a,s*.136,.293*cos(a),.293*sin(a),.004,.019,.011,a-.163)
  }
  f.oval(0xbc261b,s*.114,.022,.174,.022,.092,.052,10,6,.126);
  f.bloco(0xea3a20,s*.129,.018,.178,.012,.118,.039,.112);
  for(let i=0;i<3;i++)f.bloco(0xd8dee0,s*.137,.039-i*.018,.178,.005,.009,.023,.119);
  l.montar(p,pinturaDePecas,'Pneu e freio',true);m.montar(p,aro,'Liga forjada');
  f.montar(eixo,pinturaDePecas,'Pinça')
 }
 // Acabamento dos dois monocoques de competição. A curvatura e os planos de
 // projeção vêm de cada carroceria, inclusive junto aos faróis e aos flancos.
 function cockpitGT(g,cristal,rs,cupula,cauda,flanco,capo){
  const op=new Lote(),y=rs?.911:.727,h=rs?1.472:1.287,z=rs?.031:.006,x=rs?.377:.369,acento=rs?0x19b8c0:0xf6a344;
  cabine(op,y,h,z,true,acento,x);
  op.bloco(feltro,0,y-.02,.072,1.341,.091,1.968);
  op.bloco(preto,0,y+.011,1.036,1.102,.113,.762);
  for(let j=0;j<4;j++){
   const k=.764+.116*j;
   op.bloco(aco,0,y+.083,k,.659,.017,.034);
   for(const s of lados)op.bloco(0x3a4753,s*.377,y+.062,k,.064,.046,.078)
  }
  // Frisos da cobertura, limpador articulado e contraventamento do habitáculo.
  const curva=(f,z,d=.014)=>{
   const [x,k,a]=cupula(f,z);return [x+f*d,k+d,a]
  };
  for(const s of lados){
   op.fio(feltro,serie(22,u=>{
    const z=mix(rs?-1.054:-1.236,.533,u);
    return curva(s*(.506+.129*max(0,-z)),z,.009)
   }),.009);
   op.fio(grafite,serie(11,u=>curva(s*(.968-.234*u),mix(-.793,-.606,u),.013)),.011);
   const q=rs?1.021:.891;
   op.fio(rs?0x11939e:0x3e4755,[[s*.522,q,.498],[-s*.439,q+.266,.58]],.019,6);
   op.fio(grafite,[[s*.523,q-.057,.511],[s*.474,q+.245,.522],[s*.399,q+.291,.498]],.027,6);
   for(let j=0;j<3;j++){
    const p=serie(6,u=>flanco(s,(rs?.613:.46)+.047*u+.095*j,.287+.364*u));
    op.fio(0x47535f,p.map(([x,y,z])=>[x+.046*s,y,z]),.007)
   }
   // Fechos rápidos do capô e projetores com anel usinado.
   const z=rs?-2.225:-2.29;
   const face=(x,y,d)=>[s*x,y,cauda(s*x,z)-d];
   const lente=rs?[[.548,.608,.029],[.659,.62,.03],[.742,.614,.032]]:
    [[.563,.469,.024],[.659,.485,.028],[.746,.506,.027]];
   for(const [x,y,r] of lente){
    op.oval(0xaab5c3,...face(x,y,.036),r*1.082,r*1.083,.014);
    op.oval(0x142234,...face(x,y,.044),r*.89,r*.89,.016);
    op.oval(0xb7e7ee,...face(x,y,.06),r*.62,r*.62,.006,8,5)
   }
   if(rs){
    for(const x of [.096,.288]){
     // Quatro projetores auxiliares com lentes estriadas, aros e parafusos.
     for(let j=-2;j<=2;j++)op.fio(0xb2d6de,[face(x+j*.019,.505,.146),face(x+j*.019,.595,.146)],.0019);
     for(const k of lados)op.oval(cromo,...face(x+k*.058,.497,.15),.009,.009,.009,6,4);
     op.fio(aco,[[x*s,.464,cauda(x,z)-.093],[s*x,.399,cauda(x,z)-.024]],.014)
    }
   }else for(let j=0;j<6;j++){
    const x=.065+.069*j;
    op.fio(0x434955,[face(x,.162,.031),face(x+.023,.213,.034),face(x,.265,.034),face(x+.023,.319,.038)],.004);
    op.fio(0x272e3b,[face(x+.052,.169,.031),face(x+.023,.213,.034),face(x+.052,.266,.034),face(x+.023,.319,.038)],.004)
   }
   const tras=(x,y,d)=>[s*x,y,cauda(x,-z)+d];
   for(let j=0;j<7;j++){
    const x=(rs?.497:.433)+j*.041;
    op.fio(rs?0x580e1e:0x5e142b,[tras(x,rs?.766:.658,.028),tras(x+.022,rs?.866:.751,.028)],.012)
   }
   for(const u of [.27,.31,.35])op.fio(0x627381,[tras(u,rs?.456:.332,.041),tras(u+.026,rs?.573:.439,.042)],.005)
  }
  const zBase=rs?-.984:-1.148;
  op.fio(preto,serie(21,u=>curva(.976*u-.488,zBase+.116*(2*u-1)**2,.009)),.013);
  for(let j=0;j<2;j++){
   const t=.404*j-.406;
   const p=serie(9,u=>curva(t+.411*u,zBase+.081+.054*u,.017));
   op.fio(0x171c23,p,.011);op.fio(0x363e4d,[curva(t+.08,zBase+.054,.011),p[6]],.009)
  }
  op.bloco(preto,0,rs?.34:.228,rs?-2.293:-2.337,.434,.133,.037);
  veicular57.habitaculo(op,y,h,z,x,acento,true);
  veicular57.esporte(op,rs,capo,cupula,flanco,cauda);
  op.montar(g,pinturaDePecas,'Acabamento interno');
  piloto(y,h,z,true,acento,x).montar(g,pinturaDePecas,'Condutor');
  fumê(cristal,rs?.584:.609);
  for(const o of g.children)if(o.material===cristal)o.castShadow=false
 }
 function rodaGT(p,s,rs,metal,friso,escuro,borracha){
  const x=rs?.146:.138,r=rs?.231:.257,n=rs?6:7;
  const l=new Lote(false),v=new Lote(false),m=new Lote(false),sulco=new Lote(false);
  raios(l,0,s,r,x,0,0,n,true,true);
  for(let j=0;j<n;j++)for(const dir of lados){
   const a=TAU*j/n;
   v.pele(0,4,1,(u,t)=>{
    const b=a+dir*(.032+.136*u*u+.012*t),k=.075+u*(r-.084);
    return [(x+.009*sin(PI*u)+.003)*s,k*cos(b),k*sin(b)]
   });
   const q=a+.191*dir;
   m.bloco(0,s*(rs?.127:.117),.16*cos(q),.16*sin(q),.006,.012,.012,q)
  }
  if(!rs){
   for(const a of [-.064,-.012,.035,.071])m.torno(0,s,0,0,0,[[a-.004,.3548],[a+.004,.3548]],32);
   for(let i=0;i<26;i++){
    const a=TAU*i/26;
    for(const dir of lados)sulco.pele(0,3,1,(u,v)=>{
     const x=.086+.04*u,k=.355-.018*u**2,b=a+.05*u+.126*v;
     return [s*x*dir,k*cos(b),k*sin(b)]
    })
   }
   for(const dir of lados)for(let i=0;i<7;i++){
    const a=(i-3)*.076+dir*PI/2;
    v.bloco(0,.135*s,.299*cos(a),.299*sin(a),.005,.015,.008,a-.27)
   }
   sulco.montar(p,borracha)
  }
  veicular57.freio(l,m,v,s,rs?.1225:.1135,rs?.179:.19,36);
  l.montar(p,metal);v.montar(p,friso);m.montar(p,escuro)
 }
 function frenteGT(p,mapa,rs){
  const placa=mesh(plane,flat(0xffffff,{map:mapa}),0,rs?.34:.228,rs?-2.314:-2.357,p,false);
  placa.name='Placa dianteira';placa.scale.set(.395,.119,1);placa.rotation.y=PI
 }
 const pneusDistantes=new Map();
 function nivelGT(root,rodas,raio,vidro){
  const condutor=root.getObjectByName('Condutor'),interno=root.getObjectByName('Acabamento interno');
  const opacidade=vidro.opacity;
  const pares=rodas.map(p=>{
   const s=Math.sign(p.parent.position.x),chave=s*raio;
   if(!pneusDistantes.has(chave)){
    const l=new Lote();
    l.torno(feltro,s,0,0,0,[[-.132,raio-.013],[-.11,raio],[.116,raio],[.139,raio-.027],[.142,0]],16);
    l.torno(aco,s,0,0,0,[[.143,.683*raio],[.144,0]],16);
    l.torno(grafite,s,0,0,0,[[.145,.569*raio],[.146,0]],16);
    for(let i=0;i<3;i++)l.bloco(cromo,s*.148,0,0,.006,raio*1.27,.024,i*PI/3);
    pneusDistantes.set(chave,l.geometria())
   }
   const atual=p.children[0];
   return {p,atual,geometria:atual.geometry,material:atual.material,longo:pneusDistantes.get(chave)}
  });
  const geral=veicular57.grausGT(root);
  let distante=false;
  return ()=>{
   // A vitrine, os close-ups de reprise e o carro pilotado conservam as
   // malhas integrais. A redução só afeta o rival distante e o carro deixado.
   const cidade=root.parent===scene,parado=root.parent===carro&&walking;
   const dist2=(cidade||parado)?camera.position.distanceToSquared((parado?carro:root).position):0;
   geral(dist2);
   const d=dist2>(distante?31:37)**2;
   condutor.visible=!parado&&!d;
   if(d===distante)return;
   distante=d;interno.visible=!d;vidro.opacity=d?1:opacidade;
   for(const {p,atual,geometria,material,longo} of pares){
    atual.geometry=d?longo:geometria;
    atual.material=d?pinturaDePecas:material;
    for(let i=1;i<p.children.length;i++)p.children[i].visible=!d
   }
  }
 }

 function exibir(i){
  const g=frota[i].clone(),m=g.children[0].material,c=m.clone();
  c.customProgramCacheKey=m.customProgramCacheKey;c.onBeforeCompile=m.onBeforeCompile;
  g.children[0].material=c;g.userData.parado56=true;
  detalhar(g,2);return g
 }


 return {rua,estacionar,atualizar,detalhar,rodar,auxiliar,trajeto,emplacar,placa,contato,paleta,icaro,exibir,fumê,cockpitGT,rodaGT,frenteGT,nivelGT,lote57:c=>new Lote(c)}
})();
