'use strict';
// Coleções do Pacoti. Os sólidos de circulação conservam a envoltória máxima
// das peças. Os apoios são lidos da malha específica usada em cada endereço.
const renda57=(()=>{
 const {sin,cos,PI,min,max,abs}=Math;
 const lados=[-1,1],paredes=[0x9e5c45,0x3c6663,0xe6b977,0x637756,0x405467,0x947363,0xa95736];
 const tecidos=[0xf7edd8,0xe6dbbf,0xded8c9,0xecf1ef,0xd3be9b];
 // Catálogo da oficina do Mucuripe. Uma combinação fixa por endereço.
 // Os cinco eixos correspondem ao conjunto de marcenaria, ao refrigerador,
 // ao fogão, à mesa e à luminária. Primeiras casas curadas para o passeio.
 const oficina=[
    [2,2,0,2,2],[1,1,1,1,1],[0,0,0,0,0],[3,0,1,2,1],[2,1,2,0,2],[0,2,2,1,0]
 ];
 for(let j=0;j<324;j++){
    let k=(173*j+67)%324;
    const v=[4,3,3,3,3].map(m=>{const t=k%m;k=Math.floor(k/m);return t});
    if(oficina.slice(0,6).every(a=>a.some((e,t)=>v[t]!==e)))oficina.push(v)
 }
 function conjunto(c){
    const [k,f,g,t,i]=oficina[c.n+(c.apto?86:0)];
    return {
       pia:['mar','sertao','alpendre','pia'][k],
       armario:['torre','loiceiro','nichos','armario'][k],
       geladeira:['polar','brisa','geladeira'][f],
       fogao:['inducao','trempe','fogao'][g],
       mesa:['oval','cavalete','mesa'][t],
       pendente:['disco','globos','pendente'][i]
    }
 }
 function mobiliario(c,p){
    if(p.objetos57)return p.objetos57;
    const estilo=conjunto(c),grupo=[],n=(c.detalhe*13+7*p.i+11*c.n);
    const compor=(o,id,u,y,v,a=0)=>{
       const q=malha56.giro(o.yaw,u,v);
       grupo.push({id,x:o.x+q.x,z:o.z+q.z,y:o.y+y,yaw:o.yaw+a,suporte:o.id})
    };
    for(const o of p.mobilia){
       // As três camas compartilham os limites de circulação, com malhas próprias.
       const leito=(c.n*7+Math.floor(c.detalhe/11)+p.i*2+(c.apto?1:0))%3;
       const nova=o.id==='cama'?['camaCais','camaDuna','cama'][leito]:
         o.id==='cadeira'?['jangada','arco','cadeira'][n%3]:
         o.id==='enseada'?['pacoti','enseada','cauipe'][Math.floor(n/3)%3]:estilo[o.id]||o.id;
       grupo.push(nova===o.id?o:{...o,id:nova,origem:o.id});
       // Alturas locais do tampo, da trempe e da caixa térmica, sem usar
       // o limite superior dos copos, do registro ou das portas.
       if(o.id==='mesa'&&(nova==='mesa'||n%4!==0)){
          const centro=['caju','jarra','arranjo'][Math.floor(n/7)%3];
          compor({...o,id:nova},centro,0,nova==='cavalete'?.764:.76,0,n%2?PI:0)
       }
       if(o.id==='criado'&&!p.mobilia.some(a=>a.id==='abajur'&&a.x===o.x&&a.z===o.z))
          compor(o,'leitura',.03,.58,.016,.19*(n%4-2));
       if(nova==='fogao')compor(o,n%2?'cacambinha':'chaleira',.141,.954,.113,n%2?-.33:0);
       if(nova==='geladeira'&&n%6!==2)compor(o,'mantimentos',-.032,1.849,.039);
       if(nova==='polar'&&n%3===0)compor({...o,id:nova},'mantimentos',.044,1.852,-.022);
    }
    Object.defineProperty(p,'objetos57',{value:grupo,configurable:true});return grupo
 }
 // A marcenaria do rebaixo não usa espessura da sala. Cada cortina ocupa
 // o espaço entre a vidraça e a quina de dentro da alvenaria (80 mm).
 function tecidosDaJanela(c,p,v,b){
    const h=v.cortina-v.lo-.065,lar=v.span-.116,y=v.cortina+p.y;
    const rect=(u,y,d,w,h,t,cor,mat)=>{
       const z=v.centro-v.s*d;
       b.caixa(...(v.eixo?[u,y,z,w,h,t]:[z,y,u,t,h,w]),cor,mat,p)
    };
    const t=tecidos[(c.detalhe+p.i)%5],perfil=c.estilo%2?0x794731:0x485256;
    rect(v.u,y+.011,.042,lar,.022,.043,perfil,13);
    if(v.persiana){
       const n=Math.ceil(v.sombra/.054),dh=v.sombra/n;
       for(let i=0;i<n;i++)rect(v.u,y-(i+.5)*dh,.044,lar-.006,dh*.82,.025,i%2?0xe4c9a0:0xd5b48a,11);
       for(const s of lados)rect(v.u+s*lar*.39,y-v.sombra*.5,.058,.011,v.sombra,.003,0xf4edd0,10);
       return
    }
    const fio=v.pano/nPontos(v);
    for(const s of lados){
       const ponto=(i,alt)=>{
          const r=i/nPontos(v),a=2*PI*v.prega*r,t=alt/h;
          const d=.044+.022*sin(a+.18*t);
          const u=v.u+s*(lar*.5-.003-i*fio*(.93+.069*t));
          const z=v.centro-v.s*d,k=.865+.128*sin(a)+.025*t;
          return v.eixo?[u,y-alt,z,k]:[z,y-alt,u,k]
       };
       for(let i=0;i<nPontos(v);i++){
          let a=ponto(i,0),d=ponto(i+1,0),c=ponto(i+1,h),e=ponto(i,h);
          b.face(a,e,c,d,t,10,p);b.face(d,c,e,a,t,10,p)
       }
    }
    function nPontos(v){return v.prega*4}
 }
 function interior(c,p,b,az){
    const W=c.w/2-.16,F=c.d/2-.16,Y=p.y;
    const m=paredes[(c.n+c.detalhe+p.i)%paredes.length];
    for(const o of p.mobilia){
       if(o.id==='armario'){
          // Friso luminoso sob o armário e ladrilho até o granito da pia.
          const a=Y+o.y,si=sin(o.yaw),co=cos(o.yaw),emX=abs(si)>.9;
          function detalhe(dest,u,y,v,w,h,d,cor,k){
             dest.caixa(o.x+u*co+v*si,y,o.z+v*co-u*si,emX?d:w,h,emX?w:d,cor,k,p,63)
          }
          detalhe(b,0,a-.009,.128,1.502,.018,.048,0x76624b,13);
          detalhe(az,0,a-.02,.128,1.493,.004,.042,0xffffdb,0);
          const estilo=[16,8,5,19,16,12][p.tipo58],fundo=emX?-.1815:-.1895;
          detalhe(b,0,Y+1.191,fundo,1.654,.535,.007,0xfffcf6,estilo);
          for(const u of [-.717,.717]){
             detalhe(b,u,Y+1.19,fundo+.0105,.082,.12,.014,0xfff6e3,5);
             for(const j of [-1,0,1])detalhe(b,u+.019*j,Y+1.19+(j?-.011:.008),fundo+.0185,.007,.007,.002,0x42372d,13)
          }
       }
       if(o.id==='rack'&&p.ripado&&typeof salas59==='undefined'){
          const s=Math.sign(sin(o.yaw)),a=Y+1.716;
          const x=o.x-s*.222;
          // O painel de TV nasce na face do divisório e termina antes do rack.
          for(let i=-17;i<=17;i++){
             const u=o.z+i*.06;
             b.caixa(x,a,u,.016,.556,.036,i%4===0?0x9e6943:0xd19c6d,11,p,63)
          }
          const v=o.x-s*.163;
          b.caixa(v,Y+2.021,o.z,.133,.054,2.134,0xa76e45,11,p,63);
          const base=Y+2.048;
          for(let j=0;j<6;j++){
             const h=.172+.023*((c.n+j*3)%4),w=.041;
             b.caixa(v,base+h/2,o.z-.812+j*.044,.111,h,w,[m,0xe8d8b2,0x3b4b4c][j%3],10,p);
             b.caixa(v+s*.056,base+.048,o.z-.812+j*.044,.001,.012,.038,0xedd196,13,p)
          }
       }
    }
    // Sanca, emendas e negativo do forro dão espessura à sala. Sem fechar a escada.
    if(!p.escada||p.i){
       const h=Y+p.h;
       for(const s of lados){
          b.caixa(s*(W-.039),h-.051,0,.078,.102,2*F,0xfceedd,0,p);
          b.caixa(0,h-.051,s*(F-.039),2*W-.156,.102,.078,0xfff5df,0,p)
       }
    }
 }
 return {mobiliario,tecidosDaJanela,interior,paredes,conjunto}
})();
if(typeof module!=='undefined'&&module.exports)module.exports=renda57;
