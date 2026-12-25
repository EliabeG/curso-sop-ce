'use strict';
// Trilha original de pulso baixo. Tudo é sintetizado após gesto do jogador.
let banda=null,radio=true,photoTime=0,photoSite=-1;
function instrumentos(){
 const out=ac.createGain(),pads=ac.createGain(),ambiente=ac.createGain(),vento=ac.createGain(),pneus=ac.createGain();
 out.gain.value=0;pads.gain.value=.65;pads.connect(out);ambiente.connect(out);out.connect(ac.destination);ambiente.gain.value=.35;
 let onda=ac.createBuffer(1,ac.sampleRate*2,ac.sampleRate),samples=onda.getChannelData(0);
 for(let i=0;i<samples.length;i++)samples[i]=Math.random()*2-1;
 function ruido(filter,freq,control){
  const src=ac.createBufferSource(),f=ac.createBiquadFilter();f.type=filter;f.frequency.value=freq;
  src.buffer=onda;src.loop=true;control.gain.value=0;src.connect(f);f.connect(control);control.connect(ambiente);src.start();
 }
 ruido('lowpass',900,vento);ruido('bandpass',2300,pneus);
 const compressor=ac.createGain(),ventilador=ac.createGain(),hum=ac.createOscillator();
 hum.type='triangle';hum.frequency.value=106;hum.connect(compressor);compressor.gain.value=0;compressor.connect(ambiente);hum.start();
 ruido('lowpass',390,ventilador);
 return {out,pads,ambiente,vento,pneus,onda,compressor,ventilador,beat:0,t:ac.currentTime+.1};
}
function nota(bus,t,hz,end,gain,dur,type='sine',attack=.01){
 const tone=ac.createOscillator(),amp=ac.createGain();tone.type=type;
 tone.frequency.setValueAtTime(hz,t);tone.frequency.exponentialRampToValueAtTime(end,t+dur*.74);
 amp.gain.setValueAtTime(.00001,t);amp.gain.exponentialRampToValueAtTime(gain,t+attack);
 amp.gain.exponentialRampToValueAtTime(.00001,t+dur);
 tone.connect(amp);amp.connect(bus);tone.start(t);tone.stop(t+dur+.03);
}
function tocar(){
 if(!ac||!banda)return;
 const t=ac.currentTime,b=banda;
 const level=(param,n)=>param.setTargetAtTime(n,t,.06);
 level(b.out.gain,muted||intro||showroom?0:1);level(b.pads.gain,radio?.75:0);
 level(b.vento.gain,walking?.028:.055+.0035*Math.abs(player.v)+(boost?.074:0));
 level(b.pneus.gain,walking||Math.abs(player.v)<6?0:braking?.125:Math.max(0,Math.abs(player.v*player.steer)-16)*.004);
 level(b.compressor.gain,(festival.carga?.ligada&&festival.iniciou||typeof rota46!=='undefined'&&rota46.estado?.ligada)?.083:0);
 level(b.ventilador.gain,cooling&&!walking?.31:0);
 if(muted||!radio||showroom||intro)return;
 if(b.t<t-.6)b.t=t;
 const rali=raliSol.ativa;
 const eighth=60/(rali?126:resgate.ativo?130:race?124:festival.fase==='show'?132:festival.fase==='viagem'?116:102)/2;
 while(b.t<t+.135){
  const k=b.beat%16,chord=Math.floor(b.beat/16)%4,seq=rali?[42,38,45,40]:resgate.ativo?[41,40,45,43]:festival.fase==='show'?[48,53,45,43]:festival.fase==='viagem'?[41,43,45,48]:[45,41,48,43],root=seq[chord],u=b.t;
  const f=i=>440*Math.pow(2,(i-69)/12);
  if(k===0)for(let n of [0,chord===0?3:4,7,14])nota(b.pads,u,f(root+12+n),f(root+12+n)*1.002,.024,eighth*20,'triangle',.36);
  if(festival.fase==='show'){const z=f(72+[0,7,12,16,14,12,7,4][k%8]);nota(b.pads,u,z,z*.997,.033,.62,'triangle',.04)}
  if(rali){
   const tom=f(root+24+[0,7,12,14,7,12,16,19][k%8]);
   const emAlta=boost||player.v>19;
   if(emAlta||k%2===0)nota(b.pads,u,tom,tom*1.003,emAlta?.032:.014,eighth*1.8,'triangle',.014);
   if(emAlta&&k%4===3)nota(b.pads,u+eighth*.5,6300,5110,.006,.045,'triangle',.002)
  }
  if(k%4===0||(race||rali)&&k%2===0)nota(b.pads,u,137,37,.095,.25);
  if(k%4===2)nota(b.pads,u,317,111,.031,.13,'triangle');
  if(k%2===1){
   const pitch=f(root+24+[0,7,14,7,12,7,14,19][(k-1)/2]);
   nota(b.pads,u,pitch,pitch,.018,.44,'sine');
   nota(b.pads,u,8821,7142,.005,.06,'triangle',.003);
  }
  if([0,3,6,8,11,14].includes(k))nota(b.pads,u,f(root-12),f(root-12),.088,eighth*2.4,'triangle');
  b.beat++;b.t+=eighth;
 }
}
function efeito(kind){
 if(!ac||!banda||muted)return;
 const t=ac.currentTime,bus=ac.destination;
 if(kind==='impacto'){nota(bus,t,148,26,.18,.24,'triangle');nota(bus,t,300,42,.043,.19,'sawtooth')}
 if(kind==='largada')nota(bus,t,320,900,.06,.5,'triangle');
 if(kind==='portal')nota(bus,t,510,1110,.045,.22);
 if(kind==='erro')nota(bus,t,280,157,.047,.22,'triangle');
 if(kind==='frio'||kind==='pararFrio'){
  const on=kind==='frio';nota(bus,t,on?480:835,on?835:480,.048,.14,'triangle');nota(bus,t+.1,on?835:480,on?880:446,.04,.2);
 }
 if(kind==='turbo')nota(bus,t,84,403,.068,.44,'triangle');
}
function silenciar(){
 if(!ac)return;
 for(const m of [volume,banda?.out]){
  if(m){m.gain.cancelScheduledValues(ac.currentTime);m.gain.setTargetAtTime(0,ac.currentTime,.024)}
 }
}
function cenaConquista(i){
 if(walking||mode>=2||matchMedia('(prefers-reduced-motion: reduce)').matches)return;
 photoTime=2.85;photoSite=i;
 $('reward').textContent=missões[i].site+' · Estação ativa';
 $('reward').hidden=false;
}
function fecharCena(){
 photoTime=0;$('reward').hidden=true;document.body.classList.remove('cinema');
}
function planoGeral(dt){
 if(photoTime<=0)return;
 if(race||keys.size||drag||walking){fecharCena();return}
 photoTime-=dt;
 if(photoTime<=0){fecharCena();return}
 document.body.classList.add('cinema');
 const [x,z,a]=locais[photoSite],s=Math.sin(a),c=Math.cos(a),offset=3*(photoTime-1.425);
 camera.position.set(x+s*18+c*offset,2.4+photoTime*.45,z+c*18-s*offset);
 camera.lookAt(x,2.85,z);camera.updateMatrixWorld();
}
// Faíscas em colisões e fumaça nas frenagens.
let lastBoost=false;

