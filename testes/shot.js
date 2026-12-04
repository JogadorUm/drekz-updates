const {abrir}=require('./harness');
// uso: node shot.js nome arquivo [arg-json] [acoes-js]
(async()=>{const [,,nome,out,arg,acao]=process.argv;
 const t=await abrir({espera:5200,init:`localStorage.setItem('drekz2_trk_on','false')`});
 await t.page.evaluate(([n,a])=>window.__drekz.go(n,a?JSON.parse(a):undefined),[nome,arg||'']);
 await t.page.waitForTimeout(1800);
 if(acao){await t.page.evaluate(acao);await t.page.waitForTimeout(900)}
 await t.page.screenshot({path:out});
 console.log('erros',t.erros);await t.fim()})();
