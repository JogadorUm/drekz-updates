const {chromium}=require('playwright');
const http=require('http'),fs=require('fs'),path=require('path');
const png=Buffer.from('iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVR42mNkYPhfDwAChwGA60e6kgAAAABJRU5ErkJggg==','base64');
function srv(){return new Promise(r=>{const s=http.createServer((q,p)=>{let f=path.join('/home/claude/t',decodeURIComponent(q.url.split('?')[0]));if(f.endsWith('/'))f+='index.html';fs.readFile(f,(e,d)=>{if(e){p.writeHead(404);p.end();return}const x=path.extname(f);p.writeHead(200,{'content-type':{'.html':'text/html','.js':'text/javascript','.css':'text/css'}[x]||'application/octet-stream'});p.end(d)})}).listen(0,()=>r(s))})}
const CH=['Globo','SBT','Record','Band','RedeTV','TV Cultura','ESPN','SporTV','CNN Brasil','GloboNews','Cartoon','Discovery'];
const cats=['TV Aberta','TV Aberta','TV Aberta','TV Aberta','TV Aberta','TV Aberta','Esportes','Esportes','Notícias','Notícias','Infantil','Documentários'];
const canais=CH.map((n,i)=>`canal: ${n}\ncategoria: ${cats[i]}\nfonte: https://x.test/${i}.m3u8\n`).join('\n');
const filmes=['Matrix','Interestelar','Vingadores','Coringa','Duna','Gladiador','Titanic','Avatar','Parasita','Oppenheimer','Barbie','Tenet'];
const fichas=filmes.map((t,i)=>`f\t${t}\t${100+i}\t/p${i}.jpg\tAção,Ficção científica`).concat(['s\tBreaking Bad\t900\t/s1.jpg\tDrama,Crime','s\tDark\t901\t/s2.jpg\tMistério']).join('\n');
const tm=(u)=>{
 if(/\/season\/\d/.test(u))return {episodes:[1,2,3,4,5,6].map(n=>({episode_number:n,name:'Episódio '+n+' com título',still_path:'/st.jpg',runtime:47}))};
 if(/\/credits/.test(u))return {cast:['Keanu Reeves','Carrie-Anne Moss','Laurence Fishburne','Hugo Weaving','Joe Pantoliano','Gloria Foster'].map((n,i)=>({name:n,character:'Papel '+i,profile_path:'/pf.jpg'}))};
 if(/\/similar|\/recommendations/.test(u))return {results:[1,2,3,4,5,6,7,8].map(i=>({id:300+i,title:'Parecido '+i,name:'Parecido '+i,poster_path:'/q'+i+'.jpg',vote_average:7.5,release_date:'2020-01-01'}))};
 if(/\/(movie|tv)\/\d+\?/.test(u)){const tv=/\/tv\//.test(u);return {id:1,overview:'Um hacker descobre que a realidade é uma simulação e se une a rebeldes para lutar contra as máquinas que controlam a humanidade.',vote_average:8.2,release_date:'1999-03-31',first_air_date:'2008-01-20',runtime:136,episode_run_time:[47],backdrop_path:'/bg.jpg',poster_path:'/pp.jpg',genres:[{name:'Ação'},{name:'Ficção científica'}],seasons:[{season_number:1,episode_count:6},{season_number:2,episode_count:6}],number_of_seasons:2,production_companies:[]}}
 return {results:[],page:1,total_pages:1};
};
async function abrir(o={}){
 const s=await srv(),port=s.address().port;
 const b=await chromium.launch();
 const ctx=await b.newContext({viewport:o.vp||{width:1920,height:1080},deviceScaleFactor:1,...(o.ctx||{})});
 const page=await ctx.newPage();
 await ctx.addInitScript(o.init||'');
 const erros=[];page.on('pageerror',e=>erros.push(String(e)));
 await ctx.route('**/*',r=>{
  const u=r.request().url();
  if(u.startsWith('http://localhost'))return r.continue();
  if(/v2\/config\.json/.test(u))return r.fulfill({body:JSON.stringify({sync:'https://sync.test',conta_obrig:!!global.OBRIG}),contentType:'application/json'});
  if(/sync\.test\/vinc\/novo/.test(u))return r.fulfill({body:JSON.stringify({ok:true,c:'K7P3QX'}),contentType:'application/json'});
  if(/sync\.test/.test(u))return r.fulfill({body:JSON.stringify({ok:true,st:'espera'}),contentType:'application/json'});
  if(/canais-saimo/.test(u)){return r.fulfill({body:canais,contentType:'text/plain'})}
  if(/filmes-saimo/.test(u)&&/fichas\.txt/.test(u))return r.fulfill({body:fichas,contentType:'text/plain'});
  if(/themoviedb\.org/.test(u))return r.fulfill({body:JSON.stringify(tm(u)),contentType:'application/json'});
  if(/image\.tmdb\.org|\.(png|jpg)(\?|$)/.test(u))return r.fulfill({body:png,contentType:'image/png'});
  r.abort();
 });
 await page.goto(`http://localhost:${port}/index.html${o.q||''}`);
 await page.waitForTimeout(o.espera||2500);
 return {page,b,s,erros,fim:async()=>{await b.close();s.close()}};
}
module.exports={abrir};