const pool=[];
for(let i=0;i<36;i++){
 const sprite=glow(scene,0,0,0,0xffc369,.16,.12,0);sprite.visible=false;
 pool.push({sprite,t:0,x:0,y:0,z:0});
}
let ponta=0;
function emitirParticula(x,y,z,fire){
 const part=pool[ponta++%pool.length];
 part.sprite.position.set(x,y,z);part.sprite.visible=true;part.t=part.max=fire?.18+Math.random()*.33:.32+Math.random()*.45;
 part.x=(Math.random()-.5)*(fire?6:1.3);part.y=fire?Math.random()*5.5:1.05;
 part.z=(Math.random()-.5)*(fire?5:1.4);part.fire=fire;
 part.sprite.material.color.set(fire?0xffb340:0x949ba6);part.sprite.material.opacity=fire?.85:.15;
}
function impacto(){
 if(shake>.03)return;
 efeito('impacto');
 for(let i=0;i<18;i++)emitirParticula(player.x-2*Math.sin(player.yaw)*Math.sign(player.v),.4,player.z-2*Math.cos(player.yaw)*Math.sign(player.v),true);
}
function rodasFX(dt){
 if(boost&&!lastBoost)efeito('turbo');lastBoost=boost;
 
 if(!walking&&braking&&Math.abs(player.v)>9&&!eco){
   const s=Math.sin(player.yaw),c=Math.cos(player.yaw);
   for(const sign of [-1,1])emitirParticula(player.x+s*1.58+c*sign,.16,player.z+c*1.58-s*sign,false);
 }
 for(const part of pool)if(part.t>0){
  part.t-=dt;const spr=part.sprite,ratio=part.t/part.max;
  if(part.t<=0){spr.visible=false;continue}
  if(part.fire)part.y-=dt*13;
  spr.position.x+=dt*part.x;spr.position.y+=dt*part.y;spr.position.z+=dt*part.z;
  spr.material.opacity=ratio*(part.fire?.92:.17);const size=part.fire?.155:1.8-ratio;
  spr.scale.set(size,size,1);
 }
}


