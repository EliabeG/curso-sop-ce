'use strict';
// O desenho de cada jardim parte da soleira e termina no limite do passeio.
// O mesmo cadastro informa a navegação, os pontos de inspeção e os volumes físicos.
const lotes56=(()=>{
 const M=typeof module!=='undefined'&&module.exports?require('./malha56.js'):malha56;
 const H=typeof module!=='undefined'&&module.exports?require('./moradias56.js'):moradias56;
 const {abs,min,max,sin,cos,PI}=Math;
 const corFachada=[0xefe4c6,0xa8c9bd,0xf2d7c6,0xeadac3,0xf8f4ec,0xb6c2ce,0xf1dcc7,0xdccab0,0xeddcb9,0xf9efdf,0xfdedd2,0xf0e6d3,0xdde8e0];
 const corDetalhe=[0xad674d,0x396360,0xab5741,0xcc855e,0x475e63,0x1b6370,0xcd7c47,0x795648,0x8c664b,0x656d58,0xb45143,0x5f6161,0x347687];
 function recuo(c,x){
   const t=M.passagens[c.grupo],rua=M.global(c,x,c.d/2);
   let lo=0,hi=34;
   function distancia(z){
      const g=M.global(c,x,c.d/2+z);
      if(t){
         const a=M.local(t,g.x,g.z);
         return (a.x-M.curva(t,a.z))*c.sinal-t.raio-2.236
      }
      const paralelo=abs(cos(c.ang))>.5,v=paralelo?g.z:g.x;
      const m=(paralelo?rua.z:rua.x);
      return Math.sign(m-100*Math.round(m/100))*(v-100*Math.round(m/100))-15
   }
   if(distancia(lo)<=0||distancia(hi)>0)throw Error(c.id+' sem passeio');
   for(let i=0;i<23;i++){const m=(lo+hi)/2;if(distancia(m)>0)lo=m;else hi=m}
   return lo
 }
 function implantar(c){
   const X=c.w/2,meioLote=c.lote/2,Z=c.d/2,p=c.pisos[0],rua=c.grupo<5,r=Array.from({length:19},(_,i)=>recuo(c,(i/18-.5)*c.w));
   const rec=min(...r),m=r[9],varanda=min(rec-.47,1.23+.17*(c.estilo%5)),y=c.cota;
   const jardins=[],solidos=[],plantas=[],autos=[],porticos=[],floreiras=[],redes=[],muros=[];
   const fixo=(tipo,x,z,w,d,h)=>solidos.push({tipo,x,z,w,d,h});
   const a=c.detalhe%2?1:-1,larg=min(X-.24,1.67+.365*(c.estilo%4)),topo=y+p.h;
   const b=(c.estilo%3!==2?larg:X-.38),v=varanda;
   for(const s of [-1,1]){
      const x=s*(b-.106),z=Z+v-.164;
      porticos.push({x,z});fixo('coluna da entrada',x,z,.198,.198,topo)
   }
   for(const s of [-1,1]){
      const faixa=s<0?min(...r.slice(0,10)):min(...r.slice(9));
      const vaga=s===a&&faixa>7.08&&meioLote>4.12&&c.detalhe%5!==1;
      let z0=Z+v+.11,z1=Z+faixa-.14;
      const w=(vaga?meioLote:X)-1.31,x=s*(1.12+w*.5);
      if(vaga){
        const carro={x,z:(z1+z0)/2,y:.18,tipo:c.detalhe%3,yaw:c.n%2?0:PI};
        if(z1-z0>4.958&&w>2.584){
           carro.inicio=z0;carro.fim=z1;carro.w=min(w,3.32);
           autos.push(carro);
           // A largura inclui os retrovisores dos três modelos (2,274 m).
           fixo('veículo no pátio',x,carro.z,2.28,4.55,2.09);continue
        }
      }
      if(z1-z0>.48){
        jardins.push({x,z:(z0+z1)*.5,w,d:z1-z0,tipo:(c.estilo+(s===1?2:1))%5});
        const espaco=z1-z0,dir=s*(X-.987);
        const arvore=espaco>3.54&&c.n%4!==2;
        if(arvore)plantas.push({x:dir-s*.34,z:z1-1.43,tipo:['carnauba','coqueiro','ipe','castanhola'][((s<0?1:0)+c.detalhe)%4],porte:s<0&&c.n===8?.93:s<0&&c.n===85?.84:.69+(c.n%5)*.048});
        if(espaco>1.14){
           // Alterna grupos de plantas e aberturas do gramado sem mudar a
           // quantidade de mudas. A sombra e a vegetação usam esta posição.
           // A folga desconta a borda do canteiro e o raio das folhas.
           const n=max(1,Math.floor(w/1.08)),chave=c.detalhe+11*c.n+53*s;
           const margem=espaco>2.32&&c.estilo!==5?.188:0;
           const fim=min(z1-margem-.554,arvore?z1-2.473:z0+3.816);
           for(let i=0;i<n;i++){
               const k=chave*.931+i*2.64;
               const u=x+((i+.5)/n-.5)*w+.072*sin(k*3.04);
               const profundidade=.49+.29*sin(k)+.17*cos(.136*chave+i*5.21);
               const z=z0+.546+max(0,fim-z0-.546)*profundidade;
               const tipo=(i+c.n+(s<0?0:1))%3?'bromelia':'macico';
               const raio=tipo==='bromelia'?.75:.83;
               const livre=min(w/2-abs(u-x),z-z0,z1-margem-z);
               const porte=min(.625+.144*cos(k*1.84),(livre-.072)/raio);
               plantas.push({x:u,z,tipo,porte})
           }
        }
        if(espaco>2.32&&c.estilo!==5){
            const muro={x,z:z1-.094,w:w-.14,h:.464+.115*(c.modelo%5),d:.188};
            muros.push(muro);fixo('mureta',muro.x,muro.z,muro.w,muro.d,muro.h+.15)
        }
      }
      const comprimento=X-b;
      if(comprimento>1.72&&v>.874){
        const e={x:s*(b+comprimento*.51),z:Z+.483};
        if(comprimento>3.276&&s===a&&c.n%3===2&&v>1.45){
          redes.push({x:e.x,z:Z+.759});fixo('rede',e.x,Z+.759,3.04,1.1,1.62)
        }else{
          floreiras.push(e);fixo('floreira',e.x,e.z,1.35,.41,1.21)
        }
      }
   }
   return {c,r,rec,recuo:m,rua,varanda,portico:b,cor:corFachada[c.cor],acento:corDetalhe[c.cor],
      jardins,solidos,plantas,autos,porticos,floreiras,redes,muros}
 }
 const casas=H.casas.map(implantar);
 return {recuo,casas,porId:new Map(casas.map(l=>[l.c.id,l]))}
})();
if(typeof module!=='undefined'&&module.exports)module.exports=lotes56;
