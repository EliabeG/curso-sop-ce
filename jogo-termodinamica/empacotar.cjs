// Cria um único HTML com os mesmos recursos da pasta, sem depender de um servidor.
const fs=require('node:fs'),path=require('node:path');
const ler=nome=>fs.readFileSync(path.join(__dirname,nome),'utf8');
const css=ler('estilo.css').replace(/url\((vendor\/[^)]+)\)/g,(_,f)=>
 'url(data:font/woff2;base64,'+fs.readFileSync(path.join(__dirname,f)).toString('base64')+')');
const html=ler('index.html')
 .replace('<link rel="stylesheet" href="estilo.css">',()=>'<style>'+css+'</style>')
 .replace(/<script src="([^"]+)"><\/script>/g,(_,f)=>'<script>\n'+ler(f).replace(/<\/script/gi,'<\\/script')+'\n</script>')
 .replace('</head>',()=>'<!--\n'+ler('vendor/three-LICENSE.txt')+'\n'+ler('vendor/barlow-LICENSE.txt')+'\n-->\n</head>');
fs.writeFileSync(path.join(__dirname,'..','Orla-Termica.html'),html);