// Camadas do motor, admissão e alívio do turbo. Os sons são efeitos de jogo.
function timbreGT(){
 const real=new Float32Array(21),harm=new Float32Array([0,.68,.45,.24,.35,.12,.08,.06,.28,.07,.045,.055,.1,.065,.025,.03,.08,.04,.02,.02,.03]);
 motor.setPeriodicWave(ac.createPeriodicWave(real,harm));
 const entrada=ac.createGain(),filtro=ac.createBiquadFilter(),noise=ac.createBufferSource();
 filtro.type='bandpass';filtro.frequency.value=400;filtro.Q.value=1.25;
 noise.buffer=banda.onda;noise.loop=true;noise.connect(filtro);filtro.connect(entrada);entrada.connect(volume);noise.start();
 const apito=ac.createOscillator(),agudo=ac.createGain();
 agudo.gain.value=0;apito.frequency.value=560;apito.connect(agudo);agudo.connect(volume);apito.start();
 const recuo=ac.createGain(),ar=ac.createBiquadFilter();
 recuo.gain.value=0;ar.frequency.value=1850;ar.type='bandpass';ar.Q.value=.65;noise.connect(ar);ar.connect(recuo);recuo.connect(volume);
 let ultima=0,carga=false,soltou=-1;
 motor.conducao=()=>{
  const t=ac.currentTime,v=Math.abs(player.v),n=Math.abs(Math.round(player.v*3.6)),gear=player.v<0?1:1+Math.floor(n/26);
  const ativo=!muted&&!walking&&!resgate.conectando,acel=ativo&&accelerating;
  const ligar=(p,v,d=.046)=>p.setTargetAtTime(v,t,d);
  const libera=carga&&!boost||ultima>0&&gear>ultima&&acel;
  if(ativo&&libera&&t-soltou>.18){
   soltou=t;
   recuo.gain.cancelScheduledValues(t);recuo.gain.setTargetAtTime(carga?1.46:.54,t,.009);recuo.gain.setTargetAtTime(0,t+.034,.068);
   ar.frequency.setValueAtTime(carga?2740:1060,t);ar.frequency.exponentialRampToValueAtTime(520,t+.17);
   if(ultima>0&&gear>ultima)nota(banda.ambiente,t,123,37,.092,.145,'triangle');
  }
  const hz=46+v*1.47+(player.v<0?v*4:(n%26)*1.95)+(acel?12:0)+(duelo.nome()==='Aurora GT'?7:0);
  ligar(volume.gain,ativo?(mode===3?.84:1)*(.05+v*.00125+(acel?.034:0)+(boost?.018:0)):0);
  ligar(motor.frequency,hz,.055);ligar(motor.extra.frequency,hz*.503,.058);
  ligar(filtro.frequency,hz*(boost?7.9:acel?5.6:3.4));ligar(entrada.gain,acel?.55:.13);
  ligar(apito.frequency,430+v*17+(boost?250:0),.1);ligar(agudo.gain,boost?.047:.001,.06);
  ultima=ativo?gear:0;carga=ativo&&boost;
 };
}

