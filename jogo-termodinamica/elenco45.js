'use strict';
// Costa Clara. Civis a caminho da praia, do trabalho e da rua de comércio.
// Oito figurinos fixos não avançam o gerador de trânsito e fachadas.
const elenco45=(()=>{
 // Nome, pele, cabelo, parte de cima, parte de baixo, detalhe, altura e largura.
 const modelos=[
  ['Engenheira',0x945032,0x291e21,0xff6b26,0x263a51,0xffdd41,.946,.94],
  ['Pescador',0xb97349,0x423230,0x1b939a,0x334557,0xf9cf67,1.004,1.06],
  ['Estudante',0x854328,0x21191a,0xe95170,0x47698a,0xffaf28,.938,.97],
  ['Guarda-vidas',0x653225,0x1f181a,0xf3362a,0xf24228,0xffd22e,1.029,1.13],
  ['Corredora',0xbb7348,0x392021,0x18c6b4,0x272635,0xc3ec62,.967,.926],
  ['Fotógrafo',0xd18c63,0x74635b,0xfbe9ca,0x287a88,0xbc5833,.976,1.02],
  ['Feirante',0xb16139,0x432729,0x027778,0xe1c5a1,0xf5af32,.925,1.08],
  ['Mecânico',0x985632,0x211a1b,0x285582,0x202e40,0x5cdcd3,.988,1.08]
 ];
 // A travessia mantém nome, escala, roupas, ordem e marca de cada papel.
 // O relógio da faixa continua controlando olhar, pressa e deslocamento.
 function criar(i){
  const id=i%modelos.length,[nome,pele,cabelo,blusa,calca,detalhe,altura,largura]=modelos[id];
  const c=pessoas58.criar({id,j:i,pai:scene,permiteChuva:true,
    cores:[pele,cabelo,blusa,calca,detalhe]});
  c.root.name='Costa Clara · '+nome;
  c.root.scale.set(largura,altura,1);
  return c
 }
 return {criar}
})();
