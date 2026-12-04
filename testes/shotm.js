const {abrir}=require('./harness');
(async()=>{const [,,nome,out,arg,acao]=process.argv;
 const t=await abrir({vp:{width:390,height:844},q:'?fill=0&mob=1',espera:5200,ctx:{deviceScaleFactor:2,hasTouch:true,isMobile:true},init:`localStorage.setItem('drekz2_trk_on','false');window.DrekzMob={controle(){},land(){},vol(){return .5},bri(){return .5},setVol(){},setBri(){}}`});
 await t.page.evaluate(([n,a])=>window.__drekz.go(n,a?JSON.parse(a):undefined),[nome,arg||'']);
 await t.page.waitForTimeout(1800);
 if(acao){await t.page.evaluate(acao);await t.page.waitForTimeout(900)}
 await t.page.screenshot({path:out});
 console.log('erros',t.erros);await t.fim()})();
