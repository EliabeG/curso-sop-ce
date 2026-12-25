'use strict';
// Navegação comum às caminhadas, saídas do carro e enquadramentos.
// Quadrículas de 12 m evitam percorrer todas as peças a cada passo.
const circulacao56=(()=>{
 const {abs,min,max,sin,cos,hypot,floor,PI}=Math,raio=.27;
 // Em marcha o antebraço chega a 456 mm do eixo. Aplicar a margem
 // só à entrada térrea preserva a circulação entre os móveis.
 const ombro=.460,frentes=new WeakMap();
 const M=malha56,D=distritos56,quadro=new Map(),obstaculos=[],portarias=torres56.apartamentos();
 const elevadores=new Map(portarias.map(t=>[t.x+','+t.z,t]));
 const chave=(i,j)=>i*1000+j,vazio=[],celula=(x,z)=>quadro.get(chave(floor(x/12),floor(z/12)))||vazio;
 const mover=(q,x,z,raio)=>{
    const u=x-q.x,v=z-q.z;
    const a=max(0,abs(u*q.ca-v*q.sa)-q.rx),b=max(0,abs(u*q.sa+v*q.ca)-q.rz);
    return a*a+b*b<raio*raio-1e-8
 };
 const dentro=(o,x,z,r=0)=>abs(x-o.x)<o.w/2+r&&abs(z-o.z)<o.d/2+r;
 function faixa(o,x,z,r){
    const a=max(0,abs(x-o.x)-o.w/2),b=max(0,abs(z-o.z)-o.d/2);
    return a*a+b*b<r*r-1e-8
 }
 function registrar(p,l=null){
    const {x,z}=l?M.global(l,p.x,p.z):p,ca=cos(l?.ang||0),sa=sin(l?.ang||0);
    const e={x,z,rx:p.w*.5,rz:p.d*.5,ca,sa,h:p.h??4,tipo:p.tipo||'comércio',lote:p.lote||null};
    const w=abs(ca)*e.rx+abs(sa)*e.rz+4,d=abs(sa)*e.rx+abs(ca)*e.rz+4;
    if(![x,z,w,d,e.h].every(Number.isFinite))throw Error('Obstáculo sem medidas');
    obstaculos.push(e);
    for(let i=floor((x-w)/12);i<=floor((x+w)/12);i++)for(let j=floor((z-d)/12);j<=floor((z+d)/12);j++){
       const a=chave(i,j);if(!quadro.has(a))quadro.set(a,[]);quadro.get(a).push(e)
    }
 }
 for(const p of obstaculos56.inventario())registrar(p);
 for(const p of M.predios)registrar({...p,w:p.w+.596,d:p.d+.596,h:4+p.floors*3.28,tipo:'torre'});
 for(const l of D.lojas)for(const a of l.obstaculos)registrar(a,l);
 for(const l of D.casas){
   const {c}=l;
   // A caixa que seleciona a casa deve girar junto da fachada. Com a
   // largura e a profundidade fixas no mundo algumas ombreiras ficavam fora.
   registrar({x:0,z:0,w:c.w,d:c.d,h:c.altura,tipo:'residência',lote:l},c);
   for(const a of l.solidos)registrar(a,c);
   const p=c.pisos[0],r=p.frente*.5,unica=p.frente<1.2,pr=unica?2*r-.10:r-.056;
   const h=p.vaos.find(v=>v.tipo==='entrada').hi-.05;
    const pecas=[-1,1].map(s=>({x:s*(r-.023),z:c.d/2-.08,w:.046,d:.163}));
   for(const s of unica?[c.detalhe%2?1:-1]:[-1,1]){
     // O puxador fica dentro da madeira. A caixa inclui os frisos da face interna.
      const folha={x:s*(r-.020),z:c.d/2+.004+pr/2,w:.058,d:pr};
      pecas.push(folha);
      registrar({...folha,h:c.cota+h-.012,tipo:'folha da entrada'},c)
   }
    frentes.set(l,{pecas,r,limite:r-.049-ombro,ponta:c.d/2+.004+pr})
 }
 // Uma parede não pode obstruir seu próprio vão. As guarnições, o mobiliário e
 // a prumada da escada são medidos no sistema de coordenadas do pavimento.
 const interiores=new Map();
 for(const p of moradias56.pisos){
   const paredes=p.paredes.concat(p.fixos).filter(b=>b.y-b.h*.5<1.79);
   for(const q of p.mobilia)if(q.barreira)paredes.push(q);
   for(const v of p.vaos)if(v.tipo!=='janela'&&v.tipo!=='varanda'){
     for(const s of [-1,1])paredes.push({x:v.x+s*(v.span/2-.032),z:v.z,w:.064,d:v.d+.008});
   }
   interiores.set(p,paredes)
 }
 let estado=null,retorno=null;
 function sair(){
   estado=retorno=null;
   if(D.apartamento)D.abrir(null)
 }
 const emCasa=(l,x,z,r=.01)=>abs(x)<l.c.w*.5+r&&abs(z)<l.c.d*.5+r;
 function casa(x,z){
    if(D.apartamento){
       const l=D.apartamento,pt=M.local(l.c,x,z);
       if(emCasa(l,pt.x,pt.z,1.97))return {l,...pt}
    }
    for(const item of celula(x,z)){
       if(!item.lote)continue;
       const l=item.lote,p=M.local(l.c,x,z);
       if(abs(p.x)<l.c.w/2+.79&&p.z> -l.c.d/2-.79&&p.z<l.c.d/2+l.varanda+.38)return {l,...p}
    }
    return null
 }
 function sobreEscada(p,u,v,m=0){
    const e=p.escada;
    return !!e&&abs(u-e.x)<e.w/2&&v>=e.z0-m&&v<=e.z1+m
 }
 function destino(l,u,v,anterior=estado){
    const c=l.c,igual=anterior&&l===anterior.l;
    let andar=igual?anterior.andar:0;
    const p=c.pisos[andar],e=p.escada;
    if(!c.apto&&!andar&&!emCasa(l,u,v,.001)&&!(abs(u)<p.frente/2&&v>0))return null;
    let degrau=false,piso=p.y;
    if(e){
       degrau=sobreEscada(p,u,v);
       if(degrau){
          if(!igual)return null;
          if(!anterior.degrau&&(!andar&&anterior.z>e.z0+.018||andar&&anterior.z<e.z1-.018))return null;
          piso=c.cota+e.altura*clamp((v-e.z0)/(e.z1-e.z0)+.5/e.passos,0,1)
       }else if(igual&&anterior.degrau){
          if(v>e.z0&&v<e.z1)return null;
          andar=v>=e.z1?1:0;piso=c.pisos[andar].y
       }
    }
    return {l,x:u,z:v,andar,degrau,piso}
 }
 function entrada(l,u,v,pre){
    const c=l.c,X=c.w/2,Z=c.d/2;
    if(c.apto){
       const A=l.a;
       if(abs(u)>X-.16-raio||v< -Z+.16+raio||v>Z+A.profundidade-.143-raio)return false;
       if(v>Z&&abs(u)>A.largura/2-.152-raio)return false;
       if(abs(v-Z)<.19+raio&&abs(u)>A.vao*.5-raio-.015)return false
    }
    // O patamar da varanda não pode virar um atalho para o térreo.
    // Descontar a espessura total dos balaústres e da porta recolhida.
    if(!c.apto&&pre?.l===l&&pre.andar===1&&v>Z-.16){
       if(v>Z+l.varanda-.139-raio||abs(u)>l.portico-.073-raio)return false;
       if(v<Z+.185+raio&&abs(u)>.606-raio)return false
    }
    const estadoAlvo=destino(l,u,v,pre);
    if(!estadoAlvo&&emCasa(l,u,v))return false;
    const p=c.pisos[estadoAlvo?.degrau?0:(estadoAlvo?.andar||0)],esc=p.escada;
    if(!c.apto&&!p.i&&v>Z-.63&&abs(u)<1.2){
       const f=frentes.get(l);
       if(f)for(const t of f.pecas)if(faixa(t,u,v,ombro))return false
    }
    for(const b of interiores.get(p))if(faixa(b,u,v,raio))return false;
    // A posição candidata e a malha visível usam o mesmo curso da porta.
    // A mochila projeta-se além do cilindro de colisão do centro do corpo.
    const folha=p.porta58;
    if(folha&&abs(v-folha.z)<.38){
       const x=folha.x+moradias56.correr58(folha,u,v);
       if(faixa({x,z:folha.z,w:folha.w,d:.044},u,v,.35))return false
    }
    // O lado alto de um lance bloqueia a entrada por baixo. O lado aberto
    // do patamar de cima só é acessível seguindo o curso dos degraus.
    if(esc&&abs(u-esc.x)<esc.w*.5+raio&&v>=esc.z0&&v<esc.z1+raio){
       if(!p.i&&!estadoAlvo?.degrau&&v>=esc.z1-.001&&!(pre?.degrau&&pre.l===l))return false;
       if(estadoAlvo?.degrau&&abs(u-esc.x)>esc.w*.5-raio)return false
    }
    return true
 }
 function pertoDoCarro(p,x,z){
    if(!p)return false;
    const {x:u,z:v}=M.giro(-p.yaw,x-p.x,z-p.z);
    const a=max(0,abs(u)-1.085),b=max(0,abs(v)-2.367);
    return a*a+b*b<raio*raio||abs(v+.635)<.101+raio&&abs(u)<1.231+raio
 }
 function livre(x,z,carroEstacionado=null,pre=estado){
    if(D.apartamento){
       const l=D.apartamento,p=M.local(l.c,x,z);return entrada(l,p.x,p.z,pre)
    }
    if(pre?.andar===1&&pre.l&&!pre.l.c.apto){
       const u=M.local(pre.l.c,x,z);
       return entrada(pre.l,u.x,u.z,pre)
    }
    if(pertoDoCarro(carroEstacionado,x,z))return false;
    for(const p of celula(x,z)){
       if(!mover(p,x,z,p.lote||p.tipo==='folha da entrada'?ombro:raio))continue;
       if(!p.lote)return false;
       const q=M.local(p.lote.c,x,z);
       if(!entrada(p.lote,q.x,q.z,pre))return false
    }
    return true
 }
 function atualizar(x,z){
    const v=casa(x,z);
    if(D.apartamento&&!v){sair();return null}
    const ant=estado;
    estado=v?destino(v.l,v.x,v.z):null;
    if(estado&&!estado.andar&&!estado.l.c.apto&&estado.z>estado.l.c.d*.5+.61)estado=null;
    if(estado&&estado.l!==ant?.l&&estado.z<estado.l.c.d/2+1)estado.novo=true;
    return estado
 }
 function pertoDaFrente(p){
    if(D.apartamento||estado?.andar)return null;
    for(const item of celula(p.x,p.z)){
       if(!item.lote)continue;
       const c=item.lote.c,f=frentes.get(item.lote),q=M.local(c,p.x,p.z);
       if(f&&abs(q.x)<f.r+.72&&q.z>c.d/2-.85&&q.z<f.ponta+.72)return {c,f}
    }
    return null
 }
 // Se o ombro encontra a folha ao entrar, deslizar em direção ao
 // espaço livre no referencial da casa. Nunca deslocar em repouso
 // nem dar um salto lateral maior que o passo solicitado.
 function contornar(p,a,b,frente,aceita){
    const {c,f}=frente,o=M.local(c,p.x,p.z),q=M.local(c,a,b);
    const dx=q.x-o.x,dz=q.z-o.z,d=hypot(dx,dz);
    if(d<1e-8)return false;
    // Na porta de uma folha o lado oposto fica aberto. Não deixar a
    // componente transversal da passada oblíqua conduzir o técnico para
    // fora do vão quando ele já está cruzando a parte central.
    const guiado=abs(dz)>abs(dx)&&abs(o.x)<f.r-.118&&abs(q.x)>abs(o.x)+.0001&&
       o.z>c.d/2-.33&&o.z<f.ponta+.42;
    if(!guiado&&aceita(a,b)){p.x=a;p.z=b;return true}
    const tentar=(x,z)=>{
       const w=M.global(c,x,z);
       if(!aceita(w.x,w.z))return false;
       p.x=w.x;p.z=w.z;return true
    };
    if(abs(o.x)<f.r-.022&&abs(dz)>.00001&&
       (dz<0?o.z>c.d/2-.16:o.z<f.ponta)){
       const x=clamp(q.x,-f.limite+.001,f.limite-.001);
       const t=clamp(x-o.x,-.79*d,.79*d);
       const z=o.z+Math.sign(dz)*min(abs(dz),Math.sqrt(max(0,d*d-t*t)));
       if(tentar(o.x+t,z)||abs(t)>1e-7&&tentar(o.x+t,o.z))return true
    }
    return abs(dz)>.00001&&tentar(o.x,q.z)||abs(dx)>.00001&&tentar(q.x,o.z)
 }
 function deslocar(p,x,z,car,permitir,rumo=p.yaw){
    const aceita=(x,z)=>livre(x,z,car)&&(D.apartamento||permitir(x,z));
    const r0=p.x,s0=p.z;
    // Passos pequenos e deslizamento no eixo da parede. Impede atravessar um
    // batente ao correr, inclusive com o navegador momentaneamente lento.
    const n=max(1,Math.ceil(hypot(x-r0,z-s0)/.094)),du=(x-r0)/n,dv=(z-s0)/n;
    const frente=pertoDaFrente(p);
    for(let i=0;i<n;i++){
       const a=p.x+du,b=p.z+dv;
       if(!frente||!contornar(p,a,b,frente,aceita)){
          if(aceita(a,b)){p.x=a;p.z=b}
          else if(abs(du)>.00002&&aceita(a,p.z))p.x=a;
          else if(abs(dv)>.00002&&aceita(p.x,b))p.z=b;
          else break
       }
       atualizar(p.x,p.z)
    }
    // Ao girar de lado, a bota projetada à frente ultrapassa o
    // cotovelo. Encurtar a passada apenas ao alcance das ferragens.
    if(frente&&abs(p.v)>.79){
       const {f,c}=frente,q=M.local(c,p.x,p.z);
       if((abs(q.x)>f.limite+.035||abs(sin(rumo-c.ang))>.46)&&
          f.pecas.some(t=>faixa(t,q.x,q.z,.58)))p.v=Math.sign(p.v)*.79
    }
    return hypot(p.x-r0,p.z-s0)
 }
 function saidaMotorista(p,permitir){
    // Verifica o leque da porta, espelho e posição final do motorista.
    function mundo(x,z){const q=M.giro(p.yaw,x,z);return {x:p.x+q.x,z:p.z+q.z}}
    function passa(q){
       if(q.x< -409||q.x>19.02||abs(q.z)>309||!livre(q.x,q.z,null,null)||!permitir(q.x,q.z))return false;
       const c=casa(q.x,q.z);return !(c&&emCasa(c.l,c.x,c.z))
    }
    const a=mundo(-1.78,.23);
    if(!passa(a)||!passa(mundo(-1.54,.70))||!passa(mundo(-1.85,.76)))return null;
    for(let i=0;i<=8;i++){
       const t=1.15*i/8;
       for(const r of [.28,.58,.86,1.11,1.326])
         if(!passa(mundo(-.996-r*sin(t),-.907+r*cos(t))))return null
    }
    return a
 }
 function desembarque(p,permitir){
    for(const [u,v] of [[-1.78,0],[1.78,0],[-1.94,1],[1.94,1],[-1.94,-1],[1.94,-1],[0,2.96],[0,-2.96],[-2.54,0],[2.54,0]]){
       const q=M.giro(p.yaw,u,v),x=p.x+q.x,z=p.z+q.z;
       if(x< -409||x>19.02||abs(z)>309||!livre(x,z,p,null)||!permitir(x,z))continue;
       const c=casa(x,z);if(c&&emCasa(c.l,c.x,c.z))continue;
       return {x,z}
    }
    return null
 }
 function altura(x,z){
    if(estado&&(estado.andar===1||(estado.l.c.apto)||emCasa(estado.l,estado.x,estado.z,.002)))return estado.piso;
    const v=casa(x,z);
    if(v){
       const {l,x:u,z:a}=v,c=l.c;
       if(abs(u)<=c.w/2&&abs(a)<=c.d/2+(l.varanda??0))return c.cota
    }
    const acesso=typeof patios56!=='undefined'?patios56.alturaRampa?.(x,z):null;
    if(acesso!=null)return acesso;
    const piso=passagens56.piso(x,z);if(piso!=null)return piso;
    for(const t of M.passagens){
       if(abs(x-t.x)>36||abs(z-t.z)>36)continue;
       const p=M.local(t,x,z);
       if(abs(p.x-M.curva(t,p.z))<t.raio+2.22&&abs(p.z)<36)return .175
    }
    if(x>=-410&&x<=10&&abs(z)<310){
       const qx=abs(x-100*Math.round(x/100)),qz=abs(z-100*Math.round(z/100));
       if(min(qx,qz)>=10)return .153
    }
    return x>10&&x<=20?.172:x>20?-.101:.01
 }
 function pertoPortal(p){
    const l=D.apartamento;
    if(l)return l.a;
    for(const a of portarias){
       const {x,z}=a.porta;
       if(hypot(p.x-x,p.z-z)<2.28)return a;
       const b=M.predios.find(b=>b.x===a.x&&b.z===a.z);
       if(b&&abs(p.x-x)<1.976&&abs(p.z-(b.z+Math.sign(z-b.z)*(b.d*.5+1.31)))<1.83)return a
    }
    return null
 }
 function elevador(p,a){
    if(D.apartamento){
       const volta=retorno;sair();Object.assign(p,volta);return 'Térreo'
    }
    if(!a)return '';
    retorno={x:p.x,z:p.z,yaw:p.yaw};
    const l=D.abrir(a),v=M.global(l.c,0,l.c.d/2-1.105);
    Object.assign(p,v);p.yaw=l.c.ang;atualizar(p.x,p.z);
    return l.c.nome
 }
 // Sob a marquise a passada de corrida abre os cotovelos além do vão.
 // Desacelerar antes do alcance do braço e retomar depois da soleira.
 function ritmoPorta(x,z){
   if(D.apartamento||estado?.andar)return 1;
   for(const item of celula(x,z)){
      if(!item.lote)continue;
      const c=item.lote.c,p=M.local(c,x,z),b=c.pisos[0].frente;
      const fora=p.z-c.d*.5,ponta=b<1.2?b-.096:b/2-.052;
      const distancia=max(abs(p.x)-b*.5,-fora,fora-ponta);
      if(distancia<1.66){
         const r=clamp((distancia-.61)/1.05,0,1);
         return r*r*(3-2*r)
      }
   }
   return 1
 }
 function visao(x,z){
    const c=casa(x,z);
    if(c&&(c.l.c.apto||abs(c.x)<c.l.c.w*.5&&c.z<=(c.l.c.d*.5+c.l.varanda+.26)&&c.z> -c.l.c.d*.5))return c.l;
    for(const q of D.lojas){
       if(abs(q.x-x)>37||abs(q.z-z)>37)continue;
       const a=M.local(q,x,z);
       if(q.tetos.some(t=>dentro(t,a.x,a.z,.12)))return q
    }
    return null
 }
 function cameraLivre(x,z,y,cx,cz,cy){
    const passos=Math.ceil(hypot(cx-x,cz-z)/.32);
    for(let i=1;i<=passos;i++){
       const k=i/passos,a=mix(x,cx,k),b=mix(z,cz,k),h=mix(y,cy,k);
       for(const p of celula(a,b)){
          if(h>p.h+.211||!mover(p,a,b,.193))continue;
          return max(0,(i-1)/passos)
       }
    }
    return 1
 }
 // A caixa usada pelo carro representa a casa inteira. Para a câmera a pé,
 // cada parede, vão e patamar existe separadamente na altura do pavimento.
 const volumes=new WeakMap(),vizinhos=new Set(),corredor=[];
 let ultimaVista=null;
 function volumesCasa(l){
    if(volumes.has(l))return volumes.get(l);
    const {c}=l,X=c.w/2,Z=c.d/2,ca=cos(c.ang),sa=sin(c.ang),lista=[];
    function caixa(x,z,w,d,baixo,alto){
       if(w<=0||d<=0||alto<=baixo)return;
       lista.push({...M.global(c,x,z),ca,sa,rx:w*.5,rz:d*.5,baixo,h:alto})
    }
    for(const p of c.pisos){
       const y=p.y,e=p.escada;
       for(const b of [...p.paredes,...p.fixos])
         caixa(b.x,b.z,b.w,b.d,y+b.y-b.h/2,y+b.y+b.h/2);
       for(const b of p.mobilia)caixa(b.x,b.z,b.w,b.d,y+b.y,y+b.y+b.h);
       for(const v of p.vaos){
          if(v.tipo==='janela'){
             caixa(v.x,v.z,v.w,v.d,y+v.lo,y+v.hi);continue
          }
          const r=v.span*.5;
          for(const s of [-1,1]){
             const a=s*(r-.031);
             caixa(v.x+(v.eixo?a:0),v.z+(v.eixo?0:a),v.eixo?.062:v.w,v.eixo?v.d:.062,y+v.lo,y+v.hi);
             if(v.tipo==='sacada')caixa(s*(r*1.5+.018),Z+.077,r+.023,.116,y,y+v.hi)
          }
          verga(v,y)
       }
       if(e&&!p.i){
          const d=(e.z1-e.z0)/e.passos;
          for(let i=0;i<e.passos;i++)caixa(e.x,e.z0+d*(i+.5),e.w,d,y,y+e.altura*(i+1)/e.passos)
       }
       if(e&&p.i){
          // Recorte de laje no lance. Não fechar a passagem pelo meio da escada.
          caixa(0,(e.z0-Z)*.5,c.w,Z+e.z0,y-.195,y);
          caixa(0,(e.z1+Z)*.5,c.w,Z-e.z1,y-.195,y);
          for(const s of [-1,1]){
             const a=e.x+s*e.w/2;
             caixa((s*X+a)*.5,(e.z0+e.z1)*.5,X-s*a,e.z1-e.z0,y-.195,y)
          }
       }
       if(c.apto||p.i===c.pisos.length-1)caixa(0,0,c.w,c.d,y+p.h-.046,y+p.h+.25)
    }
    function verga(v,y){
       if(v.tipo!=='varanda')caixa(v.x,v.z,v.w,v.d,y+v.hi-.055,y+v.hi)
    }
    if(c.apto){
       // O apartamento está inserido no volume da torre. Limitar os fundos,
       // o vão e a sacada pelo próprio recorte da fachada, inclusive nas pontas.
       const a=l.a,y=c.cota,p=a.profundidade;
       caixa(0,Z+p-.043,a.largura,.132,y,y+c.h);
       caixa(0,Z+p/2,a.largura,p,y+c.h-.038,y+c.h+.32);
       for(const s of [-1,1]){
          caixa(s*(a.largura/2-.055),Z+p/2,.132,p,y,y+c.h);
          caixa(s*(a.vao*.5+.16),Z,.32,.376,y,y+c.h)
       }
    }else{
       const y=c.cota+c.pisos[0].h;
       caixa(0,Z+l.varanda*.5,l.portico*2+.24,l.varanda,y-.073,y+.23);
       if(c.pisos.length>1){
          const base=c.pisos[1].y;
          caixa(0,Z+l.varanda-.048,l.portico*2,.096,base,base+1.13);
          for(const s of [-1,1])caixa(s*(l.portico-.04),Z+l.varanda*.5,.079,l.varanda,base,base+1.13)
       }
    }
    volumes.set(l,lista);return lista
 }
 // O segmento sai do tórax do avatar. A expansão pelos três eixos reserva
 // espaço para o plano próximo da lente, mesmo ao olhar uma parede de viés.
 function segmento(x,z,y,dx,dz,dy,margem){
    let fim=1;
    for(const q of corredor){
       const u=x-q.x,v=z-q.z,rx=q.rx+margem,rz=q.rz+margem;
       const a=u*q.ca-v*q.sa,b=u*q.sa+v*q.ca,c=dx*q.ca-dz*q.sa,d=dx*q.sa+dz*q.ca;
       let lo=0,hi=fim;
       if(abs(c)<1e-8){if(abs(a)>=rx)continue}
       else{
          const t=-a/c,r=rx/abs(c);lo=max(lo,t-r);hi=min(hi,t+r);
          if(hi<=lo)continue
       }
       if(abs(d)<1e-8){if(abs(b)>=rz)continue}
       else{
          const t=-b/d,r=rz/abs(d);lo=max(lo,t-r);hi=min(hi,t+r);
          if(hi<=lo)continue
       }
       const h0=(q.baixo??0)-margem,h1=q.h+margem;
       if(abs(dy)<1e-8){if(y<h0||y>h1)continue}
       else{
          const a=(h0-y)/dy,b=(h1-y)/dy;
          lo=max(lo,min(a,b));hi=min(hi,max(a,b));if(hi<=lo)continue
       }
       if(lo<=.00001)continue; // objeto já sobre o ponto de referência
       fim=lo
    }
    return fim
 }
 // Só o braço da câmera vê os volumes suspensos. A passagem de pessoas
 // e veículos continua livre sob as lajes, marquises e vergas das lojas.
 const abrigosCamera59=new WeakMap();
 function volumesLoja59(q){
    if(abrigosCamera59.has(q))return abrigosCamera59.get(q);
    const g=typeof scene==='undefined'?null:scene.getObjectByName('Comércio 56 · '+q.id);
    const lista=[],piso=g?.position.y??.159,ca=cos(q.ang),sa=sin(q.ang);
    const plano=(x,z,w,d,baixo,h)=>lista.push({...M.global(q,x,z),ca,sa,rx:w*.5,rz:d*.5,baixo:piso+baixo,h:piso+h});
    for(const t of q.tetos){
       plano(t.x,t.z,t.w,t.d,t.h-.05,t.h+.72);
       if(abs(t.h-3.48)<.001)plano(t.x,t.z+t.d/2,t.w,.41,2.61,t.h+.22)
    }
    // A mesma planta usada na chuva. Para manter a lente sob a aba
    // inclinada, a caixa reserva a altura da extremidade mais baixa.
    for(const faixa of g?.userData?.toldos59||[])for(const t of faixa.planos){
       const a=t.rx||0,e=t.h*cos(a)+t.d*abs(sin(a));
       plano(t.x,t.z,t.w,t.d*cos(a)+t.h*abs(sin(a)),t.y-e*.5,t.y+e*.5)
    }
    // A meia face horizontal de cada marquise retangular mede toda a
    // projeção da chapa. Detectá-la uma vez evita copiar os quatro temas.
    const geo=g?.getObjectByName('Edificação')?.geometry;
    if(geo?.index){
       const p=geo.attributes.position.array,i=geo.index.array;
       for(let j=0;j<i.length;j+=3){
          const a=i[j]*3,b=i[j+1]*3,c=i[j+2]*3,y=p[a+1];
          if(y<2.45||y>4.95||p[b+1]!==y||p[c+1]!==y)continue;
          const w=p[b]-p[a],d=p[c+2]-p[a+2];
          if(w<4||d<.19||p[b+2]!==p[a+2]||p[b]!==p[c])continue;
          plano(p[a]+w/2,p[a+2]+d/2,w,d,y,y+.28)
       }
    }
    abrigosCamera59.set(q,lista);return lista
 }
 let transicaoComercio59=0;
 function prepararCamera(x,z,h,interior,dist){
    const l=D.apartamento||estado?.l||(interior?.c?interior:null);
    corredor.length=0;
    transicaoComercio59=0;
    const inclui=q=>{
       const u=x-q.x,v=z-q.z;
       if(q.h<h-.34||(q.baixo??0)>h+6.3)return;
       if(abs(u*q.ca-v*q.sa)>q.rx+dist+.29||abs(u*q.sa+v*q.ca)>q.rz+dist+.29)return;
       corredor.push(q)
    };
    if(l){
       for(const q of volumesCasa(l))inclui(q);
       const c=l.c,local=M.local(c,x,z);
       for(const p of c.pisos){
          const v=p.porta58;
          if(!v)continue;
          const deslize=abs(h-p.y)<1.05?moradias56.correr58(v,local.x,local.z):0;
          inclui({...M.global(c,v.x+deslize,v.z),ca:cos(c.ang),sa:sin(c.ang),rx:v.w*.5,rz:.024,baixo:p.y,h:p.y+v.h})
       }
    }
    if(!l)for(const q of D.lojas){
       if(abs(x-q.x)>39||abs(z-q.z)>39)continue;
       const p=M.local(q,x,z);
       for(const t of q.tetos){
          const fora=max(abs(p.x-t.x)-t.w*.5,abs(p.z-t.z)-t.d*.5);
          const k=clamp((2.72-fora)/2.6,0,1);
          transicaoComercio59=max(transicaoComercio59,k*k*(3-2*k))
       }
       for(const b of volumesLoja59(q))inclui(b)
    }
    if(!D.apartamento){
       vizinhos.clear();
       const r=max(.01,dist-3.62);
       for(let i=floor((x-r)/12);i<=floor((x+r)/12);i++)
          for(let j=floor((z-r)/12);j<=floor((z+r)/12);j++)
             for(const q of quadro.get(chave(i,j))||vazio)if(!vizinhos.has(q)){
                vizinhos.add(q);
                if(q.lote){
                   if(q.lote!==l)for(const e of volumesCasa(q.lote))inclui(e)
                   continue
                }
                inclui(q)
             }
    }
    return l
 }
 const graus=180/PI;
 function cameraPe(x,z,h,a,dist,alto,lift,aspect,dt,interior){
    const l=prepararCamera(x,z,h,interior,dist),anterior=ultimaVista;
    const segue=anterior&&hypot(x-anterior.x,z-anterior.z)<.8&&abs(h-anterior.h)<.72;
    const sala=l?M.local(l.c,x,z):null;
    const dentro=l?(l.c.apto||estado?.andar?1:clamp((l.c.d/2-sala.z+1.48)/2.86,0,1)):interior?1:transicaoComercio59;
    const altoPadrao=alto?3.83:2.08;
    const y=mix(altoPadrao,alto?2.34:2.04,dentro)+lift;
    const maximo=mix(dist,alto?3.82:3.14,dentro);
    const base=1.412,olho=h+base,fovBase=aspect<1?72:57;
    const margem=clamp(.099*Math.hypot(1,aspect)*Math.tan((fovBase+14)/(2*graus))+.019,.143,.218);
    const esc=l?.c.pisos[0].escada;
    const ex=esc&&abs(sala.x-esc.x),foraEscada=esc&&ex>.244&&sala.z<esc.z0-.385;
    const lance=esc&&!foraEscada&&ex<esc.w*.5-.024&&sala.z>esc.z0-1.05&&sala.z<esc.z1+1.24;
    let theta=a,recuoPatamar=Infinity;
    if(esc){
       // No vão, a câmera tem a largura da escada menos a margem óptica.
       // Conter o arraste pelo lado da lente antes da quina evita que a
       // parede corte o segmento inteiro em uma só atualização.
       const t=a-l.c.ang,g=sin(t),c=cos(t),s=abs(g);
       const z=sala.z-esc.z0,x=sala.x-esc.x,curso=esc.z1-esc.z0;
       const lado=c<0?z-curso:-z,dist=max(0,lado),espaco=esc.w*.5-margem-.022;
       if(s<.80&&abs(x)<esc.w*.5+.42&&lado>-curso-1.05&&dist<maximo+.33){
          // Restaurar a direção do arraste ao afastar-se do lance ou
          // girar para uma parede transversal, conservando o ângulo pedido.
          const saida=1-clamp((abs(x)-.245)/.087,0,1)*clamp((-.35-z)/.28,0,1);
          const entrar=clamp(min((lado+curso+1.05)/.86,(maximo+.33-dist)/.74,
             (esc.w*.5+.42-abs(x))/.46,(.80-s)/.33,saida),0,1);
          const braco=c<0?min(maximo,max(.78,z+.9)/.935):maximo;
          const livre=max(0,espaco-Math.sign(g)*x)/braco;
          if(s>livre*.60){
             // Resposta direta junto ao eixo. Perto da parede, a resposta
             // se reduz continuamente sem criar uma faixa de giro morto.
             const sobra=s-livre*.60,faixa=livre*.40;
             const lateral=livre*.60+faixa*sobra/(faixa+sobra);
             theta+=Math.sign(g*c)*(Math.asin(lateral)-Math.asin(s))*entrar*entrar*(3-2*entrar)
          }
          // Fora dos degraus o corpo pode sair de lado na frente de uma
          // porta. Antecipar o recolhimento. O segmento ainda limita a
          // posição final da câmera contra os obstáculos reais.
          if(dist>.10&&abs(x)>.244&&entrar>0){
             const p=clamp((abs(x)-.244)/(espaco-.244),0,1)*clamp((dist-.10)/.32,0,1)*entrar;
             recuoPatamar=mix(maximo,max(.13,dist-margem-.027),p);
             if(segue)recuoPatamar=clamp(recuoPatamar,anterior.d-dt*2.79,anterior.d+dt*6.3)
          }
       }
    }
    const u=sin(theta)*maximo,v=cos(theta)*maximo;
    let delta=y-base;
    if(lance&&abs(sin(theta-l.c.ang))<.48){
       const dz=sin(l.c.ang)*u+cos(l.c.ang)*v;
       const teto=l.c.cota+esc.altura*clamp((sala.z+dz-esc.z0)/(esc.z1-esc.z0)+.5/esc.passos,0,1);
       delta=clamp(delta+(teto-h)*.83,-1.15,2.29)
    }
    // Em repouso, suavizar o alvo livre. A altura limitada pela verga
    // não pode voltar a alimentar a meta a cada quadro.
    if(segue){
       const quieto=abs(x-anterior.x)+abs(z-anterior.z)+abs(h-anterior.h)<.00001&&abs(a-anterior.a)<.0001;
       delta=mix(quieto?anterior.livre:anterior.dy,delta,1-Math.exp(-dt*11.4))
    }
    // Na subida, a lente passa por baixo da laje. Reduzir o recuo e a
    // altura antes da borda do vão evita saltar quando a laje entra no raio.
    let limiteLaje=Infinity,tetoLaje=Infinity;
    if(lance&&abs(sala.x-esc.x)<esc.w*.5-raio+.012&&cos(theta-l.c.ang)<-.89&&sala.z>esc.z0-.69){
       const s=sala.z-esc.z0,c=-cos(theta-l.c.ang);
       const k=clamp((s-.877)/1.49,0,1);
       limiteLaje=(s+mix(.828,-margem-.022,k*k*(3-2*k)))/c;
       const face=l.c.cota+esc.altura-.195-margem;
       if(k<1)tetoLaje=face-.019-h;
       // No fim da transição, a quina já ficou para trás. Recuperar a
       // inclinação pedida sem um degrau na velocidade vertical da lente.
       if(k===1&&segue)delta=min(delta,anterior.dy+dt*2.35);
       if(k>0&&k<1){
          const folga=face-.034-olho;
          const alvo=folga<0?(s-margem)/c:limiteLaje+.023;
          delta=min(delta,maximo*folga/alvo)
       }
    }
    const medir=k=>max(0,segmento(x,z,olho,u,v,k,margem)*maximo-.012);
    const deltaLente=delta;
    let d=medir(delta);
    // Manter a orientação escolhida em todos os casos, inclusive quando um
    // armário encosta no corredor. Rebaixar a câmera sob a verga se possível.
    if(d<maximo-.04&&delta>.296&&!lance){
       const desejada=delta;
       for(let j=1;j<=5&&d<maximo-.04;j++){
          const k=mix(desejada,.267,j/5),baixa=medir(k);
          if(baixa>d+.12){d=baixa;delta=k}
       }
    }
    // A abertura de um quarto pode coincidir com o eixo do lance. Não recuar
    // para dentro dele e sair bruscamente quando a verga atingir a linha de visão.
    d=min(d,limiteLaje,recuoPatamar);
    // Perto da porta de correr, reservar a largura da ombreira e a
    // altura sob a verga. O giro continua sendo o solicitado pelo jogador.
    let portaPerto=0,verga=Infinity;
    if(l&&estado?.l===l){
       const piso=l.c.pisos[estado.andar],porta=piso.porta58;
       const pertoLance=esc&&ex<=.244&&sala.z>esc.z0-.80;
       if(!pertoLance&&porta&&abs(cos(theta-l.c.ang))>.53&&abs(sala.x-porta.x)<.85&&abs(sala.z-porta.z)<2.37){
          const vao=piso.vaos.find(o=>o.tipo==='banho');
          const ang=theta-l.c.ang,c=cos(ang),g=sin(ang),m=abs(c);
          const x=sala.x-vao.x,z=sala.z-vao.z,frente=z*Math.sign(c);
          const longe=clamp((2.25-abs(z))/.46,0,1);
          const faixa=clamp((.71-abs(x))/.36,0,1);
          portaPerto=min(longe,faixa);
          // A aproximação começa antes quando ainda há espaço livre.
          // A lente cruza o vão antes de a folha começar a fechar.
          const chegada=clamp((d+frente-1.20)/.75,0,1);
          const aviso=mix(.03,.495,chegada*chegada*(3-2*chegada));
          const t=clamp((aviso-frente)/(.827+aviso),0,1),k=t*t*(3-2*t);
          const proximo=max(.216,(-frente-vao.d*.5-margem-.023)/m);
          // Em vista oblíqua, calcular onde a lateral da abertura
          // encontra a linha entre o tórax e a lente e antecipar o recuo.
          const lateral=(vao.span*.5-.062-margem-.022-Math.sign(g)*x)/max(.001,abs(g));
          const inicio=vao.d*.5+margem+.025-m*max(.001,lateral);
          const u=clamp((inicio+1.38-frente)/1.38,0,1);
          const antes=clamp((frente-.437)/1.52,0,1),depois=clamp((-frente-.452)/.403,0,1);
          const orbita=clamp((abs(g)-.03)/.195,0,1);
          const reduzido=max(.185,min(lateral,.877));
          const meio=mix(reduzido,proximo,depois*depois*(3-2*depois));
          const portaD=mix(max(meio,proximo),maximo,antes*antes*(3-2*antes));
          const reta=min(mix(maximo,proximo,k),mix(maximo,max(proximo,lateral),u*u*(3-2*u)));
          const alvo=orbita>=1?portaD:mix(reta,portaD,orbita*orbita*(3-2*orbita));
          d=min(d,mix(maximo,alvo,portaPerto*portaPerto*(3-2*portaPerto)));
          verga=vao.hi-.055-margem-.014;
       }else if(porta){
          const ang=a-l.c.ang,coseno=cos(ang),dz=porta.z-sala.z;
          const t=abs(coseno)>.04?dz/coseno:-1;
          if(t>0&&t<maximo+.27&&abs(sala.x+t*sin(ang)-porta.x)<porta.w*.5+.155){
          const k=clamp((abs(dz)-.024)/.827,0,1);
          d=min(d,mix(maximo,max(.152,t-(margem+.065)/abs(coseno)),k*k*(3-2*k)))
          }
       }
    }
    // Antecipar a quina no sentido do giro apenas depois de entrar no quarto.
    const planta=l&&estado?.l===l?l.c.pisos[estado.andar]:null;
    const naArea=planta?.areas58?.find(o=>(o.uso==='casal'||o.uso==='solteiro')&&sala.x>=o.x0&&sala.x<=o.x1);
    const pertoQuarto=naArea&&!estado.degrau?clamp((planta.div-sala.z-.104)/.435,0,1):0;
    // Nas passagens laterais, antecipar uma quina mesmo antes do giro.
    // O obstáculo mais perto pode estar a poucos graus da direção da lente.
    const lateralQuarto=pertoQuarto>0&&!naArea.transversal61;
    const foraEixo=lateralQuarto?abs(sala.x-naArea.entrada):0;
    if(lateralQuarto){
       const curva=3.28,sa=sin(theta),ca=cos(theta);
       let alcance=d+.012;
       // A distância até a face no ângulo t vale n/cos(t). Somar uma
       // tolerância por radiano e buscar o mínimo das duas tangentes.
       function face(n,b,r,g,c){
          const normal=abs(n);
          if(normal<=0||normal>=alcance||abs(b)-r>=alcance)return;
          const t=Math.sqrt(.5*normal*(hypot(normal,2*curva)-normal));
          const a=clamp(-t,b-r,b+r),z=clamp(t,b-r,b+r);
          function ponto(v){
             const raio=hypot(n,v);
             if(raio>=alcance)return;
             const ang=Math.atan2(abs(n*c-v*g),n*g+v*c);
             alcance=min(alcance,raio+curva*ang)
          }
          ponto(a);if(z>a)ponto(z)
       }
       for(const q of corredor){
          if(q.h+margem<olho||(q.baixo??0)-margem>olho)continue;
          const x0=q.x-x,z0=q.z-z,rx=q.rx+margem,rz=q.rz+margem;
          const a=x0*q.ca-z0*q.sa,b=x0*q.sa+z0*q.ca;
          const g=sa*q.ca-ca*q.sa,c=sa*q.sa+ca*q.ca;
          if(abs(a)>rx)face(a-Math.sign(a)*rx,b,rz,g,c);
          if(abs(b)>rz)face(b-Math.sign(b)*rz,a,rx,c,g)
       }
       // No eixo livre da porta, preservar a vista pelo vão e a distância
       // de entrada. A quina volta a contar ao sair do alinhamento.
       const s=clamp((foraEixo+.84*abs(sin(theta-l.c.ang))-.03)/.39,0,1);
       const p=s*s*(3-2*s)*pertoQuarto*pertoQuarto*(3-2*pertoQuarto);
       const alvo=mix(d,max(.1,alcance-.012),p);
       d=min(d,segue?max(anterior.d-8.24*dt,alvo):alvo)
    }
    if(segue&&pertoQuarto>0){
       const t=pertoQuarto,da=theta-anterior.a;
       if(abs(da)>.13*max(.005,dt)&&abs(da)<.32){
          const taxa=abs(da)/max(.005,dt),arco=Math.sign(da)*min(.61,taxa*1.31);
          let alvo=d;
          for(let i=1;i<=10;i++){
             const ang=theta+arco*i*.1;
             const livre=segmento(x,z,olho,maximo*sin(ang),maximo*cos(ang),delta,margem)*maximo-.012;
             alvo=min(alvo,livre+.213*(i-1))
          }
          // No giro rente à parede lateral há menos tempo até a quina.
          const lado=min(sala.x-naArea.x0,naArea.x1-sala.x);
          const rapidez=11.1+4.07*clamp((.55-lado)/.218,0,1);
          // Ao lado da cama longitudinal, o alcance já foi reduzido
          // perto da parede. Conservar a resposta anterior no eixo da porta.
          const limite=lateralQuarto?mix(11.1,8.24,clamp((foraEixo-.03)/.39,0,1)):
             clamp((anterior.d-.88)*14+4.8,4.8,rapidez);
          const peso=clamp((taxa-.13)/.37,0,1);
          d=min(d,max(anterior.d-dt*limite,mix(d,max(.1,alvo),peso*t*t*(3-2*t))))
       }
    }
    if(segue&&anterior.d<d)d=mix(anterior.d,d,1-Math.exp(-dt*7.5));
    let altura=base+delta*(d/maximo);
    if(d<1.76){
       // Em um patamar curto a linha de visão sobe por cima dos ombros.
       // Testar novamente a direção elevada evita atravessar o teto e vergas.
       const t=clamp((1.76-d)/1.3,0,1);
       let destino=min(mix(altura,2.38,t*t*(3-2*t)),max(altura,tetoLaje));
       // Aplicar o teto da verga antes de testar os obstáculos evita
       // rebaixar a lente em degraus quando o alvo já cabe no vão.
       if(pertoQuarto>0&&destino>1.918){
          const afastamento=planta.div-sala.z-cos(theta-l.c.ang)*d;
          const t=clamp((afastamento-.16)/.82,0,1),limite=1.918+.47*t*t*(3-2*t);
          destino=mix(destino,min(destino,limite),pertoQuarto*pertoQuarto*(3-2*pertoQuarto))
       }
       if(portaPerto>0){
          // Sob a verga, localizar a altura livre de forma contínua.
          const alvo=min(destino,max(altura,verga));
          destino=mix(destino,alvo,portaPerto);
          const dx=d*sin(theta),dz=d*cos(theta);
          if(segmento(x,z,olho,dx,dz,destino-base,margem)>=1)altura=destino;
          else for(let i=0;i<6;i++){
             const med=.5*(altura+destino);
             if(segmento(x,z,olho,dx,dz,med-base,margem)>=1)altura=med;
             else destino=med
          }
       }else for(let i=4;i>0;i--){
          const alvo=mix(altura,destino,i/4);
          if(segmento(x,z,olho,d*sin(theta),d*cos(theta),alvo-base,margem)>=1){altura=alvo;break}
       }
    }
    // O calcanhar que apoia no degrau anterior se aproxima da lente
    // enquanto a cabeça continua no eixo do corpo.
    const passo=lance?clamp((.91-max(0,esc.z0-sala.z,sala.z-esc.z1))/.328,0,1):0;
    // O calcanhar pode passar sob a lente na travessia de uma porta.
    // Preservar a projeção vertical mesmo se a profundidade mudar de sinal.
    const perto=portaPerto*clamp((2.58-d)/.84,0,1),fechado=perto*perto*(3-2*perto);
    // Durante a passada a bota de trás fica mais próxima que o eixo do corpo.
    // A folga depende da posição no quarto, sem pulsar ao ritmo da marcha.
    const faixaPe=naArea&&!estado.degrau?clamp((planta.div-sala.z-.15)/.72,0,1):0;
    const reserva=min(.364,.223*d)*faixaPe*faixaPe*(3-2*faixaPe);
    const cima=Math.atan2(altura-1.945+.034*fechado,d),baixo=Math.atan2(altura+.081+.026*passo,max(.058-.207*fechado,d-max(.329*passo,.527*fechado,reserva)));
    // A linha de atalhos ocupa o décimo inferior da tela. Reservar o
    // espaço na mira mantém a bota visível acima dela no lance.
    const fov=clamp(max(fovBase+dentro*4,(baixo-cima)*graus+5+7*passo),fovBase,83+15*fechado);
    const meia=fov/(2*graus),mira=mix(alto?1.49:1.516,1.239,dentro);
    const inclinacao=Math.atan2(altura-mira,max(.001,d));
    const inferior=Math.atan((1-.208*passo)*Math.tan(meia));
    const superior=Math.atan((1-.046*passo)*Math.tan(meia));
    let alvo=min(cima+superior-.037,max(baixo-inferior+.034,inclinacao));
    let campo=fov;
    // No quarto, o calcanhar de trás e a mochila podem aproximar-se
    // da lente mais do que o centro dos pés. A folga depende apenas
    // da geometria do enquadramento, sem oscilar ao ritmo da marcha.
    if(naArea&&!estado.degrau&&d<1.94&&sala.z<planta.div+.15){
       const a=clamp((planta.div+.15-sala.z)/.35,0,1),b=clamp((1.94-d)/.49,0,1);
       const peso=a*a*(3-2*a)*b*b*(3-2*b);
       const sola=Math.atan2(altura+.012,d-.451);
       const ajuste=max(0,sola+.014-alvo-meia);
       const topo=Math.atan2(altura-1.900,d+.134);
       // Quando a parede reduz o braço a menos de um passo, manter
       // a folga lateral da mochila e da mão sem abaixar mais a mira.
       const curta=clamp((.84-d)/.38,0,1);
       const limite=(2.7+1.26*curta*curta*(3-2*curta))/graus;
       const extra=min(limite,ajuste*.61,max(0,sola-topo+.026-2*meia));
       // Vista do alto, a cabeça tem contorno arredondado. A borda
       // superior já não coincide com a quina da caixa de proteção.
       const alta=clamp((altura-1.956)/.148,0,1);
       const curva=alta*alta*(3-2*alta)*1.82/graus;
       const folga=max(0,topo+curva+meia+.5*extra-.012-alvo);
       alvo+=peso*min(folga,ajuste-.5*extra);
       campo+=peso*extra*graus
    }
    const rot=-alvo;
    ultimaVista={x,z,h,d,a:theta,dy:portaPerto>0?deltaLente:delta,livre:deltaLente};
    return {x:x+sin(theta)*d,y:h+altura,z:z+cos(theta)*d,a:theta,rot,fov:campo,d}
 }
 function soltarCamera(){ultimaVista=null}
 function superficie(x,z){
    const piso=passagens56.piso(x,z);if(piso!=null)return piso;
    for(const q of D.lojas){
       if(q.tipo==='lojas'||abs(x-q.x)>38||abs(z-q.z)>38)continue;
       const a=M.local(q,x,z);if(abs(a.x)<=q.w*.5&&abs(a.z)<=q.d*.5+.01)return .159
    }
    return null
 }
 // Piso da pista, da calçada e das entradas de garagem sob um pneu.
 // A grade segue os mesmos segmentos da malha da orla.
 for(let z=-300;z<=300;z+=50)if(z!==-100){
    const ini=max(z-22,-312),fim=min(z+22,312);
    registrar({tipo:'guarda-corpo da orla',x:19.4,z:(ini+fim)/2,w:.18,d:fim-ini,h:1.19})
 }
 function cota83(x,z){
    if(x>10)return x>10.51&&x<13.46?.176:.172;
    const via=min(abs(x-100*Math.round(x/100)),abs(z-100*Math.round(z/100)));
    if(via<10)return 0;
    const p=superficie(x,z);
    if(p!==null)return p;
    if(via>=14)for(const t of M.passagens){
       if(abs(x-t.x)>36||abs(z-t.z)>36)continue;
       const a=M.local(t,x,z);
       if(abs(a.x-M.curva(t,a.z))<t.raio+2.22&&abs(a.z)<36)return .175
    }
    return .153
 }
 function faixa83(x,z){
    if(x< -410||x>19.96||abs(z)>310)return false;
    if(x>=10||min(abs(x-100*Math.round(x/100)),abs(z-100*Math.round(z/100)))<=15.31)return true;
    if(superficie(x,z)!==null)return true;
    for(const t of M.passagens){
       if(abs(x-t.x)>36||abs(z-t.z)>36)continue;
       const a=M.local(t,x,z);
       if(abs(a.x-M.curva(t,a.z))<t.raio+2.22&&abs(a.z)<=36)return true
    }
    return false
 }
 function estaNaVia(x,z){
    return faixa83(x,z)
 }
 function dirigivel(x,z,yaw){
    const a=sin(yaw),b=cos(yaw);
    for(const v of [-2.362,-1.23,0,1.23,2.362]){
       if(!estaNaVia(x+a*v,z+b*v))return false;
       for(const u of [-1.094,1.094]){
          if(!estaNaVia(x+b*u+a*v,z-a*u+b*v))return false
       }
    }
    // Eixos separadores. A caixa não varre os cantos vazios de uma esfera.
    for(const o of celula(x,z)){
       const dx=x-o.x,dz=z-o.z;
       const c=abs(o.ca*b+o.sa*a),s=abs(o.ca*a-o.sa*b);
       if(abs(dx*o.ca-dz*o.sa)>=o.rx+1.105*c+2.372*s||abs(dx*o.sa+dz*o.ca)>=o.rz+1.105*s+2.372*c)continue;
       if(abs(dx*b-dz*a)>=1.105+o.rx*c+o.rz*s||abs(dx*a+dz*b)>=2.372+o.rx*s+o.rz*c)continue;
       return false
    }
    return true
 }
 function viaNova(x,z){
    for(const t of M.passagens)if(abs(x-t.x)<44&&abs(z-t.z)<44)return true;
    for(const l of D.lojas)if(l.tipo!=='lojas'&&abs(x-l.x)<37&&abs(z-l.z)<37)return true;
    for(const a of M.acessos){
      const f=(a.eixo?z:x)-a.rua;
      if(abs((a.eixo?x:z)-a.v)<a.largura/2+3&&f*a.s>4&&f*a.s<19)return true
    }
    return false
 }
 return {livre,casa,atualizar,deslocar,saidaMotorista,desembarque,altura,pertoPortal,elevador,sair,entrada,visao,
   cameraLivre,cameraPe,ritmoPorta,soltarCamera,superficie,dirigivel,viaNova,cota83,faixa83,proximos83:celula,pertoDoCarro,obstaculos,portarias,elevadores,interiores,
   get andar(){return estado?.andar||0},get estado(){return estado}}
})();

