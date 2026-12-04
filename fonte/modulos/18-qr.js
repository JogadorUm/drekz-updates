  // src/qr.js
  var TAB = [null, [26, 10, 1], [44, 16, 1], [70, 26, 1], [100, 18, 2], [134, 24, 2], [172, 16, 4]];
  var ALIN = [null, [], [6, 18], [6, 22], [6, 26], [6, 30], [6, 34]];
  var EXP = new Array(512);
  var LOG = new Array(256);
  (function() {
    let x = 1;
    for (let i = 0; i < 255; i++) {
      EXP[i] = x;
      LOG[x] = i;
      x <<= 1;
      if (x & 256) x ^= 285;
    }
    for (let i = 255; i < 512; i++) EXP[i] = EXP[i - 255];
  })();
  var mul = (a, b) => a === 0 || b === 0 ? 0 : EXP[LOG[a] + LOG[b]];
  function rs(data, n) {
    let g = [1];
    for (let i = 0; i < n; i++) {
      const ng = new Array(g.length + 1).fill(0);
      for (let j = 0; j < g.length; j++) {
        ng[j] ^= g[j];
        ng[j + 1] ^= mul(g[j], EXP[i]);
      }
      g = ng;
    }
    const r = new Array(n).fill(0);
    for (const d of data) {
      const f = d ^ r[0];
      r.shift();
      r.push(0);
      for (let i = 0; i < n; i++) r[i] ^= mul(g[i + 1], f);
    }
    return r;
  }
  function codewords(bytes, v) {
    const [tot, ec, nb] = TAB[v], dcw = tot - ec * nb, bits = [];
    const put = (val, len) => {
      for (let i = len - 1; i >= 0; i--) bits.push(val >>> i & 1);
    };
    put(4, 4);
    put(bytes.length, 8);
    bytes.forEach((b) => put(b, 8));
    for (let i = 0; i < 4 && bits.length < dcw * 8; i++) bits.push(0);
    while (bits.length % 8) bits.push(0);
    const d = [];
    for (let i = 0; i < bits.length; i += 8) {
      let x = 0;
      for (let j = 0; j < 8; j++) x = x << 1 | bits[i + j];
      d.push(x);
    }
    for (let p = 0; d.length < dcw; p ^= 1) d.push(p ? 17 : 236);
    const per = dcw / nb, blocks = [], ecs = [];
    for (let i = 0; i < nb; i++) {
      const b = d.slice(i * per, (i + 1) * per);
      blocks.push(b);
      ecs.push(rs(b, ec));
    }
    const out = [];
    for (let i = 0; i < per; i++) for (let b = 0; b < nb; b++) out.push(blocks[b][i]);
    for (let i = 0; i < ec; i++) for (let b = 0; b < nb; b++) out.push(ecs[b][i]);
    return out;
  }
  function utf8(s) {
    return Array.from(unescape(encodeURIComponent(s)), (c) => c.charCodeAt(0));
  }
  function qrMatrix(text) {
    const bytes = utf8(text), cap = [0, 14, 26, 42, 62, 84, 106];
    let v = 1;
    while (v <= 6 && bytes.length > cap[v]) v++;
    if (v > 6) throw new Error("QR: texto longo demais");
    const size = 17 + 4 * v, cw = codewords(bytes, v);
    const M2 = [], F = [];
    for (let i = 0; i < size; i++) {
      M2.push(new Array(size).fill(false));
      F.push(new Array(size).fill(false));
    }
    const setF = (x, y, d) => {
      if (x >= 0 && y >= 0 && x < size && y < size) {
        M2[y][x] = d;
        F[y][x] = true;
      }
    };
    for (let i = 0; i < size; i++) {
      setF(6, i, i % 2 === 0);
      setF(i, 6, i % 2 === 0);
    }
    const finder = (cx, cy) => {
      for (let dy = -4; dy <= 4; dy++) for (let dx = -4; dx <= 4; dx++) {
        const d = Math.max(Math.abs(dx), Math.abs(dy));
        setF(cx + dx, cy + dy, d !== 2 && d !== 4);
      }
    };
    finder(3, 3);
    finder(size - 4, 3);
    finder(3, size - 4);
    const al = ALIN[v];
    for (let i = 0; i < al.length; i++) for (let j = 0; j < al.length; j++) {
      if (i === 0 && j === 0 || i === 0 && j === al.length - 1 || i === al.length - 1 && j === 0) continue;
      for (let dy = -2; dy <= 2; dy++) for (let dx = -2; dx <= 2; dx++) setF(al[i] + dx, al[j] + dy, Math.max(Math.abs(dx), Math.abs(dy)) !== 1);
    }
    const formato = (mask) => {
      const data = mask;
      let rem = data;
      for (let i = 0; i < 10; i++) rem = rem << 1 ^ (rem >>> 9) * 1335;
      const bits = (data << 10 | rem) ^ 21522, bit = (i) => (bits >>> i & 1) !== 0;
      for (let i = 0; i <= 5; i++) setF(8, i, bit(i));
      setF(8, 7, bit(6));
      setF(8, 8, bit(7));
      setF(7, 8, bit(8));
      for (let i = 9; i < 15; i++) setF(14 - i, 8, bit(i));
      for (let i = 0; i < 8; i++) setF(size - 1 - i, 8, bit(i));
      for (let i = 8; i < 15; i++) setF(8, size - 15 + i, bit(i));
      setF(8, size - 8, true);
    };
    formato(0);
    let k = 0;
    for (let right = size - 1; right >= 1; right -= 2) {
      if (right === 6) right = 5;
      for (let vert = 0; vert < size; vert++) for (let j = 0; j < 2; j++) {
        const x = right - j, up = (right + 1 & 2) === 0, y = up ? size - 1 - vert : vert;
        if (!F[y][x] && k < cw.length * 8) {
          M2[y][x] = (cw[k >>> 3] >>> 7 - (k & 7) & 1) !== 0;
          k++;
        }
      }
    }
    const cond = [
      (x, y) => (x + y) % 2 === 0,
      (x, y) => y % 2 === 0,
      (x) => x % 3 === 0,
      (x, y) => (x + y) % 3 === 0,
      (x, y) => (Math.floor(x / 3) + Math.floor(y / 2)) % 2 === 0,
      (x, y) => x * y % 2 + x * y % 3 === 0,
      (x, y) => (x * y % 2 + x * y % 3) % 2 === 0,
      (x, y) => ((x + y) % 2 + x * y % 3) % 2 === 0
    ];
    const aplica = (m) => {
      for (let y = 0; y < size; y++) for (let x = 0; x < size; x++) if (!F[y][x] && cond[m](x, y)) M2[y][x] = !M2[y][x];
    };
    const penal = () => {
      let p = 0, claros = 0;
      const linha2 = (get2) => {
        for (let a = 0; a < size; a++) {
          let run = 1, s = "";
          for (let b = 0; b < size; b++) {
            const c = get2(a, b);
            s += c ? "1" : "0";
            if (b > 0) {
              if (c === get2(a, b - 1)) {
                run++;
                if (run === 5) p += 3;
                else if (run > 5) p++;
              } else run = 1;
            }
          }
          for (let i = 0; i + 11 <= size; i++) {
            const w = s.substr(i, 11);
            if (w === "10111010000" || w === "00001011101") p += 40;
          }
        }
      };
      linha2((a, b) => M2[a][b]);
      linha2((a, b) => M2[b][a]);
      for (let y = 0; y < size - 1; y++) for (let x = 0; x < size - 1; x++) {
        const c = M2[y][x];
        if (c === M2[y][x + 1] && c === M2[y + 1][x] && c === M2[y + 1][x + 1]) p += 3;
      }
      for (let y = 0; y < size; y++) for (let x = 0; x < size; x++) if (M2[y][x]) claros++;
      p += Math.floor(Math.abs(claros * 20 - size * size * 10) / (size * size)) * 10;
      return p;
    };
    let melhor = 0, pm = 1e9;
    for (let m = 0; m < 8; m++) {
      aplica(m);
      formato(m);
      const p = penal();
      if (p < pm) {
        pm = p;
        melhor = m;
      }
      aplica(m);
    }
    aplica(melhor);
    formato(melhor);
    return M2;
  }
  function qrCanvas(text, px) {
    const m = qrMatrix(text), n = m.length + 8, s = Math.max(2, Math.floor((px || 320) / n)), c = document.createElement("canvas");
    c.width = c.height = n * s;
    const g = c.getContext("2d");
    g.fillStyle = "#fff";
    g.fillRect(0, 0, c.width, c.height);
    g.fillStyle = "#000";
    for (let y = 0; y < m.length; y++) for (let x = 0; x < m.length; x++) if (m[y][x]) g.fillRect((x + 4) * s, (y + 4) * s, s, s);
    return c;
  }
