'use strict';
// Acesso ao Arquivo da Orla entre o hotel e o cinema. A estrutura inteira
// permanece depois do limite da quadra. Só a paginação do piso chega à calçada.
const pavilhaoOrla=(()=>{
 function criar(){
  const raiz=new T.Group();raiz.name='Arquivo da Orla · entrada';
  raiz.position.set(-15.12,.15,150.8);raiz.rotation.y=Math.PI/2;scene.add(raiz);
  const corpo=[],luz=[],marfim=0xe7d9b9,areia=0xc0aa87,verde=0x14444d,
   sombra=0x142934,bronze=0xb77c42,ouro=0xe6b26a,leite=0xffdf9b;
  function peca(tom,x,y,z,w,h,d,acende=false,rz=0){
   (acende?luz:corpo).push([tom,x,y,z,w,h,d,rz]);
  }
  // Uma única matriz geométrica para as pedras, as abas de bronze e as ripas.
  const geo=new T.BoxGeometry(),plano=new T.PlaneGeometry();
  function fechar(lista,m,nome,sol){
   const o=new T.InstancedMesh(geo,m,lista.length),aux=new T.Object3D(),cor=new T.Color();
   lista.forEach(([tom,x,y,z,w,h,d,rz],i)=>{
    aux.position.set(x,y,z);aux.scale.set(w,h,d);aux.rotation.z=rz;aux.updateMatrix();
    o.setMatrixAt(i,aux.matrix);o.setColorAt(i,cor.set(tom));
   });
   o.name=nome;o.receiveShadow=o.castShadow=sol;raiz.add(o);
  }
  function pintura(w,h,desenho){
   const tela=document.createElement('canvas');tela.width=w;tela.height=h;
   desenho(tela.getContext('2d'),w,h);
   const t=new T.CanvasTexture(tela);t.colorSpace=T.SRGBColorSpace;t.anisotropy=4;return t;
  }
  function ret(c,cor,x,y,w,h){c.fillStyle=cor;c.fillRect(x,y,w,h)}
  function filete(c,cor,x,y,w,h,d=2){c.strokeStyle=cor;c.lineWidth=d;c.strokeRect(x,y,w,h)}
  function placa(nome,m,x,y,z,w,h,rx=0){
   const obj=new T.Mesh(plano,m);obj.position.set(x,y,z);obj.scale.set(w,h,1);
   obj.rotation.x=rx;obj.name=nome;obj.receiveShadow=!m.isMeshBasicMaterial;raiz.add(obj);
  }
  // Remates escalonados, colunatas e vão recuado de vidro fumê.
  peca(areia,0,2.396,-1.429,6.47,4.794,2.228);
  peca(verde,0,1.492,-.292,5.71,2.989,.072);
  for(const s of [-1,1]){
   const a=s*2.924;
   peca(marfim,a,2.268,-.322,.622,4.532,.573);
   for(const [h,l,d,c] of [[.134,.264,.722,verde],[.333,.13,.705,bronze],[2.742,.125,.696,areia],[2.851,.095,.723,ouro]]){
    peca(c,a,h,-.318,d,l,.638);
   }
   for(let j=-1;j<=1;j++)peca(j?areia:bronze,a+.105*j,1.528,-.021,.043,2.13,.036);
   peca(sombra,s*1.192,1.411,-.175,.166,2.804,.22);
   peca(ouro,s*1.192,1.414,-.048,.039,2.718,.042);
   peca(verde,s*2.482,1.402,-.158,.263,2.778,.237);
   for(let j=0;j<3;j++)peca(bronze,s*(2.415+j*.07),1.42,-.033,.028,2.66,.026);
   peca(verde,s*1.778,.328,-.157,1.22,.65,.256);
   for(const h of [.069,.549,.625,2.28,2.678])peca(ouro,s*1.778,h,-.133,1.134,.04,.16);
   peca(sombra,s*.568,.153,-.128,1.117,.306,.177);
   peca(bronze,s*.568,.307,-.042,1.048,.043,.044);
   peca(ouro,s*.14,1.24,.041,.052,.661,.044);
   for(const h of [.974,1.512])peca(bronze,s*.14,h,-.043,.039,.043,.165);
   // Arandelas acesas também durante o dia, abaixo da marquise.
   peca(sombra,a,2.207,.004,.226,.807,.114);
   peca(leite,a,2.199,.072,.121,.606,.094,true);
   for(const h of [1.89,2.512])peca(bronze,a,h,.076,.264,.083,.129);
  }
  peca(verde,0,1.442,-.173,.062,2.867,.16);
  peca(verde,0,2.385,-.151,2.292,.063,.194);
  peca(verde,0,2.88,-.409,6.545,.156,1.083);
  peca(ouro,0,2.943,.115,6.541,.063,.049);
  peca(0xffd99d,0,2.797,.104,6.44,.043,.052,true);
  peca(sombra,0,3.605,-.05,6.448,1.293,.277);
  for(const h of [3.041,4.201,4.467])peca(ouro,0,h,.033,6.483,.078,.168);
  for(const [l,h,d] of [[6.566,4.575,.244],[5.872,4.847,.311],[4.889,5.104,.213],[3.662,5.277,.149]]){
   peca(marfim,0,h,-1.214,l,d,2.467);
   peca(h>4.8?bronze:ouro,0,h+d*.5,-1.215,l+.062,.048,2.482);
  }
  peca(verde,0,4.787,-.012,2.665,1.049,.159);
  for(let j=-6;j<=6;j++){
   const a=j*.22,h=.443-.016*Math.abs(j);
   peca(j%2===0?leite:ouro,Math.sin(a)*h*.65,4.442+Math.cos(a)*h*.65,.091,.043,h,.043,j%2===0,-a);
  }
  for(const s of [-1,1])for(let j=0;j<3;j++){
   peca(ouro,s*.821,4.552+j*.102,.089,.783-.095*j,.026,.032);
  }
   fechar(corpo,new T.MeshPhongMaterial({shininess:27,specular:0x5e5645}),'Cantaria e esquadrias',true);
   fechar(luz,new T.MeshBasicMaterial({color:0xffffff}),'Iluminação do pórtico',false);
  // Os tons da placa repetem o friso da galeria interna. A tecla faz parte do letreiro.
  const sinal=pintura(1024,192,(c,w,h)=>{
   const fundo=c.createLinearGradient(0,0,0,h);
   fundo.addColorStop(0,'#215b64');fundo.addColorStop(1,'#062530');ret(c,fundo,0,0,w,h);
   filete(c,'#e7b663',6,6,w-12,h-12,4);filete(c,'#ffe6b8',14,14,w-28,h-28,1.5);
   c.textAlign='center';c.textBaseline='middle';c.font='900 95px Georgia,serif';
   c.fillStyle='#fff0ce';c.shadowColor='#0e181b';c.shadowBlur=6;
   c.fillText('ARQUIVO DA ORLA',452,101,819);c.shadowBlur=0;
   ret(c,'#ffd395',892,40,96,112);filete(c,'#3f4745',898,46,84,100);
   c.font='bold 84px Arial,sans-serif';c.fillStyle='#1b3342';c.fillText('U',940,102);
  });
  placa('Arquivo da Orla · U',new T.MeshBasicMaterial({map:sinal}),0,3.616,.101,6.32,1.082);
  const vidraca=pintura(768,448,(c,w,h)=>{
   const g=c.createLinearGradient(0,0,0,h);g.addColorStop(0,'#345065');g.addColorStop(.48,'#122335');g.addColorStop(1,'#1c3233');
   ret(c,g,0,0,w,h);
   for(const x of [19,575]){
    ret(c,'#372620',x,48,174,351);
    for(let j=0;j<6;j++){
     const y=54+54*j;
     ret(c,'#8f6240',x,y,173,4);
     for(let k=0;k<13;k++){
      const a=29+13*(.5+.5*Math.sin(k*1.7+j*2));
      ret(c,['#b68c58','#dbb782','#816252','#875f44','#8b8679'][(k+j*3)%5],x+5+k*12.6,y+48-a,11,a);
      ret(c,'#f8dfaa',x+7+k*12.6,y+37,7,3);
     }
    }
   }
   for(const s of [-1,1]){
    const x=384+s*103;
    ret(c,'#9d7548',x-23,0,46,138);ret(c,'#fff5bc',x-16,22,32,104);
    ret(c,'#497577',x-55,172,109,85);filete(c,'#967d55',x-54,173,107,83,5);
    ret(c,'#fed58e',x-33,184,66,3);ret(c,'#fdc57c',x-16,194,32,2);
   }
   ret(c,'#192a3653',0,0,w,h);
   for(let k=0;k<13;k++){
    c.save();c.translate(k*94-110,0);c.transform(1,0,-.36,1,0,0);
    ret(c,'#d0fafb13',0,0,28,h);ret(c,'#b0e4fc26',34,0,5,h);c.restore();
   }
  });
  placa('Vitrines do arquivo',new T.MeshBasicMaterial({map:vidraca}),0,1.404,-.249,4.986,2.773);
  // Faixa plana até o limite interno do meio-fio. Sem volumes ou colisões na passagem.
  const mosaico=pintura(384,512,(c,w,h)=>{
   ret(c,'#405558',0,0,w,h);
   for(let y=0;y<h;y+=16)for(let x=0;x<w;x+=16){
    const f=Math.sin((x+2)*.75+y*.19);
    ret(c,f>.3?'#234f58':f<-.5?'#2d5960':'#325b63',x+.8,y+.8,14.8,14.8);
   }
   for(const i of [4,12,27])filete(c,i===12?'#ffce88':'#dfd4a6',i,i,w-2*i,h-2*i,i===12?4:2);
   for(const s of [-1,1])for(let j=0;j<18;j++){
    c.save();c.translate(192+142*s,51+j*24);c.rotate(Math.PI/4);
    ret(c,j%2?'#fcd490':'#b4c9be',-6,-6,12,12);c.restore();
   }
   for(let k=0;k<3;k++){
    c.strokeStyle='#ffdfa1';c.lineWidth=11;c.beginPath();
    c.moveTo(141,151+k*32);c.lineTo(192,125+k*32);c.lineTo(243,151+k*32);c.stroke();
   }
   c.font='bold 121px Georgia,serif';c.fillStyle='#ffeece';c.textAlign='center';c.fillText('U',192,357);
   filete(c,'#efcb8f',125,244,134,141,5);
  });
  const pavimento=new T.MeshLambertMaterial({map:mosaico,emissiveMap:mosaico,emissive:0xffffff,emissiveIntensity:.46,
   polygonOffset:true,polygonOffsetFactor:-1,polygonOffsetUnits:-1});
  placa('Mosaico de acesso',pavimento,0,.009,2.27,3.212,4.492,-Math.PI/2);
  return raiz;
 }
 return {criar};
})();
