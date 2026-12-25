'use strict';
// A foto sai do WebGL. Os textos e as respostas saem do mesmo objeto conferido em calor54.
function ficha54(foto,i){
 const cor='#123b33',ouro='#ffcf8b',papel='#fff8e9',tema=calor54[i],q=tema.etapas[1],c=tema.etapas[0];
 const [,grao]=barista54.sabores[i],w=1080,h=1760;
 const a=document.createElement('canvas');a.width=w;a.height=h;
 const ctx=a.getContext('2d');
 function linha(txt,x,y,font,fill){
  ctx.fillStyle=fill;ctx.font=font;ctx.fillText(txt,x,y)
 }
 const blocos=[
  ['01    /    CONCEITO',c.explicacoes[c.certa]],
  ['02    /    FAÇA A CONTA',q.pergunta],
  ['03    /    CONFIRA     •     '+q.op[q.certa],q.explicacoes[q.certa]]
 ];
 function compor(tamanho){
  let y=645;
  const textos=[];
  const fonte='500 '+tamanho+'px Barlow, sans-serif';ctx.font=fonte;
  for(const [k,[titulo,txt]] of blocos.entries()){
   textos.push([titulo,66,y,'800 30px Barlow, sans-serif',k===2?'#116747':'#894417']);
   y+=tamanho*1.38;
   let trecho='';
   const partes=txt.split(' ');
   for(const p of partes){
    const t=trecho?trecho+' '+p:p;
    if(ctx.measureText(t).width>w-140&&trecho){
     textos.push([trecho,66,y,fonte,cor]);y+=tamanho*1.19;trecho=p
    }else trecho=t
   }
   textos.push([trecho,66,y,fonte,cor]);y+=tamanho*1.19+49
  }
  return {textos,fim:y-tamanho*1.19-49}
 }
 let tam=45,res=compor(tam);
 while(res.fim>1619&&tam>25)res=compor(--tam);
 const altura=Math.round(res.fim+142);
 a.height=altura;
 ctx.fillStyle=papel;ctx.fillRect(0,0,w,altura);
 ctx.drawImage(foto,0,0,w,535);
 const sombra=ctx.createLinearGradient(0,211,0,543);
 sombra.addColorStop(0,'#051a1300');sombra.addColorStop(1,'#041b17fa');ctx.fillStyle=sombra;ctx.fillRect(0,211,w,326);
 linha('CAFÉ BRISA     /     '+grao.toUpperCase(),60,410,'800 30px Barlow, sans-serif',ouro);
 linha(tema.titulo,56,494,'bold 76px Georgia, serif',papel);
 ctx.fillStyle=cor;ctx.fillRect(0,535,w,55);
 linha('SOP-CE     /     E1  TERMODINÂMICA                         TERMOQUÍMICA',66,572,'800 27px Barlow, sans-serif',ouro);
 for(const t of res.textos)linha(...t);
 ctx.strokeStyle='#bdab8e';ctx.setLineDash([9,9]);ctx.lineWidth=2;ctx.beginPath();ctx.moveTo(66,altura-90);ctx.lineTo(w-66,altura-90);ctx.stroke();
 linha('Treino autoral com dados fictícios    •    Aprofunde no Plantão em '+tema.id,66,altura-37,'700 29px Barlow, sans-serif',cor);
 return a
}
