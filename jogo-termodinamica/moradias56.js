'use strict';
// Moradias de Costa Clara. A mesma planta alimenta a luz, a malha e a circulação.
const moradias56=(()=>{
 const {sin,cos,PI,min,max,abs}=Math,H=PI/2;
 const M=typeof module!=='undefined'&&module.exports?require('./malha56.js'):malha56;
 const aptos=[],casas=[],pisos=[];
 // Os endereços com pia de 917 mm, folga de trabalho e janela livres
 // são estáveis na rua e nas torres. A lista dispensa carregar os modelos
 // quando a planta é usada pelo cálculo da luz fora do navegador.
 const copas61=new Set('h002 h003 h006 h008 h009 h010 h012 h014 h016 h018 h020 h021 h022 h024 h026 h028 h030 h032 h033 h034 h039 h040 h044 h046 h048 h050 h051 h052 h054 h056 h058 h060 h062 h063 h064 h068 h070 h072 h074 h075 h076 h078 h080 h082 h084 h086 a02 a04 a05 a09 a12 a17 a19 a23 a24 a27 a30 a31 a35 a36 a39 a42 a43'.split(' '));
 const escala={
    retornoD:[1.46,1.173,.62],retornoE:[1.46,1.173,.62],
    escrivaninha:[1.33,1.14,.624],camaSol:[1.044,1.003,2.03],comoda:[1.122,1.102,.49],estereo:[1.30,.984,.501],
    enseada:[2.094,.914,.966],mesa:[1.56,.92,.88],cadeira:[.49,.87,.55],banco:[.43,.75,.43],
    centro:[1.09,.56,.62],chaise:[.83,.84,.86],pendente:[.54,.66,.54],rede:[3.04,1.36,1.10],
    cama:[1.74,1.18,2.16],roupeiro:[2.04,2.24,.64],criado:[.5,.58,.42],estante:[1.18,1.95,.36],
    rack:[1.72,1.42,.44],planta:[.78,1.44,.78],aparador:[1.46,1.89,.42],abajur:[.31,.44,.31],
    ventilador:[1.32,.42,1.32],geladeira:[.92,1.86,.78],fogao:[.6,1.02,.68],pia:[1.65,1.24,.64],
    armario:[1.65,.74,.36],bancada:[1.4,1.02,.72],vaso:[.42,.79,.69],lavabo:[.82,1.94,.51],box:[.94,2.2,.94]
 };
 function instalar(p,lado,centro,a,b,lo,hi,lista,material,esp=.16,interno=false){
    const eixo=lado==='x',d=esp/2;
    const pos=(x,y,z,w,h,prof)=>eixo?{x,y,z,w,h,d:prof}:{x:z,y,z:x,w:prof,h,d:w};
    const adicionar=(u,v,c,h)=>{
      if(v-u<.001||h-c<.001)return;
      p.paredes.push({...pos((u+v)/2,(c+h)/2,centro,v-u,h-c,esp),eixo,interno,material});
    };
    let atual=a;
    for(const o of lista.sort((j,k)=>j.u-k.u)){
      const x0=o.u-o.w/2,x1=o.u+o.w/2;
      if(x0<atual-.00001||x1>b+.00001||o.hi>hi+.0001)throw Error('Abertura '+p.id+' '+JSON.stringify([a,atual,o,b]));
      adicionar(atual,x0,lo,hi);
      adicionar(x0,x1,lo,o.lo);
      adicionar(x0,x1,o.hi,hi);
      p.vaos.push({...pos(o.u,(o.lo+o.hi)/2,centro,o.w,o.hi-o.lo,esp),lo:o.lo,hi:o.hi,
          tipo:o.tipo,eixo,interno,s:Math.sign(centro),span:o.w,u:o.u,centro});
      atual=x1;
    }
    adicionar(atual,b,lo,hi)
 }
 function pavimento(c,i){
    const n=c.n,ap=c.apto,X=c.w/2,Z=c.d/2,T=c.h,l=pisos.length;
    // A prumada da escada e do banheiro é única nos dois pisos.
    const tipo=c.modelo,mir=(tipo%2?-1:1),duplo=c.andar>1;
    const p={id:c.id+'-'+i,n,l,i,w:c.w,d:c.d,h:c.h,y:c.cota+i*(T+.195),ap,mir,tipo,
      paredes:[],vaos:[],mobilia:[],luzes:[],tapetes:[],quadros:[],fixos:[],pontos:[]};
    const W=X-.16,F=Z-.16;
    // O partido se repete só depois de seis endereços. A prumada do banho
    // permanece no mesmo lado nos dois níveis. Cotas em metros acabadas.
    const projeto=(n+(ap?3:0))%6, indice=(n*61+c.detalhe*7+19*i)%157;
    const planta=['Galeria','Estúdio','Cozinha americana','Jantar na varanda','Sala de música','Biblioteca'][projeto];
    p.planta58=planta;p.tipo58=projeto;
    const profIntima=min(4.552,max(4.085,c.d*(.373+.011*(tipo%4))));
    const z1=-F+profIntima,larg=.875+.0245*(tipo%4);
    const centro=(z1+F)*.5,porta=ap?4.6:(duplo&&tipo%2?1.296:1.028+.027*(c.estilo%4));
    p.div=z1;p.banho=larg;p.frente=porta;
    const vp=(u,w,lo,hi,tipo='janela')=>({u,w,lo,hi,tipo});
    const tTopo=2.164+.026*(c.estilo%3);
    const frente=[i?vp(0,1.32,0,2.208,'sacada'):vp(0,porta,0,ap?T:tTopo,ap?'varanda':'entrada')];
    const fundo=[],ent=[];
    // Faixas reais e portas variam, incluindo sala de estudo integrada.
    const tipos=[['casal','banho','estudo'],['banho','casal','solteiro'],['casal','solteiro','banho'],
      ['casal','banho','solteiro'],['musica','casal','banho'],['banho','estudo','casal']][projeto].slice();
    if(i)for(let k=0;k<3;k++)if(tipos[k]==='estudo'||tipos[k]==='musica')tipos[k]='solteiro';
    const intima=2*W-2*larg-.24;
    const princ=min(intima-2.421,max(2.85,intima*(.518+.011*(indice%4))));
    let pos=-W;
    const ambientes=p.areas58=[];
    for(const [j,uso] of tipos.entries()){
       const w=uso==='banho'?2*larg:uso==='casal'?princ:intima-princ;
       const u=pos+w/2,r=pos+w;
       const aberto=uso==='musica'||uso==='estudo'&&projeto===0&&!duplo;
       const vao=aberto?w-.22:uso==='banho'?.946:1.001+.039*(indice%2);
       const entrada=aberto?u:u+min(.33,w*.5-vao/2-.41)*(u<0?1:-1);
       ent.push(vp(entrada*mir,vao,0,aberto?T-.153:2.166,uso==='banho'?'banho':'quarto'));
       if(!ap)fundo.push(uso==='banho'?vp(u*mir,.753,1.764,2.268):vp(u*mir,min(w-.76,1.23+.186*(tipo%3)),uso==='casal'?1.258:1.109,tTopo));
       ambientes.push({uso,esq:pos,dir:r,u,w,x0:min(pos*mir,r*mir),x1:max(pos*mir,r*mir),entrada:entrada*mir,aberto});
       if(j<2)instalar(p,'z',mir*(r+.06),-F,z1-.06,0,T,[],'ala',.12,true);
       pos=r+.12
    }
    for(const s of [-1,1]){
       const janelas=[];
       if(!ap){
          const limite=i?1.562:porta*.5+.445;
          const jan=min(1.28+.193*(c.estilo%5),X-.388-limite);
          const jx=s*(limite+X-.36)/2;
          frente.push(vp(jx,jan,.89+.036*((tipo+(s>0?2:1))%4),tTopo));
          const ponta=ambientes[s*mir<0?0:2];
          if(ponta.uso!=='banho')janelas.push(vp(-F+1.291,1.48,1.169,tTopo));
          if(s===-mir&&!duplo&&projeto!==2&&projeto!==5)janelas.push(vp(centro,1.703,1.066,tTopo));
          else if(s===mir)janelas.push(vp(F-.894,1.069,1.176,tTopo))
       }
       instalar(p,'z',s*(X-.08),-F,F,0,T,janelas,'casca')
    }
    instalar(p,'x',Z-.08,-X,X,0,T,frente,'frente');
    instalar(p,'x',-Z+.08,-X,X,0,T,fundo,'casca');
    instalar(p,'x',z1,-W,W,0,T,ent,'sala',.12,true);
    // A folha do banheiro corre pela face social da divisória. Considerar as ombreiras
    // vizinhas para que a folha nunca fique diante de outra porta.
    const internos=p.vaos.filter(v=>v.interno).sort((v,w)=>v.x-w.x),k=internos.findIndex(v=>v.tipo==='banho'),v=internos[k];
    const gapE=v.x-v.span/2-(k?internos[k-1].x+internos[k-1].span/2:-W);
    const gapD=(k<2?internos[k+1].x-internos[k+1].span/2:W)-(v.x+v.span/2);
    if(max(gapE,gapD)<v.span+.04)throw Error('Corrediça sem curso em '+p.id);
    p.porta58={x:v.x,z:z1+.096,w:v.span-.034,h:v.hi+.024,curso:(gapD>gapE?1:-1)*v.span,sobra:max(gapE,gapD)-v.span};
    const peca=(id,x,z,yaw=0,y=0,barreira=true)=>{
      const [w,h,d]=escala[id],a=abs(cos(yaw)),b=abs(sin(yaw));
      const obj={id,x:x*mir,y,z,yaw:yaw*mir,w:w*a+d*b,h,d:w*b+d*a,barreira:barreira&&y<1.51};
      p.mobilia.push(obj);return obj
    };
    const luz=(x,z,h,w)=>p.luzes.push({x:x*mir,y:h,z,w});
    const tapete=(x,z,w,d,cor=0)=>p.tapetes.push({x:x*mir,z,w,d,cor});
    const quadro=(x,y,z,a,w)=>p.quadros.push({x:x*mir,y,z,a:a*mir,w,k:(c.detalhe+5*i+p.quadros.length*3)%16});
    const ponto=(x,z,t)=>p.pontos.push({x:x*mir,z,t});
    const cubo=(x,y,z,w,h,d,mat=3)=>p.fixos.push({x:x*mir,y,z,w,h,d,mat});
    // As alas íntimas mudam de posição. O banho também pode ficar na ponta.
    for(const a of ambientes){
       const {esq:b,dir:d,u:x,w,uso}=a;
       const sinal=x>0?1:-1,borda=sinal>0?d:b,oposta=sinal>0?b:d;
       const zz=z1-.06;
       if(uso==='banho'){
          peca('box',b+.485,-F+.489);
          peca('vaso',d-.396,-F+.373);
          peca('lavabo',b+.284,zz-1.52,H);
          cubo(d-.172,.501,zz-2.345,.285,1.002,.616,12);
          cubo(d-.172,1.032,zz-2.345,.323,.06,.683,5);
          luz(x,(z1-F)*.5,T-.116,1.25);ponto(x,z1-1.01,'Banheiro');
          continue
       }
       const dormir=uso==='casal'||uso==='solteiro';
       luz(x,(z1-F)*.5,T-.089,1.97);
       ponto(x,z1-.96,dormir?'Quarto':uso==='musica'?'Discos':'Estudo');
       if(uso==='casal'){
          // Protótipo de circulação. A folga ao pé do leito depende
          // da distância diagonal até o canto do armário, em metros.
          const meta=.60,metade=(w-escala.cama[0])/2;
          const antes=min(.163,(w-2.77)*.45),lado=metade-antes;
          const fim=-F+1.106+escala.cama[2]/2;
          const entre=zz-1.034-escala.roupeiro[0]/2-fim;
          const avancado=.333+escala.roupeiro[2]/2;
          const livre=avancado+Math.sqrt(max(0,meta**2-max(0,entre)**2));
          const oposto=min(meta,metade);
          const alto=profIntima>4.328&&w>3.112;
          const manter=alto&&2*metade-livre>=oposto;
          const diagonal=Math.hypot(max(0,lado-.263-escala.comoda[2]/2),
             max(0,zz-.767-escala.comoda[0]/2-fim));
          const recolher=alto||min(diagonal,lado)<meta;
          // Quarto transversal. O eixo u cresce da cabeceira para o pé.
          // A parede sem esquadria recebe o painel e o par de luminárias.
          const semente=(13*n+7*tipo+Math.floor(c.detalhe/5)+5*i+(ap?17:0))%59;
          const externa=!ap&&abs(borda)>W-.001,prof=zz+F;
          const alta=w>=3.808&&(!externa||prof>=4.224);
          const recuo=w>=3.358&&(!manter||alta);
          const variar=recuo&&semente%5!==1;
          if(variar){
             const guarda=alta&&(manter||semente%4===0);
             const porta=!guarda&&(w<3.66||semente%4===3);
             const reverso=!externa&&!porta&&semente%2===0;
             const sentido=reverso?-sinal:sinal,face=reverso?borda:oposta;
             const u=x=>face+sentido*x,ang=sentido*H,frente=prof-4.025;
             const zc=-F+(porta?1.854+.43*frente:prof*.5+.053*(semente%3-1));
             const fundo=guarda?.653:porta?0:.508;
             const livres=w-fundo;
             a.transversal61={face:face*mir,s:sentido*mir,
                classe:guarda?'armário':porta?'entrada':'janela',livres};
             const alvo=p.pontos[p.pontos.length-1];
             alvo.x=u((2.186+livres)*.5)*mir;alvo.z=zc;
             peca('cama',u(1.106),zc,ang);
             const cabeceira=semente%3===0?-1:1;
             for(const j of [-1,1]){
                const z=zc+j*1.157;
                peca('criado',u(.273),z,ang);
                if(j===cabeceira)peca('abajur',u(.273),z,ang,.58,false)
             }
             if(guarda)peca('roupeiro',u(w-.333),zz-1.058,-ang);
             else if(porta)peca('comoda',u(w-.621),zz-.263,PI);
             else peca('comoda',u(w-.263),-F+(externa?1.291:1.457+.21*(semente%4)),-ang);
             if(ap)quadro(u(w*.5),1.669,-F+.017,0,1.116);
             tapete(u(1.912),zc,1.371,2.72,1);
             quadro(u(.017),1.795,zc,ang,1.173)
          }else{
             const desvio=min(antes,metade-(manter?livre:oposto));
             const xc=x+sinal*desvio;
             peca('cama',xc,-F+1.106);
             const xc2=xc-1.157*sinal;
             peca('criado',xc2,-F+.273);
             if((n+i)%3)peca('abajur',xc2,-F+.273,0,.58,false);
             if(w>3.38)peca('criado',xc+1.157*sinal,-F+.273);
             if(manter)peca('roupeiro',borda-sinal*.333,zz-1.034,-sinal*H);
             else peca('comoda',borda-sinal*.263,zz-(recolher?.652:.767),-sinal*H);
             if(ap)quadro(xc,1.772,-F+.017,0,1.116);
             // O tapete acompanha o leito reposicionado sem invadir a parede.
             const movido=desvio<antes-1e-6;
             tapete(movido?xc:x,-F+2.097,min(2.72,w-.45,w-2*(movido?abs(desvio)+.12:0)),1.371,1);
             quadro(oposta+sinal*.016,1.54,-F+1.849,sinal*H,1.173);
          }
       }else if(uso==='solteiro'){
          peca('camaSol',borda-sinal*.609,-F+1.043);
          peca('criado',borda-sinal*1.435,-F+.252);
          peca('abajur',borda-sinal*1.435,-F+.252,0,.58,false);
          peca('escrivaninha',oposta+sinal*.331,-F+1.786,sinal*H);
          // A frente do assento entra sob o tampo. Os encostos permanecem
          // externos e os pés da mesa ladeiam o assento nos três modelos.
          const faixa=w-(.609+escala.camaSol[0]/2)-(.977+escala.cadeira[2]/2);
          peca('cadeira',oposta+sinal*(faixa<.60?.748:.977),-F+1.76,-sinal*H);
          peca('comoda',borda-sinal*.266,zz-.916,-sinal*H);
          tapete(x,-F+2.0,w-.46,1.809,3);
          // A janela lateral ocupa esta parede quando o quarto fica na ponta.
          // Nesse caso o quadro vai para cima da escrivaninha na face oposta.
          if(!ap&&abs(borda)>W-.001)quadro(oposta+sinal*.016,1.64,-F+1.786,sinal*H,1.068);
          else quadro(borda-sinal*.016,1.461,-F+1.399,-sinal*H,1.068)
       }else{
          const som=uso==='musica';
          peca(som?'estereo':'escrivaninha',x,-F+.349);
          if(!som)peca('cadeira',x,-F+1.025,PI);
          else peca('centro',x,-F+1.79);
          peca('estante',oposta+sinal*.194,zz-1.225,sinal*H);
          peca('chaise',borda-sinal*.638,zz-1.261,-sinal*1.89);
          if(w>3.112)peca('planta',oposta+sinal*.435,-F+.446);
          tapete(x,-F+2.21,w-.536,2.04,2);
          quadro(borda-sinal*.016,1.448,zz-1.324,-sinal*H,1.20)
       }
    }
    // Vão de escada, com o primeiro e o último patamar livres de móveis.
    let esq=-W;
    if(duplo){
       const largura=1.148;
       const z0=z1+1.064,zFim=z0+4.266;
       p.escada={x:mir*(-W+largura*.5),z0,z1:zFim,w:largura,altura:T+.195,passos:17};
       esq+=largura+.076;
       cubo(esq-.038,i?.521:T/2,(z0+zFim)*.5,.076,i?1.042:T,zFim-z0,11);
       if(i)cubo(-W+largura*.5,.521,z0-.023,largura,1.042,.046,3)
    }
    // Mudar o eixo do estar muda o caminho até a cozinha e a vista da rua.
    const fundoSala=F-z1,zS=centro+.034*(tipo-4);
    const meio=(esq-.54)*.5,larguraEstar=-.575-esq;
    const arranjo=(projeto+i)%3;
    if(arranjo===1){
       const zP=z1+1.127,dist=F-zP-(duplo?.674:0);
       peca('enseada',meio,zP+dist-.749,PI);
       cubo(meio,.856,zP,2.126,1.712,.09,11);
       peca('rack',meio,zP+.278,0);
       peca('centro',meio,zP+.47*(dist-.325));
       tapete(meio,zP+dist*.503,min(larguraEstar-.09,2.454),dist-.739,0);
       ponto(-.42,zP+1.168,'Sala');
       p.olharSala=[-.282,z1+1.96,meio,zP+dist-.679];
    }else if(arranjo===2){
       const xx=esq+.062;
       cubo(xx,T*.5,zS,.088,T,2.068,3);
       peca('rack',xx+.274,zS,H);
       peca('enseada',-1.132,zS,-H);
       if(larguraEstar>=2.984)peca('centro',meio-.151,zS,H);
       tapete(meio,zS,larguraEstar-.43,2.438,0);
       ponto(meio,zS+1.237,'Sala');
       p.olharSala=[-.238,F-.47,esq+.631,zS-.268];
       if(!duplo&&fundoSala>5.37)peca('estereo',esq+.28,z1+.807,H)
    }else{
       const plano=-.736;
       peca('enseada',esq+.51,zS,H);
       const ht=projeto===3?1.601:T;
       cubo(plano,ht*.5,zS,.088,ht,2.078,projeto===3?3:11);
       peca('rack',plano-.274,zS,-H);
       if(larguraEstar>=3.11)peca('centro',meio+.074,zS,H);
       tapete(meio,zS,larguraEstar-.697,2.288,0);
       if(ht===T)quadro(plano+.061,1.49,zS,H,1.308);
       ponto(meio,zS+1.22,'Sala');
       p.olharSala=[-1.113,F-.446,esq+.722,zS]
    }
    p.ripado=arranjo===2||arranjo===0&&projeto!==3;
    const zVent=arranjo===1?centro+.683:zS;
    peca('ventilador',meio,zVent,0,T-.42,false);luz(meio,zVent,T-.383,3.38);
    if(!duplo&&fundoSala>5.21&&arranjo!==1)peca('planta',-W+.457,F-.463);
    const cozinha=i===0||ap;
    if(cozinha){
       // A cozinha linear pode ocupar uma lateral, uma península interna ou o
       // fundo do ambiente com parede hidráulica e corredor de distribuição.
       const copa=copas61.has(c.id);
       const pen=(projeto===2||projeto===5)&&W>=4.017&&fundoSala>5.04;
       const bar=!pen&&(projeto===4||projeto===0)&&fundoSala>5.24;
       const reverso=projeto===3||projeto===5;
       const eixo=pen?z1+1.148:centro+(bar?.302:projeto===3?-.37:.0);
       const base=pen?W-3.453:eixo-1.745;
       const linha=(id,u,recuo,y=0)=>{
          const k=base+(reverso?3.38-u:u);
          return pen?peca(id,k,eixo+recuo,0,y):peca(id,W-recuo,k,-H,y)
       };
       if(pen){
         cubo(W-1.774,T/2,eixo-.055,3.54,T,.092,projeto===2?5:19)
       }
       let mx=(W+(pen?.447:-.112))*.5,mz=pen?(eixo+.8+F)*.5:centro+(bar?.465:projeto===3?.325:-.074);
       let a=(pen||projeto===3||W<4.323)?0:H;
       const apoio=z1+1.148,transversal=pen||!ap&&fundoSala<5.563;
       if(copa){
          // Os dois braços partilham o canto da parede hidráulica.
          // No braço curto a geladeira fica além da ponta das gavetas.
          // Na junta da pedra há 2,5 mm entre a pia e o retorno.
          // Se o fogão se aproximaria do vão, a pia e o fogo ficam
          // na parede de apoio e a geladeira passa para o braço lateral.
          if(!pen){
             const w=transversal?3.54:2.44;
             cubo(W-.004-w/2,1.104,apoio-.055,w,2.208,.092,projeto%2?19:5)
          }
          const braco=(principal,id,u,recuo,y=0)=>principal===transversal?
             peca(id,W-u,apoio+recuo,0,y):peca(id,W-recuo,apoio+u,-H,y);
          braco(false,'geladeira',1.972,.403);
          braco(true,'pia',1.4615,.332);
          braco(true,'armario',1.4615,.185,1.46);
          braco(true,'fogao',2.6555,.349);
          const lado=(transversal?-1:1)*mir;
          braco(false,lado>0?'retornoD':'retornoE',.744,.324);
          // Cadeiras, pendente e ponto de luz seguem o mesmo centro da mesa.
          a=fundoSala<5.473||W>4.39&&projeto%2?H:0;
          const rx=a?.925:.78,rxParede=transversal?.793:.689,rzParede=transversal?.689:.793;
          mx=min(W*.5-.07,W-rxParede-rx-.914);
          mz=(apoio+rzParede+.95+F-.75)*.5
       }else{
          linha('geladeira',.46,.403);
          linha('pia',1.832,.332);
          linha('armario',1.832,.185,1.46);
          linha('fogao',3.026,.349)
       }
       peca('mesa',mx,mz,a);
       for(const t of [-1,1])for(const s of [-1,1]){
         const y=M.giro(a,s*.38,t*.65);
         peca('cadeira',mx+y.x,mz+y.z,a+(t===1?PI:0))
       }
       peca('pendente',mx,mz,a,T-.66,false);luz(mx,mz,T-.66,2.496);
       if(bar){
          const zB=z1+1.13;
          peca('bancada',1.544,zB);
          if(fundoSala>=5.91)for(const s of [-1,1])peca('banco',1.544+.372*s,zB+.676,PI)
       }
       if(!pen&&projeto===1&&W>4.24){
          // Entre a circulação e a mesa, biombo vazado em vez de outra parede.
          cubo(.678,T*.5,z1+1.636,.078,T,.937,11);p.fixos.at(-1).biombo58=true
       }
       if(copa){
          const x=transversal?1.475:1.12,z=transversal?1.12:1.475;
          luz(W-x,apoio+z,T-.092,pen?1.412:1.418);
          p.olharJantar=[.225,F-.464,W-x,apoio+z]
       }else if(pen){
          luz(W-1.47,eixo+1.062,T-.092,1.412);
          p.olharJantar=[.225,F-.464,W-1.438,eixo+.74]
       }else{
          luz(W-.872,eixo+.043,T-.092,1.418);
          p.olharJantar=[.21,F-.491,W-.958,eixo-.09]
       }
       ponto(.101,centro+.237,'Cozinha')
    }else{
       // No piso superior há um segundo uso, sem duplicar a copa do térreo.
       peca(projeto%2?'estereo':'escrivaninha',W-.335,zS,-H);
       if(projeto%2===0)peca('cadeira',W-.985,zS,H);
       peca('estante',W-.197,zS-1.562,-H);
       peca('chaise',W-1.076,zS+1.453,-2.53);
       peca('planta',W-2.124,zS-1.088);
       tapete(W-1.64,zS,2.508,2.13,1);
       luz(W-1.789,zS,T-.137,2.886);ponto(.413,zS,'Leitura')
    }
    ponto(0,F-.86,'Entrada');
    for(const v of p.vaos)if(v.interno)p.pontos.push({x:v.x,z:v.z,t:v.tipo});
    // Tecido dentro do rebaixo da janela. Os oclusores recortam a mesma
    // largura em planta usada pelo integrador de luz da cidade.
    for(const [k,v] of p.vaos.entries()){
       if(v.tipo!=='janela')continue;
       const r=(c.detalhe*13+17*k+31*i)%23,livre=v.span-.116;
       const topo=v.hi-.052-.28,vano=topo-v.lo-.065;
       v.pano=livre*(.115+.025*(r%4));
       v.prega=4+(r%3);
       v.persiana=v.span<1.3||(!v.eixo&&r%3===0);
       v.cortina=topo-.024;
       v.sombra=v.persiana?vano*(.21+.062*(r%5)):0;
    }
    p.efeitos=[];
    for(const o of p.mobilia){
       if(o.id==='abajur')p.efeitos.push({x:o.x,y:o.y+.341,z:o.z,w:.83});
       if(o.id==='armario'){
          for(const s of [-1,1])p.efeitos.push({x:o.x+sin(o.yaw)*.131+cos(o.yaw)*s*.445,y:o.y-.05,z:o.z-sin(o.yaw)*s*.445+cos(o.yaw)*.131,w:.703})
       }
    }
    pisos.push(p);
    return p
 }
 for(const c of M.casas){
   const copia={...c,apto:false};
   copia.pisos=Array.from({length:c.andar},(_,i)=>pavimento(copia,i));casas.push(copia)
 }
 // Índice estável por coordenadas, independente da ordem de renderização das torres.
 let k=0;
 for(const chave of [...M.manter].sort()){
    const [tx,tz]=chave.split(',').map(Number);
    const c={id:'a'+String(k+1).padStart(2,'0'),n:k,apto:true,tx,tz,// Doze larguras de frente por quatro faixas de profundidade.
      w:7.95+.187*((k*5+3)%12),d:9.629+.238*Math.floor(k/12),
      h:2.72,cota:0,ang:0,andar:1,modelo:(k*5)%8,estilo:k%9,cor:k%13,detalhe:k*7,nome:'Apartamento '+(k+1)};
    c.pisos=[pavimento(c,0)];aptos.push(c);k++
 }
 function correr58(v,x,z){
   const dist=Math.hypot((v.x-x)*.86,v.z-z),t=max(0,min(1,(1.685-dist)/.825));
   return t*t*(3-2*t)*v.curso
 }
 return {casas,aptos,pisos,escala,correr58}
})();
if(typeof module!=='undefined'&&module.exports)module.exports=moradias56;
