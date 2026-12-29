const fs = require("node:fs");
const vm = require("node:vm");
const assert = require("node:assert/strict");

const source = fs.readFileSync("fonte/modulos/06-listas.js", "utf8");
const sandbox = {};
vm.runInNewContext(source + "\nthis.__parseM3U = parseM3U;", sandbox, { timeout: 5000 });
const parseM3U = sandbox.__parseM3U;

const input = [
  "#EXTM3U",
  '#EXTINF:-1 tvg-id="canal1" tvg-logo="https://img.test/logo.png" group-title="Esportes",Canal Teste',
  "#EXTVLCOPT:http-referrer=https://site.test/",
  "#EXTVLCOPT:http-user-agent=Player Test/1.0",
  "https://stream.test/live.m3u8",
  "# comentário",
  '#EXTINF:-1 group-title="Filmes",Filme Teste',
  "https://stream.test/movie.mp4"
].join("\r\n");

const parsed = parseM3U(input, "unit");
assert.equal(parsed.length, 2, "deve reconhecer dois itens");
assert.equal(parsed[0].name, "Canal Teste");
assert.equal(parsed[0].grupo, "Esportes");
assert.equal(parsed[0].logo, "https://img.test/logo.png");
assert.equal(parsed[0].variants[0].referer, "https://site.test/");
assert.equal(parsed[0].variants[0].userAgent, "Player Test/1.0");
assert.equal(parsed[1].name, "Filme Teste");
assert.equal(parsed[1].grupo, "Filmes");
assert.equal(parseM3U("#EXTM3U\nhttps://stream.test/orfa.m3u8", "empty").length, 0);
assert.equal(parseM3U("", "empty").length, 0);

const count = 12000;
const large = ["#EXTM3U"];
for (let i = 0; i < count; i++) {
  large.push(`#EXTINF:-1 group-title="Teste",Canal ${i}`);
  large.push(`https://stream.test/${i}.m3u8`);
}
const largeParsed = parseM3U(large.join("\n"), "large");
assert.equal(largeParsed.length, count, "deve processar uma lista grande sem perder entradas");
assert.equal(largeParsed[0].id, "ml_large_0");
assert.equal(largeParsed[count - 1].id, "ml_large_" + (count - 1));

console.log("APROVADO: parser M3U (casos básicos, metadados, CRLF e " + count + " entradas)");
