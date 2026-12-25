'use strict';
// Desenho autoral de Costa Clara. Cada planta usa metros e a fachada aponta para +Z local.
// O cadastro é compartilhado pelo mundo, colisões, atlas e preparação da luz.
const malha56=(()=>{
 const P=Math.PI,H=P*.5,{sin,cos}=Math;
 const casas=[],quadras=[],comercios=[],acessos=[],passagens=[],manter=new Set(),predios=[];
 const giro=(a,u,v)=>({x:cos(a)*u+sin(a)*v,z:-sin(a)*u+cos(a)*v});
 const global=(lote,u,v)=>{
   const d=giro(lote.ang,u,v);return {x:lote.x+d.x,z:lote.z+d.z}
 };
 const local=(lote,x,z)=>giro(-lote.ang,x-lote.x,z-lote.z);
 function acesso(x,z,largura,id){
   const eixo=Math.abs(z-Math.round(z/100)*100)===10;
   const u=eixo?z:x,rua=Math.round(u/100)*100;
   acessos.push({x,z,largura,id,eixo,rua,s:Math.sign(u-rua),v:eixo?x:z});
 }
 // Intervalo de 23 m até a borda pública. Duas oficinas independentes da Garagem Turbo.
 const enderecos=[
   ['posto',-350,167,0,64,[-15.5,15.5]],['posto',-267,-150,-H,64,[-14,14]],
   ['oficina',-133,50,H,64,[-14,14]],['oficina',-367,33,-H,32,[0]],
   ['lojas',-33,233,H,32,[]],['lojas',-167,167,0,32,[]],['lojas',-133,-167,H,32,[]],['lojas',-367,-233,0,32,[]]
 ];
 for(const [tipo,x,z,ang,w,entradas] of enderecos){
   const id=comercios.length,q={tipo,id,x,z,ang,w,d:32,acessos:entradas};
   comercios.push(q);
   for(const u of entradas){
     const p=global(q,u,23);acesso(p.x,p.z,8.2,'c'+id)
   }
 }
 // Ordem dos quadrantes em cada célula: oeste/norte, oeste/sul, leste/norte, leste/sul.
 // T torre preexistente. C conjunto comercial. V, vila. Caminhos curvos ocupam a quadra.
 const roteiro=[
   ['VCTT','r0','TTTT','CTVV','VCTC','r1'],
   ['VTTV','CCVV','r2','r3','TTTT','r4'],
   ['TTTT','VTCT','TTTT','VTCC','VCTT','TTTT'],
   ['VTTV','VVTT','TTVT','TVTT','VTTT','TTCV']
 ];
 const travessas=[
   ['Alameda dos Oitizeiros',0,-5,7,2.65],['Rua das Rendeiras',H,8,-6,-2.98],
   ['Travessa do Cajueiro',0,5,-6,-4.8],['Vila Jacarandá',H,-5,6,5.7],
   ['Rua do Catavento',H,-6.7,8.3,-3.85]
 ];
 const nomes=['Caju','Fontes','Sargaço','Maré','Dunas','Jatobá','Cata-vento','Barlavento','Salinas','Arpoador','Pitangas','Aroeira','Coral','Aratu','Castanheiras','Vereda','Jandaias','Mucuripe','Garoa','Coqueiral','Pacoti','Sereno','Alpendre','Mangaba'];
 const vias=['Av. do Norte','Rua do Mercado','Rua do Píer','Av. da República','Av. da Usina','Rua do Sol','Av. Sul'];
 let estado=41058;
 const alea=()=>((estado=(Math.imul(estado,1664525)+1013904223)>>>0)/4294967296);
 const arred=n=>Math.round(n*10000)/10000;
 function incluir(q,angulo,u,v,w,d,rua,grupo,estilo,sinal,garden){
   const n=casas.length,p=global(q,u,v);
   const ang=q.ang+angulo;
   const id='h'+String(n+1).padStart(3,'0'),modelo=(grupo*5+n*3+Math.floor(alea()*6))%8;
   const andar=(estilo===1||estilo===6||estilo===3&&n%3===0)&&w>=9.4?2:1;
   // O lote conserva a frente e a faixa de recuo. Reduzimos a edificação, não o morador.
   const frente=giro(ang,0,d/2),lote=arred(w),profLote=arred(d);
   const projeto=(n*19+estilo*11+grupo*7)%31;
   w=Math.min(w,Math.max(andar===2?9.418:7.69,6.155+.273*w+(projeto%7)*.143));
   d=Math.min(d,(andar===2?11.263:9.658)+.103*(projeto%11)+.066*(d-12));
   const rel=giro(ang,0,d/2);
   p.x+=frente.x-rel.x;p.z+=frente.z-rel.z;
   const h=arred(2.592+.194*alea()),num=14+(13*n+grupo*7)%883;
   const casa={id,n,x:arred(p.x),z:arred(p.z),ang,lote,profLote,w:arred(w),d:arred(d),rua,modelo,estilo,num,
    andar,grupo,h,cor:Math.floor(alea()*13),detalhe:Math.floor(alea()*10000),sinal,garden,
    nome:'Casa '+nomes[(n*5+Math.floor(n/24)*3)%nomes.length]+' · '+num};
   casa.cota=.245+arred(.085*alea());
   casa.telhado=([0,2,4,7].includes(estilo)?.95+.045*(w-8):.475);
   casa.altura=casa.cota+(h+.195)*andar+casa.telhado+.19;
   casas.push(casa);return casa
 }
 // Eixo local em Z. A tangente termina perpendicular ao passeio nas duas extremidades.
 function curva(p,v){
   const t=Math.max(0,Math.min(1,(v+34)/68));
   return p.u0+(p.u1-p.u0)*(t*t*(3-2*t))+p.bossa*sin(P*t)**2
 }
 function rua(q,i){
   const [nome,ang,u0,u1,bossa]=travessas[i];
   const t={x:q.x,z:q.z,ang,nome,u0,u1,bossa,id:'r'+i,raio:3.55+.17*(i%3)};
   for(const s of [-1,1]){
     const p=global(t,curva(t,40*s),40*s);
     acesso(p.x,p.z,t.raio*2,t.id);
   }
   passagens.push(t);
   for(const s of [-1,1]){
     const qt=((i+(s>0?1:0))%3===0?4:5),entre=66/qt;
     for(let k=0;k<qt;k++){
       const v=(k+.5)*entre-33+(alea()-.5)*.59;
       const h=curva(t,v),slope=curva(t,v+.5)-curva(t,v-.5);
       const largura=entre-3.55-.96*alea(),prof=11.9+alea()*1.94;
       const u=h+s*(t.raio+5.51+prof*.5+alea()*2.13);
       const a=-s*H+.51*Math.atan(slope);
       incluir(t,a,u,v,largura,prof,nome,i,(3*i+(s>0?4:1)+k*5)%9,s,entre);
     }
   }
 }
 let vilaId=0;
 function vila(x,z,i,j,c){
   const lote=vilaId++;
   const paraX=(lote+c)%4>1;
   const ang=paraX?H*i:(j>0?0:P);
   const q={x,z,ang};
   const qt=lote%6===0?1:lote%4===1?3:2;
   const bairro=paraX?['Av. Oeste','Av. dos Ventos','Av. Central','Av. das Dunas','Av. Beira-Mar'][Math.round((x+400)/100)]:
    vias[Math.round((z+300)/100)];
   const entre=31.5/qt;
   for(let k=0;k<qt;k++){
     const u=(k+.5-qt*.5)*entre;
     const v=.38+3.4*alea();
     const w=qt===1?14.875+.45*alea():qt===2?11.13+2.25*alea():8.39+.51*alea();
     const d=12.9+3.6*alea();
     incluir(q,(qt===1?.093:.012)*(alea()-.5),u,v,w,d,bairro,c+5,(lote*3+2*k+Math.floor(alea()*4))%9,i*j,entre);
   }
 }
 for(let coluna=0;coluna<4;coluna++)for(let linha=0;linha<6;linha++){
   const x=-350+coluna*100,z=-250+linha*100,c=roteiro[coluna][linha];
   const q={x,z,id:quadras.length,ang:0,c};quadras.push(q);
   if(c[0]==='r'){rua(q,+c[1]);continue}
   let n=0;
   for(const i of [-1,1])for(const j of [-1,1]){
     const xx=x+17*i,zz=z+17*j;
     const tipo=c[n++];
     if(tipo==='T')manter.add(xx+','+zz);
     if(tipo==='V')vila(xx,zz,i,j,q.id);
     const comercio=comercios.find(l=>{const p=local(l,xx,zz);return Math.abs(p.x)<l.w/2&&Math.abs(p.z)<l.d/2});
     if(!!comercio!==(tipo==='C'))throw Error('Endereço sem implantação '+xx+','+zz)
   }
 }
 const persistir=(x,z)=>manter.has(x+','+z);
 const obrigatorias=[[-133,133],[-167,67],[-167,-33],[-133,-133],[-133,-267],[-233,167],[-33,-167],[-33,67],[-133,-33],[-333,133],[-167,-133],[-367,-67],[-67,267],[-333,-233],[-367,67],[-67,233],[-67,-233],[-33,133],[-33,167],[-33,-33],[-33,-133],[-267,-233],[-133,267],[-133,233],[-167,267],[-33,33]];
 for(const [x,z] of obrigatorias)if(!persistir(x,z))throw Error('Perda de endereço reservado '+x+','+z);
 return {acessos,casas,comercios,passagens,quadras,curva,global,local,giro,obrigatorias,persistir,manter,predios};
})();
const acessos56=malha56.acessos;
if(typeof module!=='undefined'&&module.exports)module.exports=malha56;
