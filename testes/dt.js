const {abrir}=require('./harness');
(async()=>{
 const prog={"s_Breaking Bad":{title:"Breaking Bad",poster:"https://image.tmdb.org/t/p/w342/s1.jpg",serie:true,s:1,e:3,t:1200,d:2800,updatedAt:Date.now(),tmdb:900,letra:"B"},"f_Matrix":{title:"Matrix",poster:"https://image.tmdb.org/t/p/w342/p0.jpg",serie:false,t:1800,d:8160,updatedAt:Date.now()-1000,tmdb:100,letra:"M"}};
 const t=await abrir({espera:5200,init:`localStorage.setItem('drekz2_trk_on','false');localStorage.setItem('drekz2_prog',JSON.stringify(${JSON.stringify(prog)}))`});
 const p=t.page;
 await p.evaluate(()=>window.__drekz.go('inicio'));await p.waitForTimeout(2500);await p.screenshot({path:'h1.png'});
 await p.evaluate(()=>window.__drekz.go('detalhe',{id:'f_Matrix',title:'Matrix',serie:false,tmdb:100,poster:'https://image.tmdb.org/t/p/w342/p0.jpg',genres:['Ação'],letra:'M'}));await p.waitForTimeout(2500);await p.screenshot({path:'d1.png'});
 await p.evaluate(()=>window.__drekz.go('detalhe',{id:'s_Breaking Bad',title:'Breaking Bad',serie:true,tmdb:900,poster:'https://image.tmdb.org/t/p/w342/s1.jpg',genres:['Drama'],letra:'B'}));await p.waitForTimeout(3000);await p.screenshot({path:'d2.png'});
 for(let i=0;i<4;i++){await p.keyboard.press('ArrowDown');await p.waitForTimeout(150)}await p.waitForTimeout(500);await p.screenshot({path:'d3.png'});
 console.log(t.erros);await t.fim()})();
