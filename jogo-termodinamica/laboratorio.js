'use strict';
// Diagramas qualitativos da estação. Os fluxos animados indicam sentido,
// sem representar dimensões, taxas, temperaturas de processo ou escalas reais.
function bancada(i,variant,state){
 const ok=state==='ok',warn=state==='high'||state==='low'||state==='negative';
 const paint=ok?'#60ffbc':warn?'#ffad77':'#7cd9ff';
 const station=missões[i];
 const label=(x,y,s,color='#deedf6')=>'<text x="'+x+'" y="'+y+'" style="fill:'+color+'">'+s+'</text>';
 const rect=(x,y,w,h,fill='url(#bodyLab)',radius=9)=>'<rect x="'+x+'" y="'+y+'" width="'+w+'" height="'+h+'" rx="'+radius+'" fill="'+fill+'" stroke="#9dc6d470"/>';
 const path=(d,c,w=3,flow=false)=>'<path d="'+d+'" fill="none" stroke="'+c+'" stroke-width="'+w+'" stroke-linecap="round" '+(flow?'class="flowLab"':'')+'/>';
 const line=(d,c=paint)=>path(d,'#839cb638',10)+path(d,c,3,true);
 const hub=(x,y,r,c)=>'<g class="spinLab" style="transform-origin:'+x+'px '+y+'px">'+Array.from({length:7},(_,k)=>'<path transform="rotate('+k*360/7+' '+x+' '+y+')" d="M'+x+' '+y+' q'+(-r*.65)+' '+(-r*.5)+' 0 '+(-r)+' q'+(r*.52)+' '+r*.1+' 0 '+r+'" fill="'+c+'"/>').join('')+'</g><circle cx="'+x+'" cy="'+y+'" r="'+r*.21+'" fill="#192f3d" stroke="#eaffff"/>';
 let sceneLab,transfer;
 switch(i){
  case 0:
   transfer='O calor sai do fluido e entra no resfriador.';
   sceneLab=rect(46,68,70,111)+rect(51,74,60,99,ok?'#4891ad':'#bd5340')+
    line('M82 68 V43 H211 V79','#ff9a57')+line('M211 157 V196 H82 V179','#5fdcff')+
    rect(161,75,98,87)+Array.from({length:12},(_,j)=>path('M'+(168+j*7.6)+' 81v75','#7292a4',2)).join('')+
    hub(210,118,37,paint)+label(81,118,variant?'6 kg':'5 kg')+label(81,138,ok?(variant?'70 °C':'75 °C'):(variant?'90 °C':'95 °C'))+
    label(149,25,'CALOR RETIRADO','#ffba77')+label(146,220,'CIRCUITO DE ENSAIO');break;
  case 1:
   transfer='O compressor recebe trabalho. O fluido refrigerante transporta calor da câmara para o ambiente.';
   sceneLab=rect(30,64,88,117)+rect(37,71,74,103,'#154563')+
     Array.from({length:3},(_,j)=>path('M74 99V147 M65 106l9 8 9-8 M65 140l9-8 9 8','#9deaff',3).replace('<path ','<path transform="rotate('+j*60+' 74 123)" ')).join('')+
     line('M118 117H161','#6edfff')+line('M218 117H274','#ffad77')+line('M190 188V150','#f5df75')+
     rect(158,85,63,65,'url(#bodyLab)',32)+hub(190,117,24,paint)+label(74,49,'CÂMARA')+
     label(232,69,'CALOR','#ffba77')+label(190,206,'TRABALHO','#ffe791');break;
  case 2:
   transfer='Na expansão, o vapor desloca o pistão e entrega trabalho ao exterior.';
   sceneLab=rect(78,38,144,166)+rect(93,50,114,143,'#96513a')+
    '<g class="pistonLab">'+rect(93,29,114,70,'#11232e',1)+rect(141,20,18,88,'#91a7b3',2)+rect(93,93,114,21)+path('M99 101h100','#adc9d9',3)+'</g>'+
    label(150,165,variant?'180 kPa':'200 kPa')+line('M242 138V63')+path('M235 68l7-9 7 9',paint,2)+label(149,225,'EXPANSÃO');break;
  case 3:
   transfer='O tanque permanece rígido. Ao aquecer o mesmo gás ideal, a pressão aumenta.';
   sceneLab=rect(40,77,218,96,'url(#bodyLab)',46)+rect(176,56,17,24)+
     '<circle cx="185" cy="42" r="28" fill="#142a3a" stroke="#a6c3d4" stroke-width="4"/>'+
     path('M185 42l'+(ok?'15 -11':'-12 -13'),paint,3)+
     Array.from({length:22},(_,j)=>'<circle class="gasLab" cx="'+(70+j*37%152)+'" cy="'+(95+j*47%52)+'" r="3.1" style="animation-delay:-'+j*.132+'s" fill="'+paint+'"/>').join('')+
     [99,148,197].map(x=>line('M'+x+' 206v-25','#ff9f76')).join('')+label(84,57,'PRESSÃO')+label(148,226,'AQUECIMENTO','#ffba77');break;
  case 4:
   transfer='O vapor entra com maior entalpia específica e sai com menor entalpia. O eixo fornece potência.';
   sceneLab=line('M22 112h78','#ff9864')+line('M192 79h60v-37')+
    '<path d="M84 79L204 51V177L84 149Z" fill="url(#bodyLab)" stroke="#b0c7d6"/>'+
    rect(178,106,103,16,'#7b97ad',3)+path('M192 114h86',paint,3,true)+hub(149,114,44,paint)+
    label(60,62,'ENTRADA','#ffba77')+label(233,27,'SAÍDA')+label(249,147,'EIXO')+label(143,207,'TURBINA');break;
  default:
   transfer='A máquina recebe calor da fonte quente, fornece trabalho e rejeita calor para a fonte fria.';
   sceneLab=rect(31,20,188,35,'#923e32')+rect(31,180,188,35,'#1b5672')+
    line('M125 55V87','#ff9f6e')+line('M125 150v30','#70d3ff')+line('M157 117H266','#ffe987')+
    rect(93,86,64,64,'url(#bodyLab)',32)+hub(125,118,23,paint)+
    label(125,42,variant?'800 K':'750 K')+label(125,202,variant?'360 K':'300 K')+label(226,100,'TRABALHO','#ffe987');
 }
 const signal=ok?'Ajuste correto':warn?'Revise o ajuste':'Em análise';
 return '<div class="tag">'+station.subject+'</div><svg class="machine" role="img" aria-label="'+transfer+'" viewBox="0 0 300 240"><defs><linearGradient id="bodyLab" x1="0" y1="0" x2="1" y2="0"><stop stop-color="#244259"/><stop offset=".42" stop-color="#52768b"/><stop offset="1" stop-color="#142433"/></linearGradient></defs>'+sceneLab+'</svg><b class="signal" style="color:'+paint+'">'+signal+'</b><p>'+transfer+'</p><small>Esquema ilustrativo · sem escala</small>';
}

