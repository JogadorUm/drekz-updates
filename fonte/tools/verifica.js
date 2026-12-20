// Verificação antes de lançar: se algo der erro, o lançamento é cancelado.
// Uso: node fonte/tools/verifica.js   (código de saída 1 = reprovado)
const {chromium}=require('playwright');
const fs=require('fs'),cp=require('child_process');
const MOB=process.env.MOB||'/home/claude/drekz-connect/app/src/main/assets/mobile.html';
let falhas=[];setTimeout(()=>{console.log('REPROVADO (tempo esgotado)');process.exit(1)},280000);
const falha=(m)=>{falhas.push(m);console.log('FALHA:',m)};
(async()=>{
 // 1) sintaxe do núcleo
 try{cp.execSync('node --check v2/drekz2.js',{cwd:__dirname+'/../..'})}catch(e){falha('v2/drekz2.js com erro de sintaxe')}
 // 1b) config.xml da Samsung precisa ser XML valido
 try{cp.execSync('python3 -c "import xml.dom.minidom as m;d=m.parse(\'fonte/samsung/config.xml\');assert d.documentElement.getAttribute(\'version\')"',{cwd:__dirname+'/../..'})}catch(e){falha('fonte/samsung/config.xml invalido')}
 // 2) Controle: carrega nos dois modos e clica em todas as abas, sem erro de script
 const b=await chromium.launch();
 for(const q of ['?emb=1','']){
  const p=await b.newPage({viewport:{width:390,height:844}});
  const er=[];p.on('pageerror',e=>er.push(String(e)));
  await p.goto('file://'+MOB+q);await p.waitForTimeout(700);
  for(const t of ['ctl','can','txt','tvs']){
   const bt=await p.$((q?'#ebar ':'')+'[data-t="'+t+'"]');
   if(bt){await bt.click().catch(()=>{});await p.waitForTimeout(150)}
  }
  if(q&&!(await p.evaluate(()=>document.documentElement.classList.contains('emb'))))falha('Controle embutido não iniciou (classe emb ausente)');
  if(er.length)falha('Controle'+(q||' (avulso)')+': '+er.join(' | '));
  await p.close();
 }
 await b.close();
 // 3) núcleo no harness (TV + celular): sem erro de página
 if(fs.existsSync('/home/claude/t/harness.js')){
  fs.copyFileSync('v2/drekz2.js','/home/claude/t/drekz-tv.js');
  const {abrir}=require('/home/claude/t/harness');
  const init="localStorage.setItem('drekz2_trk_on','false');localStorage.setItem('drekz2_perfis',JSON.stringify({lista:[{id:'1',n:'Teste',av:1,r:'L',l:0}],pin:'',t:1}));localStorage.setItem('drekz2_pid','1');sessionStorage.setItem('drekz2_pk','1');";
  for(const [nome,vp,mob] of [['TV',{width:1920,height:1080},''],['celular',{width:390,height:844},'window.DrekzMob=1;']]){
   const t=await abrir({vp,espera:4000,init:init+mob});
   for(const tela of ['inicio','tv','filmes','series','biblioteca','minhalista','historico','busca','perfil','ajustes','controle']){
    await t.page.evaluate(n=>{try{window.__drekz.go(n)}catch(e){}},tela);await t.page.waitForTimeout(500);
   }
   const n=await t.page.evaluate(()=>document.querySelectorAll('.nb').length);
   if(!n)falha(nome+': menu não apareceu');
   if(t.erros.length)falha(nome+': '+t.erros.slice(0,3).join(' | '));
   await t.fim();
  }
 }else console.log('(harness do núcleo ausente: etapa 3 pulada)');
 console.log(falhas.length?'REPROVADO':'APROVADO');process.exit(falhas.length?1:0);
})();
