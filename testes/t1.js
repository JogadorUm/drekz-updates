const {abrir}=require('./harness');
(async()=>{const t=await abrir({espera:5500});
 await t.page.evaluate(()=>window.__drekz.go('filmes'));await t.page.waitForTimeout(1500);
 await t.page.screenshot({path:'/home/claude/t/s_ini.png'});
 console.log(t.erros);await t.fim()})();
