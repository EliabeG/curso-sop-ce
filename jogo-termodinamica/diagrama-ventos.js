'use strict';
// Central dos Ventos · bancada livre do modelo de ar-padrão.
// Coordenadas lineares fixas. As duas isóbaras satisfazem s − s₁ = cp ln(T/T₀)
// com T₀ = T₂ na alta pressão e T₀ = T₁ na baixa pressão.
const diagramaVentos=(()=>{
 const cp=1; // kJ/(kg·K), valor editorial em modelo-ventos.js.
 const X=s=>58+208*s,Y=t=>258-.154*t;
 const ar=n=>String(+n.toFixed(5)),pt=n=>String(n).replace('.',',');
 const alta='#ffb452',baixa='#53f6dd',papel='#f1f9ff',escuro='#071724',cinza='#bdd2df';
 function svg(d){
  const {t1,t2,t3,t4,t2r,t4r}=d;
  const ds=cp*Math.log(t3/t2),recupera=d.r>0;
  const x0=X(0),x3=X(ds),y1=Y(t1),y2=Y(t2),y3=Y(t3),y4=Y(t4);
  const relativo=pt(ds.toFixed(3));
  const descricao='Brayton fechado. Compressão isentrópica de 1 a 2, de '+pt(t1)+' a '+pt(t2)+
   ' K. Aquecimento isobárico até 3, a '+pt(t3)+' K. Expansão isentrópica até 4, a '+pt(t4)+
   ' K. Resfriamento isobárico até 1. Nos estados 3 e 4, s menos s₁ é aproximadamente '+
   relativo+' kJ/(kg·K). '+(recupera?'As saídas do recuperador são 2R a '+pt(t2r)+' K e 4R a '+
   pt(t4r)+' K.':'Sem transferência interna de calor.');
  const elementos=[];
  function texto(x,y,s,cor=cinza,ancora='middle',tam=16,peso=500){
   elementos.push('<text x="'+ar(x)+'" y="'+ar(y)+'" fill="'+cor+'" font-size="'+tam+
    '" font-weight="'+peso+'" text-anchor="'+ancora+'">'+s+'</text>');
  }
  function linha(x,y,a,b,k,l=1.25,extra=''){
   elementos.push('<line x1="'+ar(x)+'" y1="'+ar(y)+'" x2="'+ar(a)+'" y2="'+ar(b)+
    '" stroke="'+k+'" stroke-width="'+l+'"'+extra+'/>');
  }
  function circulo(x,y,r,k,extra=''){
   elementos.push('<circle cx="'+ar(x)+'" cy="'+ar(y)+'" r="'+ar(r)+'" fill="'+k+'"'+extra+'/>');
  }
  // A ponta fica na coordenada fornecida. A base aponta contra a tangente.
  function seta(x,y,vx,vy,k,l=10,h=5.6,nome=''){
   const norma=Math.hypot(vx,vy),u=vx/norma,v=vy/norma;
   const baseX=x-l*u,baseY=y-l*v;
   elementos.push('<polygon points="'+ar(x)+','+ar(y)+' '+ar(baseX-h*v)+','+ar(baseY+h*u)+
    ' '+ar(baseX+h*v)+','+ar(baseY-h*u)+'" fill="'+k+'"'+(nome?' data-sentido="'+nome+'"':'')+'/>');
  }
  // Interpolação cúbica de Hermite com inclinações analíticas nas pontas de
  // cada oitavo da isóbara. A abscissa é linear até dentro de cada trecho.
  function curva(base,ida){
   const h=(ida?ds:-ds)/8;
   let path='';
   for(let j=0;j<8;j++){
    const s=(ida?0:ds)+h*j,t=base*Math.exp(s/cp),u=base*Math.exp((s+h)/cp);
    if(!j)path='M'+ar(X(s))+' '+ar(Y(t));
    path+=' C'+ar(X(s+h/3))+' '+ar(Y(t*(1+h/(3*cp))))+
     ' '+ar(X(s+2*h/3))+' '+ar(Y(u*(1-h/(3*cp))))+' '+ar(X(s+h))+' '+ar(Y(u));
   }
   return path;
  }
  const quente=curva(t2,true),fria=curva(t1,false);
  // A regra global da cidade estiliza ícones SVG em 21 px. O desenho da
  // bancada ocupa toda a largura disponível e mantém a proporção da vista.
  texto(6,17,'T (K)',papel,'start',17,700);
  linha(70,12,91,12,alta,3);seta(91,12,1,0,alta,8,4.5);
  texto(98,17,'p alta',papel,'start',16,700);
  linha(159,12,180,12,baixa,3);seta(159,12,-1,0,baixa,8,4.5);
  texto(187,17,'p baixa',papel,'start',16,700);
  if(recupera){
   circulo(265,11.5,4,escuro,' stroke="'+papel+'" stroke-width="2"');
   texto(276,17,'Saídas 2R e 4R',papel,'start',16,700);
  }
  for(const t of [300,600,900,1200]){
   const y=Y(t);
   linha(x0,y,426,y,'#294353',1,' stroke-dasharray="4 5"');
   texto(46,y+5.5,t,cinza,'end',16);
  }
  for(const s of [0,.4,.8,1.2,1.6]){
   const x=X(s);
   if(s)linha(x,34,x,242,'#203847',1);
   // O valor de s₃ substitui apenas rótulos muito próximos da mesma marca.
   if(Math.abs(x-x3)>=48){
    linha(x,242,x,246,cinza);texto(x,262,pt(s));
   }
  }
  linha(x0,242,x0,31,'#7493a6',1.5);seta(x0,27,0,-1,cinza,7,4);
  linha(x0,242,427,242,'#7493a6',1.5);seta(432,242,1,0,cinza,8,4);
  linha(x3,y4+4,x3,246,'#95b6c4',1.35,' stroke-dasharray="3 4"');
  texto(x3,262,'≈ '+relativo,papel,'middle',16,700);
  texto(220,289,'s − s₁   [kJ/(kg·K)]',papel,'middle',18,700);
  elementos.push('<path d="'+quente+' L'+ar(x3)+' '+ar(y4)+' '+fria.slice(fria.indexOf('C'))+
   ' Z" fill="'+baixa+'" fill-opacity=".075"/>');
  for(const [path,cor,deA] of [[quente,alta,'23'],[fria,baixa,'41']]){
   elementos.push('<path data-isobara="'+deA+'" d="'+path+'" fill="none" stroke="'+cor+'" stroke-width="3.4"/>');
  }
  // Na compressão curta de a=1,2 ainda há espaço entre os dois pontos.
  for(const [x,a,b,n] of [[x0,y1,y2,'12'],[x3,y3,y4,'34']]){
   const sinal=Math.sign(b-a),l=Math.min(11,Math.abs(b-a)-3.8);
   linha(x,a,x,b,papel,2.9,' data-isentropica="'+n+'"');
   seta(x,(a+b+sinal*l)/2,0,sinal,papel,l,5.5,n);
  }
  // A posição longitudinal evita coincidir com a saída do recuperador.
  for(const [base,dir,k,n] of [[t2,1,alta,'23'],[t1,-1,baixa,'41']]){
   const s=(dir>0?.825:.226)*ds,t=base*Math.exp(s/cp);
   seta(X(s),Y(t),dir*208,-dir*.154*t/cp,k,12.6,6.25,n);
  }
  if(recupera){
   for(const [t,base,n] of [[t2r,t2,'2R'],[t4r,t1,'4R']]){
    const s=cp*Math.log(t/base);
    circulo(X(s),Y(t),4,escuro,' stroke="'+papel+'" stroke-width="2" data-estado="'+n+'"');
   }
  }
  function estado(i,x,y,t,u,v,cor){
   // Em pequenas trocas os pontos 2 e 4 quase tocam os dois anéis.
   const perto=recupera&&((i===2&&cp*208*Math.log(t2r/t2)<10)||
    (i===4&&cp*208*Math.log(t4/t4r)<10));
   const curto=perto||(i<=2&&y1-y2<14);
   linha(x,y,u,v,cor,1.4);
   circulo(x,y,curto?2.15:3.72,cor,' data-estado="'+i+'"');
   circulo(u,v,9.85,cor);
   texto(u,v+5.3,i,escuro,'middle',15.5,800);
   texto(u+14,v+5.6,pt(t),papel,'start',17,700);
  }
  estado(1,x0,y1,t1,75,226.5,baixa);
  estado(2,x0,y2,t2,75,Y(t2*Math.exp(66/208))-16,alta);
  estado(3,x3,y3,t3,x3+18,y3,alta);
  estado(4,x3,y4,t4,x3+18,y4,baixa);
  return '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 440 300" role="img" '+
   'aria-label="'+descricao+'" font-family="Barlow, Arial, sans-serif" '+
   'style="display:block;width:100%;height:auto;stroke:none;fill:none;letter-spacing:normal">'+
   '<title>Diagrama T–s do ciclo Brayton</title><desc>'+descricao+'</desc>'+
   '<g stroke-linejoin="round" stroke-linecap="round">'+elementos.join('')+'</g></svg>';
 }
 return {svg};
})();
if(typeof module==='object'&&module.exports)module.exports=diagramaVentos;
