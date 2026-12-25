'use strict';
// Montagem de sólidos rígidos em metros. O eixo positivo Z aponta para a rua.
// Faces independentes preservam as arestas da alvenaria e a continuidade do revestimento.
const talha56=(()=>{
 const {abs,max,min,sqrt,cos,sin,round}=Math;
 const cores=new Map();
 function tinta(t){
   if(!cores.has(t))cores.set(t,new T.Color(t));return cores.get(t)
 }
 function lote(){
   const pos=[],norm=[],uv=[],rgb=[],acab=[],luz=[],ordem=[];
   function face(a,b,c,d,tom,material=0,p=null,st=null,fator=1,difusor=false){
     const x=b[0]-a[0],y=b[1]-a[1],z=b[2]-a[2];
     const u=c[0]-a[0],v=c[1]-a[1],w=c[2]-a[2];
     let nx=y*w-z*v,ny=z*u-x*w,nz=x*v-y*u;
     const inv=1/sqrt(nx*nx+ny*ny+nz*nz);
     if(!Number.isFinite(inv))throw Error('Face sem área '+JSON.stringify([a,b,c]));
     nx*=inv;ny*=inv;nz*=inv;
     let n=pos.length/3;
     const m=tinta(tom),s=material>=20?revestimentos59.metros[material-20]:materiais56.metros[material];
     const cima=abs(ny)>.625,frente=abs(nz)>abs(nx);
     const x8=round(127*nx),y8=round(127*ny),z8=round(127*nz);
     const iU=cima||frente?0:2,iV=cima?2:1;
     for(const q of d?[a,b,c,d]:[a,b,c]){
        const k=pos.length;
        pos.push(q[0],q[1],q[2]);norm.push(x8,y8,z8);
        if(!st)uv.push(q[iU]/s,(cima?-q[iV]:q[iV])/s);
        acab.push(material);
        const f=fator*(q[3]??1);
        rgb.push(round(min(255,m.r*f*255)),round(min(255,m.g*f*255)),round(min(255,m.b*f*255)));
        marcenaria56.leitura(luz,k,p,q[0]+nx*.066,q[1]-(p?p.y:0)+ny*.062,q[2]+nz*.066);
        if(p&&typeof brisa62!=='undefined'){
           if(difusor)luz[k+2]+=8;
           // Piso e tapetes compartilham a mesma projeção métrica. Preservar
           // as coordenadas sem recuo até calcular a sombra de contato.
           if(ny>.99999&&Math.abs(q[1]-p.y-.002)<.0021){
              luz[k]=(p.l%16)*192+Math.max(0,Math.min(96,48+q[0]*96/(p.w-.32)));
              luz[k+1]=Math.floor(p.l/16)*192+Math.max(0,Math.min(96,48+q[2]*96/(p.d-.32)));
              luz[k+2]+=16
           }
        }
     }
     if(st)uv.push(...st);
     ordem.push(n,n+1,n+2);if(d)ordem.push(n,n+2,n+3)
   }
   // Máscara de faces na ordem +Z, -Z, +X, -X, +Y, -Y.
   function caixa(x,y,z,w,h,d,cor,id=0,p=null,mask=63){
      if(min(w,h,d)<=0)throw Error('Dimensão '+[w,h,d]);
      const x0=x-w*.5,x1=x+w*.5,z0=z-d*.5,z1=z+d*.5,y0=y-h*.5,y1=y+h*.5;
      const f=h>1.6?.84:1;
      const a=[x0,y0,z1,f],b=[x1,y0,z1,f],c=[x1,y1,z1],j=[x0,y1,z1],e=[x0,y0,z0,f],g=[x1,y0,z0,f],q=[x1,y1,z0],r=[x0,y1,z0];
      if(mask&1)face(a,b,c,j,cor,id,p);
      if(mask&2)face(g,e,r,q,cor,id,p);
      if(mask&4)face(b,g,q,c,cor,id,p);
      if(mask&8)face(e,a,j,r,cor,id,p);
      if(mask&16)face(j,c,q,r,cor,id,p);
      if(mask&32)face(b,a,e,g,cor,id,p,null,.938)
   }
   function trecho(a,b,w,h,cor,id,p){
      const sx=b[0]-a[0],sz=b[2]-a[2],l=Math.hypot(sx,sz);
      const dx=sz/l*w*.5,dz=-sx/l*w*.5;
      const pt=(v,s,t)=>[v[0]+s*dx,v[1]+t*h*.5,v[2]+s*dz];
      const u=pt(a,-1,-1),v=pt(a,1,-1),q=pt(b,1,-1),r=pt(b,-1,-1);
      const U=pt(a,-1,1),J=pt(a,1,1),Q=pt(b,1,1),R=pt(b,-1,1);
      face(U,R,Q,J,cor,id,p);face(u,v,q,r,cor,id,p);
      face(v,J,Q,q,cor,id,p);face(r,R,U,u,cor,id,p);
      face(u,U,J,v,cor,id,p);face(q,Q,R,r,cor,id,p)
   }
   function tela(x,y,z,w,h,ang,id,colunas,linhas){
      const r=cos(ang)*w*.5,t=-sin(ang)*w*.5;
      const a=(id%colunas+.005)/colunas,b=a+.99/colunas;
      const u=1-(Math.floor(id/colunas)+.006)/linhas,v=u-.988/linhas;
      face([x-r,y-h*.5,z-t],[x+r,y-h*.5,z+t],[x+r,y+h*.5,z+t],[x-r,y+h*.5,z-t],0xffffff,0,null,[a,v,b,v,b,u,a,u])
   }
   function fechar(nome,parent,mat=marcenaria56.iluminado,sombra=true){
     if(!ordem.length)return null;
     const g=new T.BufferGeometry(),attr=(n,a,k,l=false)=>g.setAttribute(n,new T.BufferAttribute(a,k,l));
     attr('position',new Float32Array(pos),3);
     if(!mat.isMeshBasicMaterial||mat.vertexColors)attr('color',new Uint8Array(rgb),3,true);
     if(!mat.isMeshBasicMaterial)attr('normal',new Int8Array(norm),3,true);
     if(mat.map||mat.isMeshStandardMaterial)attr('uv',new Float32Array(uv),2);
     if(mat===marcenaria56.iluminado||mat.name.startsWith('Orla / Arquitetura')){
       attr('indice56',new Uint8Array(acab),1);
       if(mat===marcenaria56.iluminado)attr('leitura56',new Float32Array(luz),3)
     }
     g.setIndex(ordem);g.computeBoundingSphere();
     const obj=new T.Mesh(g,mat);obj.name=nome;obj.receiveShadow=true;obj.castShadow=sombra;
     parent.add(obj);return obj
   }
   return {face,caixa,trecho,tela,fechar,vertices:()=>pos.length/3}
 }
 return {lote,tinta}
})();
