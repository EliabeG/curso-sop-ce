'use strict';
// Cada segmento começa e termina em uma rua. Os portais ficam nas retas,
// para que a linha da curva seja uma escolha do piloto.
const provas=[
 {nome:'Reta do sol',lugar:'Beira-Mar',info:'Treine o resfriamento antes de cruzar a linha.',limite:90,alvo:15,
  caminho:[[0,250],[0,160],[0,45],[0,-75],[0,-225]]},
 {nome:'Curva do farol',lugar:'Marina Azul',info:'Freie antes do mercado e faça duas esquerdas.',limite:98,alvo:34,
  caminho:[[0,150],[0,65],[0,-130],[0,-200],[-50,-200],[-158,-200],[-200,-200],[-200,-150],[-200,60]]},
 {nome:'Pulso de aço',lugar:'Vale Industrial',info:'Alterne curvas fechadas com trechos de alta velocidade.',limite:95,alvo:44,
  caminho:[[-350,100],[-254,100],[-200,100],[-200,45],[-200,-100],[-150,-100],[-100,-100],[-100,-165],[-100,-200],[-45,-200],[0,-200],[0,-138],[0,-24]]},
 {nome:'Volta de Costa Clara',lugar:'Grande final',info:'Cruze o centro à noite e traga o troféu para a orla.',limite:94,alvo:79,
  caminho:[[0,255],[0,130],[0,-50],[0,-215],[0,-300],[-55,-300],[-240,-300],[-300,-300],[-300,-228],[-300,-70],[-300,45],[-300,100],[-243,100],[-100,100],[-100,159],[-100,245],[-100,300],[-48,300],[0,300],[0,226]]}
].map(p=>{
 let total=0;
 const caminho=p.caminho.map(([x,z],i,a)=>{
   let prev=a[i-1]||a[0],next=a[i+1]||a[i],dx=x-prev[0],dz=z-prev[1],nx=next[0]-x,nz=next[1]-z;
   total+=Math.hypot(dx,dz);
   const turn=Math.sign(dx*nz-dz*nx);
   return {x,z,turn,dirX:Math.sign(dx),dirZ:Math.sign(dz),s:total};
 });
 return {...p,caminho,total,portais:caminho.filter((n,i)=>i&&!n.turn)};
});
// Dados fictícios do fluido. Uma marcha de potência e uma de resfriamento.
// G em kW/K, P em kW e temperatura em °C. O ventilador consome uma bateria externa.
function balancoOrla(t,v,acel,radiador,turbo,ventilador){
 const entrada=acel?(turbo?214:89):7;
 const G=.36+.019*Math.abs(v)+(radiador?.38:0)+(ventilador?1.6:0);
 const saida=G*(t-30);
 return {entrada,saida,taxa:(entrada-saida)/20};
}
function calcularMedalha(p,segundos,pico,final){
 if(final>p.limite)return 0;
 if(segundos<=p.alvo && pico<=110)return 3;
 if(segundos<=p.alvo*14/10)return 2;
 return 1;
}
// Segundo ensaio por ponto, com os mesmos modelos e novas condições nominais.
const ensaios=[
 {story:'Repita o ensaio da oficina com 6 kg do mesmo fluido. A temperatura deve cair de 90 °C para 70 °C.',result:()=>6*4*(90-70),solution:'Q do fluido = 6 × 4 × (70 − 90) = −480 kJ. O resfriador retira 480 kJ.'},
 {story:'Uma nova carga exige a retirada de 1 200 kJ da câmara fria num ciclo. O COP de refrigeração é 4,8.',result:()=>1200/4.8,solution:'W de entrada = 1 200 ÷ 4,8 = 250 kJ. O calor transportado excede o trabalho consumido.'},
 {story:'Na segunda prensa, o vapor passa de 0,25 m³ para 0,75 m³ sob pressão absoluta constante de 180 kPa.',result:()=>180*(.75-.25),solution:'W = 180 × (0,75 − 0,25) = 90 kJ. Na expansão, o vapor entrega trabalho.'},
 {story:'O tanque de reserva foi aquecido de 280 K para 350 K. A pressão inicial absoluta era de 320 kPa.',result:()=>320*350/280,solution:'p₂ = 320 × 350 ÷ 280 = 400 kPa. A pressão absoluta acompanha a temperatura absoluta.'},
 {story:'Na outra turbina passam 3 kg/s de vapor. A entalpia específica cai de 3 100 kJ/kg para 2 750 kJ/kg.',result:()=>3*(3100-2750),solution:'Potência = 3 × (3 100 − 2 750) = 1 050 kW. Vazão vezes trabalho por unidade de massa dá a potência.'},
 {story:'Um novo motor térmico opera entre reservatórios a 800 K e 320 K. Após o ajuste, a fonte fria passa a 360 K. Avalie o novo limite com a fonte quente a 800 K.',result:()=>100*(800-360)/800,solution:'η máximo = (1 − 360 ÷ 800) × 100% = 55%. Aquecer a fonte fria reduz o teto de rendimento.'}
];
if(typeof module!=='undefined')module.exports={provas,balancoOrla,calcularMedalha,ensaios};
