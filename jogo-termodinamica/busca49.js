'use strict';
// Índice editorial do Plantão SOP-CE, por objetivo da matéria. A localização
// da bancada não define a disciplina. A primeira letra marca o tema principal.
// Os termos são rótulos para descoberta, sem dados de resolução ou gabaritos.
const busca49=(()=>{
 const assuntos={
  F:'Fundamentos',M:'Medição e unidades',P:'Fases e propriedades',G:'Gases',
  U:'Psicrometria',E:'Primeira lei',S:'Segunda lei',X:'Entropia e exergia',
  C:'Máquinas e ciclos',T:'Turbinas e bombas',K:'Compressores',B:'Combustão e reações',
  H:'Transferência de calor',R:'Refrigeração'
 };
 const temas=Object.freeze(Object.values(assuntos));
 const indice=new Map();
 function normalizar(texto){
  return String(texto??'').toLowerCase().replace(/[ªº°]/g,'').normalize('NFKD')
   .replace(/[\u0300-\u036f]/g,'').replace(/[^a-z0-9]+/g,' ').trim()
 }
 // Cada linha vincula um ou mais IDs explícitos. Pares AV/CR só compartilham
 // uma linha quando a busca pelo mesmo conceito é útil para ambos.
 const linhas=[
  ['Q01','F','sistema fechado sistema aberto sistema isolado classificação fronteira pistão volume controle massa energia'],
  ['Q02','M','pressão absoluta manométrica relativa atmosférica manômetro pv rt'],
  ['Q03','PF','propriedade intensiva extensiva massa tamanho amostra'],
  ['Q04','P','título qualidade vapor úmido fração mássica mistura saturada entalpia líquido vapor saturado'],
  ['Q05','P','estado substância pura líquido vapor saturado superaquecido comprimido'],
  ['Q06','G','gás ideal ar equação estado pv nrt pressão absoluta volume tanque mrt rt'],
  ['Q07','E','balanço energia interna sistema fechado calor trabalho sinal variação'],
  ['Q08','E','trabalho fronteira pistão expansão pressão constante isobárica quase estática'],
  ['Q09','EC','área ciclo diagrama gráfico pv pressão volume trabalho líquido fronteira sistema fechado'],
  ['Q10','E','volume controle trabalho escoamento regime permanente válvula expansão processo estrangulamento adiabático isoentálpico entalpia constante'],
  ['Q11','TE','volume controle potência turbina adiabática regime permanente vazão mássica queda entalpia trabalho específico'],
  ['Q12','TE','bomba ideal trabalho líquido incompressível volume específico pressão'],
  ['Q13','FEPC','propriedade estado função caminho calor trabalho energia interna entalpia ciclo'],
  ['Q14','S','direção processo espontâneo enunciado Clausius transferência calor'],
  ['Q15','CE','máquina térmica ciclo motor eficiência calor rejeitado'],
  ['Q16','SC','limite Carnot ciclo motor ideal reversível eficiência térmica máxima máquina fonte reservatório'],
  ['Q17','RE','refrigerador cop coeficiente desempenho calor rejeitado trabalho efeito frigorífico'],
  ['Q18','XS','geração entropia sistema isolado adiabático isentrópico irreversibilidade'],
  ['Q19','TX','turbina eficiência isentrópica entalpia real ideal queda expansão'],
  ['Q20','CT','ciclo potência Rankine circuito vapor caldeira bomba turbina condensador ideal'],
  ['Q21','C','diagrama ciclo potência Otto Diesel motor combustão interna ideal'],
  ['Q22','K','compressor compressão gás ar resfriamento intermediário entre estágios intercooler'],
  ['Q23','RE','sistema refrigeração ciclo compressão vapor evaporador condensador compressor efeito frigorífico refrigerante cop coeficiente desempenho regime permanente válvula expansão processo estrangulamento isoentálpico entalpia constante'],
  ['Q24','C','tipos caldeira flamotubular aquatubular tubos vapor'],
  ['Q25','FE','volume controle sistema aberto regime permanente escoamento balanço massa energia equação continuidade conservação'],
  ['Q26','P','interpolação linear tabela entalpia temperatura pressão'],
  ['Q27','K','compressor compressão dois estágios múltiplos razão relação pressões pressão intermediária resfriamento pressão absoluta ideal intermediário trabalho mínimo'],
  ['Q28','TX','turbina real adiabática eficiência isentrópica entalpia queda expansão'],
  ['Q29','XSH','balanço geração entropia trocador calor regime permanente vazão mássica'],
  ['Q30','FPX','modelos laboratório faixa tabela interpolação válvula adiabática isentrópica geração entropia pressão absoluta'],

  ['AV01 CR01','PF','quantidade matéria propriedade intensiva extensiva massa equilíbrio'],
  ['AV02 CR02','FP','propriedade função estado caminho processo trajetória'],
  ['AV03 CR03','FP','movimento molecular molécula fase líquido gás energia cinética microscópica'],
  ['AV04 CR04','P','líquido quase incompressível volume específico pressão temperatura'],
  ['AV05 CR05','M','sistema internacional si unidade fundamental base medida metrologia'],
  ['AV06 CR06','M','conversão escala termométrica temperatura termômetro calibração linear'],
  ['AV07 CR07','M','medição instrumento tubo Bourdon pressão temperatura manômetro termômetro'],
  ['AV08 CR08','M','sensor instrumento faixa alcance span limite medição temperatura transmissor'],
  ['AV09 CR09','M','sistema internacional si unidade temperatura absoluta termodinâmica kelvin celsius'],
  ['AV10 CR10','P','massa específica densidade propriedade intensiva volume'],
  ['AV11','MG','unidade termodinâmica conversão escala temperatura absoluta kelvin celsius gás ideal'],
  ['CR11','M','unidade termodinâmica sistema internacional si temperatura kelvin'],
  ['AV12 CR12','FESX','identificação quatro leis termodinâmica lei zero primeira segunda terceira entropia zero absoluto equilíbrio térmico conservação energia'],
  ['AV13','G','gás ideal energia interna temperatura calor específico cv ar variação volume constante'],
  ['CR13','G','gás ideal energia interna temperatura pressão'],
  ['AV14 CR14','GF','gás ocupação recipiente volume movimento molecular'],
  ['AV15 CR15','G','gás ideal modelo teoria cinética colisão molecular partícula'],
  ['AV16 CR16','U','ar úmido desumidificador desumidificação pressão parcial vapor água umidade relativa saturação'],
  ['AV17 CR17','U','ar úmido higrômetro significado 50 umidade relativa pressão parcial vapor água saturação'],
  ['AV18','G','gás ideal equação estado aquecimento aumento temperatura pressão volume constante rígido transformação isocórica'],
  ['CR18','G','gás ideal aumento temperatura pressão volume equação estado'],
  ['AV19 CR19','G','gás ideal pressão absoluta equação estado pv nrt constante universal mol volume temperatura'],
  ['AV20 CR20','GM','gás ideal extrapolação temperatura absoluta zero absoluto escala pressão constante volume'],
  ['AV21 CR21','G','gás ideal variável estado equação pressão volume temperatura'],
  ['AV22 CR22','G','gás real ideal fator compressibilidade z equação estado'],
  ['AV23 CR23','G','gás real ideal condição limite idealidade aproximação modelo pressão temperatura'],
  ['AV24 CR24','GM','gás ideal termômetro volume constante pressão temperatura isocórica calibração'],
  ['AV25 CR25','G','gás ideal transformação temperatura relativa temperatura absoluta aumento percentual pressão volume equação estado'],
  ['AV26 CR26','E','sistema fechado tanque agitador misturador trabalho eixo perda calor balanço energia interna variação'],
  ['AV27 CR27','EG','compressão adiabática gás temperatura trabalho energia interna variação'],
  ['AV28 CR28','EM','energia interna final variação gás calor trabalho conversão caloria joule'],
  ['AV29 CR29','EG','compressão resfriamento isobárica pressão constante gás calor trabalho fronteira energia interna variação'],
  ['AV30 CR30','EG','diagrama gráfico pv pressão volume expansão isotérmica temperatura constante gás ideal calor trabalho fronteira variação energia interna'],
  ['AV31','B','combustível poder calorífico superior inferior PCS PCI combustão termoquímica calor'],
  ['CR31','B','combustível valor poder calorífico combustão termoquímica calor'],
  ['AV32 CR32','B','termoquímica sentido reação inversa química variação entalpia calor exotérmica endotérmica'],
  ['AV33 CR33','EGS','gás ideal expansão livre vácuo recipiente rígido sistema isolado temperatura energia interna irreversibilidade'],
  ['AV34','EG','aquecimento isocórico volume constante recipiente rígido gás ideal calor específico cv variação energia interna trabalho tanque'],
  ['CR34','EG','aquecimento isocórico volume constante recipiente rígido gás ideal calor energia interna trabalho variação'],
  ['AV35 CR35','E','sistema fechado adiabático trabalho sinal variação energia interna'],
  ['AV36','EGX','expansão adiabática reversível gás ideal calor trabalho temperatura entropia não sem significa'],
  ['CR36','EG','adiabática reversível gás calor trabalho temperatura sem não significa'],
  ['AV37 CR37','XS','exergia destruída disponibilidade irreversibilidade trabalho perdido útil perda custo entropia geração Gouy Stodola'],
  ['AV38 CR38','SC','limite Carnot ciclo máquina térmica eficiência máxima fonte reservatório motor ideal reversível'],
  ['AV39 CR39','SC','máquina térmica ciclo motor eficiência total Kelvin Planck fonte única'],
  ['AV40 CR40','PX','pressão variação entalpia isentrópico transformação entropia relação Gibbs'],
  ['AV41 CR41','PF','equilíbrio fase potencial químico líquido vapor'],
  ['AV42 CR42','CE','máquina térmica ciclo motor eficiência calculada calor trabalho'],
  ['AV43 CR43','XSP','variação entropia universo água vizinhança congelamento solidificação fase gelo'],
  ['AV44 CR44','SCE','máquina térmica ciclo eficiência adiabático energia interna calor trabalho'],
  ['AV45 CR45','SC','máquina térmica ciclo impossível eficiência limite Carnot calor rejeitado fontes'],
  ['AV46 CR46','CS','ciclo Carnot transformação processo máquina térmica ideal reversível'],
  ['AV47 CR47','K','vazão tipo compressor dinâmico centrífugo alternativo pressão'],
  ['AV48 CR48','HC','trocador calor contracorrente regenerador regeneração compressor ar exaustão'],
  ['AV49 CR49','CT','ciclo potência Brayton turbina gás pressão real perda carga calor'],
  ['AV50','TKC','ciclo Brayton turbina gás compressor trabalho consumo irreversibilidade potência isentrópica'],
  ['CR50','CKT','ciclo Brayton turbina compressor consumo potência trabalho'],
  ['AV51','C','ciclo potência Brayton ideal processo transformação expansão compressão isentrópica isobárica pressão constante'],
  ['CR51','C','ciclo potência Brayton ideal processo transformação'],
  ['AV52 CR52','CKT','ciclo Brayton aumentar melhora consumo potência compressor eficiência térmica turbina trabalho líquido'],
  ['AV53 CR53','CH','ciclo Brayton regenerador regeneração recuperação calor exaustão eficiência térmica trabalho líquido'],
  ['AV54 CR54','K','família tipo classificação aplicação compressor dinâmico deslocamento positivo volumétrico'],
  ['AV55 CR55','C','ciclo potência Brayton ideal processo rejeição calor expansão isentrópica isobárica pressão constante'],
  ['AV56','CT','usina geração eletricidade ciclo potência combinado gás vapor turbina'],
  ['CR56','CT','usina geração eletricidade ciclo Brayton'],
  ['AV57','C','ciclo potência Brayton eficiência razão relação pressão térmica ideal calores específicos cp cv'],
  ['CR57','C','ciclo potência Brayton eficiência razão relação pressão térmica'],
  ['AV58','G','compressão isotérmica pressão volume ar temperatura constante pressão absoluta gás ideal lei Boyle Mariotte'],
  ['CR58','K','compressor alternativo compressão pressão gás natural'],
  ['AV59 CR59','K','compressor alternativo compressão válvula admissão pressão descarga pistão'],
  ['AV60 CR60','K','compressor alternativo vazão pulsante pulsação descarga'],
  ['AV61 CR61','K','compressor alternativo eficiência volumétrica admissão pistão volume'],
  ['AV62 CR62','K','compressor alternativo etapa admissão sucção válvula pistão'],
  ['AV63 CR63','CT','máquina ciclo turbina gás modelo Stirling Brayton'],
  ['AV64 CR64','K','compressor deslocamento positivo parafuso pistão'],
  ['AV65','TE','turbina vapor trabalho específico potência adiabática expansão vazão mássica queda entalpia regime permanente'],
  ['CR65','TE','turbina vapor trabalho potência adiabática expansão'],
  ['AV66 CR66','H','trocador calor casco tubo mistura fluidos'],
  ['AV67 CR67','P','dilatação térmica linear expansão tubulação junta'],
  ['AV68 CR68','H','radiação térmica emissividade revestimento perda calor lei Stefan Boltzmann'],
  ['AV69 CR69','H','trocador calor parede tubos condução convecção caminho térmico'],
  ['AV70 CR70','H','condução sentido transferência calor temperatura'],
  ['AV71 CR71','H','convecção forçada ventilador bomba escoamento'],
  ['AV72 CR72','H','trocador calor tubo concêntrico escoamento fluxo paralelo contracorrente'],
  ['AV73 CR73','H','trocador calor compacto tubo aletado densidade'],
  ['AV74','H','trocador calor incrustação depósito resistência térmica coeficiente global diferença média temperatura taxa'],
  ['CR74','H','trocador calor fator incrustação deposição depósito resistência térmica'],
  ['AV75 CR75','H','lei Fourier condução calor fluxo térmico gradiente temperatura sinal condutividade térmica'],
  ['AV76 CR76','H','advecção convecção transporte energia calor fluido'],
  ['AV77','RE','sistema refrigeração calor função condensador refrigerante compressor potência balanço energia rejeitado regime permanente'],
  ['CR77','R','sistema refrigeração calor função condensador refrigerante compressor'],
  ['AV78 CR78','RP','sistema refrigeração amônia vantagem térmica refrigerante calor latente vaporização fase'],
  ['AV79 CR79','H','transferência calor câmara vácuo radiação condução'],
  ['AV80 CR80','HE','geração interna calor convecção temperatura bloco balanço energia regime permanente coeficiente convectivo lei Newton resfriamento'],

  ['LA01','PF','tanque conflito três informações dados água pura pressão saturação mistura equilíbrio fases líquido vapor úmido título entalpia tabela vapor saturado NIST graus liberdade'],
  ['LA02','PF','lote quatro hipótese bifásica fases graus liberdade equilíbrio mistura binária solução vapor ideal lei Raoult Dalton pressão saturação bolha orvalho fração molar'],
  ['LA03','PF','água pura rótulo dados sustentado supercrítico ponto crítico estado equilíbrio incerteza pressão temperatura'],
  ['LA04','FP','diagnóstico bancada multicâmara equilíbrio mecânico térmico fases transferência matéria potencial químico'],
  ['LA05','EGF','projetar caminhos janela temperatura gás ideal fronteira pistão sistema fechado trabalho calor energia interna ciclo diagrama pv'],
  ['LA06','FP','registrador percurso confundir propriedade diferencial exata derivada parcial potencial função estado integral caminho'],
  ['LA07','EGX','aquecer temperatura gás ideal perda calor compressão politrópica trabalho fronteira sistema fechado capacidade térmica variação entropia reversível diferencial exata geração entropia']
 ];

 // Vocabulário de consulta, sem juntar siglas curtas por substring.
 const alias=new Map();
 for(const grupo of [
  'fundamental fundamentais','molecular moleculares','variavel variaveis','recuperar recuperação',
  'perda perder perde','resfriamento arrefecimento','interna interno','inverso inversa','calibracao calibrar',
  'gas gases gasoso gasosa','ideal ideais perfeito perfeita','real reais',
  'pressao pressoes','colisao colisoes choque','termometrico termometrica','razao razoes','compressor compressores','trocador trocadores permutador permutadores',
  'lei principio','eficiencia rendimento','refrigeracao refrigerador refrigeradores geladeira geladeiras',
  'refrigerante refrigerantes frigorigeno frigorigenos','amonia nh3 r717',
  'termodinamica termodinamico','termico termica','energia energetico energetica','isobarico isobarica isobara',
  'isocorico isocorica isometrico isometrica isovolumetrico isovolumetrica',
  'isotermico isotermica isoterma','adiabatico adiabatica adiabaticamente','isentropico isentropica isoentropico isoentropica',
  'politropico politropica politropa','volumetrico volumetrica','convectivo convectiva',
  'isoentalpico isoentalpica isentalpico isentalpica','estrangulamento laminacao throttling',
  'desempenho performance','compressao compressoes','liquido liquida',
  'intermediario intermediaria','intercooler intercooling interresfriamento','maximo maxima','minimo minima',
  'massico massica','relativo relativa','paralelo paralela cocorrente',
  'incrustacao fouling','condutividade condutibilidade','rigido rigida','rejeitado rejeitada',
  'incompressivel incompressiveis','reversivel reversiveis','irreversivel irreversiveis irreversibilidade',
  'especifico especifica','saturado saturada saturacao','absoluto absoluta','fechado fechada',
  'intensivo intensiva','extensivo extensiva','estacionario estacionaria permanente',
  'entalpia entalpico entalpica','entropia entropico entropica','exergia exergetico exergetica',
  'umidade humidade','psicrometria psicrometrico psicrometrica','umido umida humido humida',
  'grafico diagrama','gerada gerado geracao','destruida destruido destruicao','perdido perdida',
  'interpolacao interpolar','critico critica','aberto aberta','vazao vazoes','radiacao irradiacao radiativo radiativa radiante',
  'motor motores','calor calores','gerador geradores','regenerador regeneradores',
  'misturador misturadores','sensor sensores','desumidificador desumidificadores',
  'condensador condensadores','evaporador evaporadores','vapor vapores','frigorifico frigorifica',
  'pistao pistoes embolo embolos','contracorrente contrafluxo',
  'primeira primeiro','segunda segundo','terceira terceiro','autoral autorais','anterior anteriores'
 ]){
  const lista=normalizar(grupo).split(' ');
  for(const p of lista)alias.set(p,lista[0])
 }
 const ignorar=new Set('a as o os e em ao aos de da do das dos na no nas nos um uma por para com sobre entre ou pela pelo pelas pelos dentro pode enquanto termodinamica'.split(' '));
 function chave(p){
  if(alias.has(p))return alias.get(p);
  // Não aparar siglas técnicas (p. ex. PCS) nem o s de nomes próprios curtos.
  const raiz=p.length>3?p.replace(/oes$/,'ao').replace(/s$/,''):p;
  return alias.get(raiz)||raiz
 }
 function palavras(frase){
  return frase.replace(/\bcontra (correntes?|fluxos?)\b/g,'contra$1')
   .replace(/\b([123]|i{1,3})(?:a|o)? (leis?|principios?)\b/g,
    (_,n,l)=>['','primeira','segunda','terceira'][Number(n)||n.length]+' '+l)
   .replace(/\b(?:leis?|principios?) (?:d[oe]s? )?gas(?:es)?\b/g,'equacao gas')
   .replace(/\bs ?ger\b/g,'geracao entropia')
   .replace(/\b(?:p v|pv) (?:n r t|nrt)\b/g,'pv nrt')
   .replace(/\bp (?:x )?v\b/g,'pv').replace(/\br 717\b/g,'r717')
   .split(' ').map(chave).filter(p=>p&&!ignorar.has(p))
 }
 // Só a consulta passa por estas expansões. Não acessar enunciado, notas,
 // resposta ou qualquer informação de uma missão para escolher sinônimos.
 function consultaNatural(s){
  return s.replace(/^(?:eu )?(?:quero |gostaria de )?(?:estudar|revisar|treinar|praticar|buscar|procurar|encontrar) /,'')
   .replace(/^(?:questoes|questao|exercicios?|missoes|missao|problemas?) (?:sobre |de |d[oa]s? )?/,'')
   .replace(/^(?:(?:como )?(?:calcular|determinar|obter|encontrar)|qual(?: e)?|quais(?: sao)?|o que e|calculo|formula|definicao) /,'')
   .replace(/^(?:as? |os? |d[oa]s? |de |sobre )/,'')
   .replace(/\b0(?: a|a)? lei\b/g,'lei zero')
   .replace(/\b([123]) [ao] (lei|principio)\b/g,'$1 $2')
   .replace(/\b(?:v c|vc)\b/g,'volume de controle')
   .replace(/\b(?:u r|ur)\b/g,'umidade relativa')
   .replace(/\bs i\b/g,'si')
   .replace(/\bc ?o ?p(?: ?r)?\b/g,'cop')
   .replace(/\bp c ([is])\b/g,'pc$1')
   .replace(/\bc ([pv])\b/g,'c$1')
   .replace(/\bn ?h 3\b/g,'nh3')
   .replace(/\b(?:p v|pv) ([nm]?) ?r ?t\b/g,'pv $1rt')
   .replace(/\bdelta ?u\b/g,'variacao energia interna')
   .replace(/\bdelta ?h\b/g,'variacao entalpia')
   .replace(/\bdelta ?s\b/g,'variacao entropia')
   .replace(/\b(?:processos?|transformac(?:ao|oes)) (?:de )?(?=is[oae]|adiabat|politrop|estrangul|laminac)/g,'')
   .replace(/\b(?:ponto|pressao) de (bolha|orvalho)\b/g,'pressao $1')
   .replace(/\bco correntes?\b/g,'cocorrente')
   .replace(/\binter resfriamento\b/g,'interresfriamento')
   .replace(/\bfluidos? (frigorigenos?|refrigerantes?)\b/g,'refrigerante')
   .replace(/\bdispositivos? de expansao\b/g,'valvula de expansao')
   .replace(/\b(?:indice|coeficiente) de (?:performance|desempenho)\b/g,'cop')
   .replace(/\b(?:taxa de escoamento|vazao) de massa\b/g,'vazao massica')
   .replace(/\b(?:troca|transmissao) de calor\b/g,'transferencia de calor')
 }
 // Expressões em que somar palavras soltas confunde conteúdos.
 // "Bomba" e "calor" numa questão de convecção não são uma bomba de calor.
 const pares=new Set(['gas real','volume controle','volume especifico','massa especifico',
  'calor especifico','bomba calor','pressao absoluto','temperatura absoluto','pressao parcial',
  'volume constante','pressao constante','temperatura constante','entalpia constante','valvula expansao',
  'variacao entropia','variacao entalpia','vapor umido','vapor saturado','sistema aberto']);
 function conceitos(frase){
  const termos=palavras(frase);
  for(let i=termos.length-1;i>0;i--){
   const par=termos[i-1]+' '+termos[i];
   if(pares.has(par))termos.push(par)
  }
  return termos
 }
 const porTema=new Map();
 for(const [k,nome] of Object.entries(assuntos))porTema.set(normalizar(nome),k);
 // Sinônimos que designam um tema inteiro.
 for(const [k,texto] of [
  ['S','2 lei'],['S','2a lei'],['S','ii lei'],['E','1 lei'],['E','1a lei'],['E','i lei'],
  ['H','transmissao de calor'],['H','trocas de calor'],['H','troca de calor'],['H','troca termica'],['H','trocas termicas'],['H','transferencia termica'],
  ['U','ar umido'],['U','umidade relativa']
 ])porTema.set(texto,k);
 for(const [ids,grupo,tags] of linhas){
  // Conceitos comuns das leis e disciplinas, sem inferir exergia a partir
  // de toda questão sobre entropia nem o inverso.
  const comuns=Array.from(grupo,k=>({G:'gás',U:'psicrometria',E:'primeira lei balanço energia',S:'segunda lei',
   K:'compressor',B:'termoquímica',H:'transferência calor',R:'refrigeração'})[k]||'').join(' ');
  const termos=new Set(conceitos(normalizar(tags+' '+comuns)));
  for(const id of ids.split(' ')){
   if(indice.has(id)||Array.from(grupo).some(k=>!assuntos[k]))throw Error('Índice de temas inválido em '+id);
   indice.set(id,{grupo,termos})
  }
 }
 const rotulo=id=>assuntos[indice.get(id)?.grupo[0]]||'';
 function filtrar(itens,texto='',tema=''){
  const bruto=normalizar(String(texto??'').replace(/[Δδ∆]\s*([uUhHsS])\b/g,' delta $1 '));
  const consulta=consultaNatural(bruto),opcao=normalizar(tema),alvo=porTema.get(opcao);
  if(opcao&&opcao!=='todos'&&!alvo)return [];
  if(!consulta&&String(texto??'').trim())return [];
  if(!alvo&&!consulta)return itens.slice();
  const assunto=porTema.get(consulta.replace(/ da termodinamica$/,''));
  const ids=[];
  const frase=consulta.replace(/\b(q|av|cr|la) *0*([0-9]{1,2})\b/g,(_,letra,n)=>{
   ids.push(letra.toUpperCase()+n.padStart(2,'0'));return ' '
  }).trim();
  const numero=/^\d{1,2}$/.test(frase)?frase.padStart(2,'0'):'';
  const termos=assunto||numero||frase==='termodinamica'?[]:conceitos(frase);
  if(frase&&!ids.length&&!termos.length&&!assunto&&!numero&&frase!=='termodinamica')return [];
  const exatos=[],parciais=[];
  for(const q of itens){
   if(ids.length&&!ids.includes(q.id)||numero&&q.id.slice(-2)!==numero)continue;
   const dados=indice.get(q.id);
   if(q.reservada){
    // Um título oculto não pode ser descoberto por sucessivos filtros.
    if(!alvo&&!frase&&consulta===bruto&&ids.includes(q.id))exatos.push({q,peso:0});
    continue
   }
   if(alvo&&!dados?.grupo.includes(alvo)||assunto&&!dados?.grupo.includes(assunto))continue;
   let peso=+(dados?.grupo[0]===(alvo||assunto));
   if(!termos.length){
    exatos.push({q,peso});continue
   }
   const nome=normalizar(q.titulo),posto=normalizar(q.posto?.nome);
   const pauta=palavras(nome),local=palavras(posto),tipo=palavras(normalizar(q.tipo));
   const familia=q.id.slice(0,-2).toLowerCase();
   let completo=true,aceito=true;
   for(const [j,t] of termos.entries()){
    if(familia===t)peso+=12;
    else if(pauta.includes(t))peso+=9;
    else if(dados?.termos.has(t))peso+=6;
    else if(local.includes(t))peso+=4;
    else if(tipo.includes(t))peso+=2;
    else if(j===termos.length-1&&t.length>=4&&[...pauta,...local,...tipo,...(dados?.termos||[])].some(p=>p.startsWith(t)))completo=false;
    else {aceito=false;break}
   }
   if(!aceito)continue;
   if((frase==='leis da termodinamica'||frase==='leis')&&dados?.termos.has('terceira'))peso+=20;
   if(nome===frase||nome===bruto)peso+=100;
   if(posto===frase||posto===bruto)peso+=60;
   (completo?exatos:parciais).push({q,peso})
  }
  // Só completar um início de palavra se não houver resultados inteiros.
  return (exatos.length?exatos:parciais).sort((a,b)=>b.peso-a.peso).map(x=>x.q)
 }
 return {temas,filtrar,normalizar,rotulo}
})();
if(typeof module!=='undefined')module.exports=busca49;
