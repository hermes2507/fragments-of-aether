#!/usr/bin/env node
/* The Fragments of Aether — end-to-end test suite.
   Drives headless Google Chrome over the DevTools protocol (no npm dependencies; Node ≥ 22 for WebSocket).

   Usage:  node tests/run.mjs                     (serves the project itself on a free port)
           node tests/run.mjs [--url http://127.0.0.1:8000] [--shots DIR] [--quick]   (--url tests an already-running server)

   Suites: engines (solver/par maths) · input (mouse, drag, keyboard) · flow (27 levels, unlocks, epilogue)
           · music (phases, levels, soak) · assets (fonts, images) · screenshots */
import { spawn } from "node:child_process";
import fs from "node:fs";
import os from "node:os";
import path from "node:path";

const args = Object.fromEntries(process.argv.slice(2).map((a, i, all) => a.startsWith("--") ? [a.slice(2), all[i + 1] && !all[i + 1].startsWith("--") ? all[i + 1] : true] : []).filter((x) => x.length));

/* Without --url, serve the project root ourselves on a free port for the duration of the run. */
let server = null, BASE;
if (args.url) BASE = String(args.url).replace(/\/$/, "");
else {
  const http = await import("node:http");
  const ROOT = path.resolve(path.dirname(decodeURIComponent(new URL(import.meta.url).pathname)), "..");
  const TYPES = { ".html": "text/html", ".js": "text/javascript", ".mjs": "text/javascript", ".css": "text/css", ".json": "application/json", ".jpg": "image/jpeg", ".png": "image/png", ".svg": "image/svg+xml", ".woff2": "font/woff2", ".woff": "font/woff", ".ttf": "font/ttf" };
  server = http.createServer((req, res) => {
    const p = path.join(ROOT, decodeURIComponent(new URL(req.url, "http://x").pathname));
    if (!p.startsWith(ROOT)) { res.writeHead(403).end(); return; }
    fs.readFile(fs.existsSync(p) && fs.statSync(p).isDirectory() ? path.join(p, "index.html") : p, (err, data) => {
      if (err) { res.writeHead(404).end(); return; }
      res.writeHead(200, { "content-type": TYPES[path.extname(p)] || "application/octet-stream" }).end(data);
    });
  });
  await new Promise((r) => server.listen(0, "127.0.0.1", r));
  BASE = `http://127.0.0.1:${server.address().port}`;
  console.log("serving project at " + BASE);
}
const SHOTS = args.shots || path.join(os.tmpdir(), "vos-shots");
const QUICK = !!args.quick;
const CHROME = process.env.CHROME || ["/Applications/Google Chrome.app/Contents/MacOS/Google Chrome", "/usr/bin/google-chrome", "/usr/bin/chromium"].find((p) => fs.existsSync(p));
fs.mkdirSync(SHOTS, { recursive: true });

/* ---------------- tiny CDP driver ---------------- */
const port = 9400 + Math.floor(Math.random() * 400);
const prof = fs.mkdtempSync(path.join(os.tmpdir(), "vos-prof-"));
const chrome = spawn(CHROME, [`--remote-debugging-port=${port}`, `--user-data-dir=${prof}`, "--headless=new", "--window-size=1400,900", "--autoplay-policy=no-user-gesture-required", ...(process.env.CI ? ["--no-sandbox"] : []), "about:blank"], { stdio: "ignore" });
let ws, seq = 0; const pend = new Map(), errors = [];
for (let i = 0; i < 60 && !ws; i++) {
  try { const t = (await (await fetch(`http://127.0.0.1:${port}/json`)).json()).find((x) => x.type === "page"); if (t) ws = new WebSocket(t.webSocketDebuggerUrl); } catch { /* not up yet */ }
  if (!ws) await new Promise((r) => setTimeout(r, 200));
}
await new Promise((r) => (ws.onopen = r));
ws.onmessage = (m) => {
  const d = JSON.parse(m.data);
  if (d.id && pend.has(d.id)) { pend.get(d.id)(d); pend.delete(d.id); }
  if (d.method === "Runtime.exceptionThrown") errors.push(d.params.exceptionDetails.exception?.description || d.params.exceptionDetails.text);
  if (d.method === "Runtime.consoleAPICalled" && d.params.type === "error") errors.push("console.error: " + d.params.args.map((a) => a.value ?? a.description).join(" "));
  if (d.method === "Network.loadingFailed" && !/favicon/.test(d.params.errorText)) errors.push("network: " + d.params.errorText);
};
const send = (method, params = {}) => new Promise((res, rej) => { const id = ++seq; pend.set(id, res); ws.send(JSON.stringify({ id, method, params })); setTimeout(() => rej(new Error("CDP timeout: " + method)), 20000); });
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
async function ev(expr) {
  const r = await send("Runtime.evaluate", { expression: expr, awaitPromise: true, returnByValue: true });
  if (r.result?.exceptionDetails) throw new Error("eval: " + (r.result.exceptionDetails.exception?.description || r.result.exceptionDetails.text));
  return r.result?.result?.value;
}
async function click(x, y, button = "left") { for (const type of ["mousePressed", "mouseReleased"]) await send("Input.dispatchMouseEvent", { type, x, y, button, clickCount: 1 }); }
async function drag(x0, y0, x1, y1, midCheck) {
  await send("Input.dispatchMouseEvent", { type: "mousePressed", x: x0, y: y0, button: "left", clickCount: 1 });
  let mid;
  for (let i = 1; i <= 10; i++) {
    await send("Input.dispatchMouseEvent", { type: "mouseMoved", x: x0 + ((x1 - x0) * i) / 10, y: y0 + ((y1 - y0) * i) / 10, button: "left", buttons: 1 });
    await sleep(25);
    if (i === 6 && midCheck) mid = await midCheck();
  }
  await send("Input.dispatchMouseEvent", { type: "mouseReleased", x: x1, y: y1, button: "left", clickCount: 1 });
  return mid;
}
const key = (k, shift = false) => ev(`window.dispatchEvent(new KeyboardEvent('keydown',{key:${JSON.stringify(k)},shiftKey:${shift},bubbles:true}))`);
async function shot(name, w = 1400, h = 900) {
  await send("Emulation.setDeviceMetricsOverride", { width: w, height: h, deviceScaleFactor: 1, mobile: w < 600 }); await sleep(450);
  const r = await send("Page.captureScreenshot", { format: "png" }); fs.writeFileSync(path.join(SHOTS, name + ".png"), Buffer.from(r.result.data, "base64"));
}
async function open(q = "?debug") { await send("Page.navigate", { url: `${BASE}/index.html${q}` }); await sleep(1300); }
await send("Runtime.enable"); await send("Page.enable"); await send("Network.enable");

/* ---------------- assertions ---------------- */
let pass = 0, fail = 0; const failures = [];
function ok(cond, name, detail = "") { if (cond) { pass++; console.log("  ✓ " + name + (detail ? `  (${detail})` : "")); } else { fail++; failures.push(name + (detail ? ` — ${detail}` : "")); console.log("  ✗ " + name + (detail ? `  (${detail})` : "")); } }
const suite = (n) => console.log("\n▶ " + n);
const board = () => ev(`(()=>{const e=document.querySelector('#board-host .board');const r=e.getBoundingClientRect();return [r.left,r.top,r.width]})()`);
const G = (expr) => ev(`(()=>{const g=__vos.game;return ${expr}})()`);

try {
  await open();
  await ev(`localStorage.clear()`); await open();
  await ev(`__vos.save().unlockAll=true; __vos.save().seenPrologue=true`);

  /* ======== engines: solver and par maths ======== */
  suite("engines — solvers, optimum and par");
  // Flip: GF(2) optimum equals brute force on 3×3 for random states
  const flipOk = await ev(`(()=>{const F=Puzzles._Flip;let bad=0;for(let t=0;t<40;t++){const st=Array.from({length:9},()=>Math.random()<.5?1:0);
     let best=Infinity;for(let m=0;m<512;m++){const s=st.slice();for(let p=0;p<9;p++)if(m>>p&1){const r=p/3|0,c=p%3;[[0,0],[1,0],[-1,0],[0,1],[0,-1]].forEach(([a,b])=>{const rr=r+a,cc=c+b;if(rr>=0&&cc>=0&&rr<3&&cc<3)s[rr*3+cc]^=1})}
     if(s.every(v=>!v))best=Math.min(best,m.toString(2).split('1').length-1)} if(F.minPresses(3,st)!==best)bad++} return bad})()`);
  ok(flipOk === 0, "Mirror Veil optimum = brute force on 40 random 3×3 states");
  const flip4 = await ev(`(()=>{const F=Puzzles._Flip;let bad=0;for(let t=0;t<25;t++){const n=4,N=16,st=new Array(N).fill(0),picks=[];for(let i=0;i<5;i++){const p=Math.random()*N|0;picks.push(p);const r=p/n|0,c=p%n;[[0,0],[1,0],[-1,0],[0,1],[0,-1]].forEach(([a,b])=>{const rr=r+a,cc=c+b;if(rr>=0&&cc>=0&&rr<n&&cc<n)st[rr*n+cc]^=1})}
     const o=F.minPresses(n,st);if(!(o<=5&&o>=0))bad++}return bad})()`);
  ok(flip4 === 0, "Mirror Veil 4×4 optimum ≤ number of scramble presses (25 runs)");

  // Per-engine: optimal solution actually solves in exactly `optimal` moves
  const levelsByType = await ev(`(()=>{const m={};REALMS.forEach((r,ri)=>r.levels.forEach((l,li)=>{(m[l.type]=m[l.type]||[]).push([ri,li])}));return m})()`);
  const runs = QUICK ? 3 : 8;
  for (const [type, list] of Object.entries(levelsByType)) {
    let notSolved = 0, parOk = 0, exact = 0, exactTried = 0;
    for (let i = 0; i < runs; i++) {
      const [ri, li] = list[i % list.length];
      await ev(`__vos.play(${ri},${li})`); await sleep(60);
      if (!(await G("g.isSolved()"))) notSolved++;
      if (await G("g.par>=1 && Number.isFinite(g.par)")) parOk++;
      // apply the engine's own optimal solution and verify it solves in `optimal` moves
      const res = await G(`(()=>{const mod=(a,n)=>((a%n)+n)%n;
        if(g.rot&&!g.arr){ let c=0; g.rot.forEach((r,i)=>{const k=Math.min(r,4-r);c+=k;g.rot[i]=0}); return [c===g.optimal, g.isSolved()]; }
        if(g.arr&&g.rot&&g.sel!==undefined){ let c=0; const A=g.arr; for(let p=0;p<A.length;p++){while(A[p]!==p){const q=A[p];[A[p],A[q]]=[A[q],A[p]];c++}} g.rot.forEach((r,h)=>{c+=mod(4-r,4);g.rot[h]=0}); return [c===g.optimal, g.isSolved()]; }
        if(g.off){ const S=g.steps; let c=0; const x=[0]; for(let i=1;i<=g.L;i++){x[i]=g.linked?(i===1?-g.off[1]:x[i-1]-g.off[i]):-g.off[i]} for(let i=1;i<=g.L;i++){const v=mod(x[i],S),k=v<=S-v?v:-(S-v); for(let j=0;j<Math.abs(k);j++)g.turnRing(i,Math.sign(k)); c+=Math.abs(k)} return [c===g.optimal, g.isSolved()]; }
        return null })()`);
      if (res) { exactTried++; if (res[0] && res[1]) exact++; }
    }
    ok(notSolved === runs, `${type}: never starts solved`, `${notSolved}/${runs}`);
    ok(parOk === runs, `${type}: par is a finite positive number`);
    if (exactTried) ok(exact === exactTried, `${type}: computed optimum is achievable and solves the puzzle`, `${exact}/${exactTried}`);
  }

  /* ======== input: mouse, drag, keyboard ======== */
  suite("input — mouse, drag, keyboard");
  // Turn: every click registers, including rapid edge clicks during the rotation animation (regression)
  await ev(`__vos.play(0,3)`); await sleep(500);
  let b = await board();
  const pts = [[.05, .05], [.95, .05], [.05, .95], [.95, .95], [.5, .5], [.12, .88], [.88, .12], [.5, .02]];
  for (const [fx, fy] of pts) { await click(b[0] + b[2] * fx, b[1] + b[2] * fy); await sleep(60); }
  ok(+(await ev(`document.querySelector('#moves').textContent`)) === pts.length, "Turning Tiles: 8 rapid clicks incl. edges all register", `moves=${await ev(`document.querySelector('#moves').textContent`)}`);

  // Shift: drag shows a wrap ghost mid-drag and commits the shift
  await ev(`__vos.play(1,0)`); await sleep(500); b = await board();
  const before = await G("g.arr.slice(0,4).join()");
  const ghosts = await drag(b[0] + b[2] * .9, b[1] + b[2] * .1, b[0] + b[2] * 1.15, b[1] + b[2] * .1, () => ev(`document.querySelectorAll('.tile.ghost:not([style*="display: none"])').length`));
  await sleep(300);
  const after = await G("g.arr.slice(0,4).join()");
  ok(ghosts >= 1, "Tides: wrap ghost visible on the opposite edge mid-drag", `ghosts=${ghosts}`);
  ok(before !== after && (await ev(`document.querySelectorAll('.tile.ghost').length`)) === 0, "Tides: drag commits a shift and ghosts are cleaned up");

  // Keyboard for every type
  const kb = [
    ["slide", 0, 0, async () => { for (const k of ["ArrowLeft", "ArrowUp", "ArrowRight", "ArrowDown"]) { await key(k); if ((await G("g.moves")) > 0) return true; } return false; }], // a gap in a corner blocks two arrows
    ["swap", 0, 1, async () => {
      // locked shards (already home) ignore selection by design, so walk the cursor to unlocked ones
      const free = await G("g.arr.map((h,p)=>g.isLocked(h)?-1:p).filter(p=>p>=0)");
      for (let i = 0; i < free[0]; i++) await key("ArrowRight");
      await key("Enter");
      for (let i = free[0]; i < free[1]; i++) await key("ArrowRight");
      await key("Enter");
      return (await G("g.moves")) === 1;
    }],
    ["turn", 0, 3, async () => { const r = await G("g.rot[1]"); await key("ArrowRight"); await key("Enter"); return (await G("g.rot[1]")) === (r + 1) % 4; }],
    ["shift", 1, 0, async () => { const r = await G("g.arr.slice(0,4).join()"); await key("ArrowRight", true); return (await G("g.arr.slice(0,4).join()")) !== r; }],
    ["flip", 1, 2, async () => { const s = await G("g.st.join()"); await key("Enter"); return (await G("g.st.join()")) !== s; }],
    ["whirl", 1, 1, async () => { const a = await G("g.arr.join()"); await key("ArrowDown"); await key("Enter", true); return (await G("g.arr.join()")) !== a; }],
    ["rings", 0, 2, async () => { const o = await G("g.off.join()"); await key("ArrowDown"); await key("ArrowRight"); return (await G("g.off.join()")) !== o; }],
    ["ziggurat", 2, 0, async () => { const o = await G("g.off.join()"); await key("ArrowLeft"); return (await G("g.off.join()")) !== o; }],
    ["swapturn", 6, 1, async () => { const r = await G("g.rot.join()"); await key("r"); return (await G("g.rot.join()")) !== r || (await G("g.moves")) === 0; }],
  ];
  for (const [type, ri, li, fn] of kb) {
    await ev(`__vos.play(${ri},${li})`); await sleep(300);
    let res = false; try { res = await fn(); } catch (e) { res = false; }
    ok(res, `keyboard: ${type}`);
  }
  ok(await ev(`(()=>{document.querySelector('#modal').className='modal open';const m=__vos.game.moves;window.dispatchEvent(new KeyboardEvent('keydown',{key:'Enter'}));const r=__vos.game.moves===m;document.querySelector('#modal').className='modal';return r})()`), "keyboard ignored while a modal is open");

  /* ======== flow ======== */
  suite("flow — campaign, unlocks, epilogue");
  await ev(`localStorage.clear()`); await open();
  const lock = await ev(`(()=>{__vos.renderAtlas();return [...document.querySelectorAll('#atlas-svg .node.locked')].length})()`);
  ok(lock === 5, "fresh save: 5 of 6 outer realms sealed", `locked=${lock}`);
  await ev(`__vos.save().unlockAll=true`);
  const n = await ev(`REALMS.reduce((a,r)=>a+r.levels.length,0)`);
  let won = 0, phases = new Set(), badPar = 0;
  for (let ri = 0; ri < 7; ri++) {
    const L = await ev(`REALMS[${ri}].levels.length`);
    for (let li = 0; li < L; li++) {
      await ev(`document.querySelector('#modal').className='modal'; __vos.play(${ri},${li})`); await sleep(150);
      phases.add(`${await ev("Music.phase||'-'")}`);
      const hudPar = await ev(`+document.querySelector('#par').textContent`); if (hudPar !== (await G("g.par"))) badPar++;
      await G(`(()=>{if(g.arr)g.arr=g.arr.map((_,i)=>i);if(g.rot)g.rot=g.rot.map(()=>0);if(g.st)g.st=g.st.map(()=>0);if(g.off)g.off=g.off.map(()=>0);g.render&&g.render();g.checkWin()})()`);
      await sleep(800);
      if (await ev(`document.querySelector('#modal').classList.contains('win')`)) won++;
    }
  }
  ok(won === n, `all ${n} seals reach the victory screen`, `${won}/${n}`);
  ok(badPar === 0, "HUD par matches the engine's par for every seal");
  await ev(`document.querySelector('#modal-card [data-act=next]').click()`); await sleep(500);
  ok((await ev(`document.querySelector('#story-card h2').textContent`)) === "The Sky Made Whole", "finale leads to the epilogue");
  const stars = await ev(`Object.values(__vos.save().levels).every(v=>v.stars>=1&&v.stars<=3)`);
  ok(stars, "every saved result has 1–3 stars");

  /* ======== music ======== */
  suite("music — phases, levels, stability");
  await open(); await ev(`Music.unlock(); __vos.save().unlockAll=true`); await sleep(300);
  const scene = async (fn) => { await ev(fn); await sleep(400); return ev(`[Music.playing, Music.phase]`); };
  ok((await scene(`__vos.renderAtlas()`)).join() === "cosmos,map", "atlas → cosmos / map");
  ok((await scene(`__vos.renderRealm(2)`)).join() === "maya,city", "realm chart → realm / city");
  ok((await scene(`__vos.play(2,0)`)).join() === "maya,puzzle", "ordinary seal → realm / puzzle");
  ok((await scene(`__vos.play(2,3)`)).join() === "maya,challenge", "last seal of a realm → realm / challenge");
  ok((await scene(`__vos.play(6,0)`)).join() === "elpis,challenge", "finale seals → elpis / challenge");
  ok((await scene(`document.querySelector('#btn-prologue')?.click()`))[1] === "story", "prologue → story phase");
  ok((await scene(`Music.setScene('kemet','story')`)).join() === "kemet,story", "realm story → realm / story");
  await ev(`(()=>{const ac=Music.ctx();const an=ac.createAnalyser();an.fftSize=2048;Music._master().connect(an);window.__meter=()=>{const b=new Float32Array(an.fftSize);an.getFloatTimeDomainData(b);let s=0,p=0,nan=0;for(const v of b){if(v!==v)nan++;s+=v*v;p=Math.max(p,Math.abs(v))}return [Math.sqrt(s/b.length),p,nan]};
    window.__lag=[];let last=performance.now();setInterval(()=>{const n=performance.now();__lag.push(n-last-50);last=n},50)})()`);
  const themes = await ev(`Music.themes`);
  const table = [];
  for (const th of themes) for (const ph of th === "cosmos" ? ["map", "challenge", "story"] : ["city", "puzzle", "challenge", "story"]) {
    await ev(`Music.setScene('${th}','${ph}'); __lag.length=0`); await sleep(QUICK ? 2500 : 5000);
    const s = []; for (let i = 0; i < 20; i++) { s.push(await ev(`__meter()`)); await sleep(100); }
    const rms = s.reduce((a, x) => a + x[0], 0) / s.length, peak = Math.max(...s.map((x) => x[1])), nan = s.reduce((a, x) => a + x[2], 0);
    const lag = +(await ev(`Math.max(0,...__lag)`)).toFixed(0);
    table.push({ theme: th, phase: ph, rms: +rms.toFixed(4), peak: +peak.toFixed(3), lagMs: lag });
    ok(nan === 0 && peak < 0.9 && rms > 0.004 && rms < 0.12 && lag < 60, `level ${th}/${ph}`, `rms ${rms.toFixed(3)} peak ${peak.toFixed(2)} lag ${lag}ms`);
  }
  fs.writeFileSync(path.join(SHOTS, "music-levels.json"), JSON.stringify(table, null, 1));
  // stinger and sfx produce sound in every theme
  let sfxOk = 0;
  for (const th of themes) {
    await ev(`Music.setEnabled(false)`); await sleep(1200);
    await ev(`Music.setScene('${th}','puzzle'); Music.sfx('tick'); Music.sfx('open')`); await sleep(120);
    // sfx bypasses master; check it doesn't throw and music stays silent
    const m = await ev(`__meter()[1]`); if (m < 0.01) sfxOk++;
    await ev(`Music.setEnabled(true)`);
  }
  ok(sfxOk === themes.length, "music off: sfx still callable, music bus silent", `${sfxOk}/${themes.length}`);
  for (const th of themes) { await ev(`Music.setScene('${th}','city')`); await sleep(1500); await ev(`Music.stinger()`); await sleep(200); }
  ok(true, "stinger plays in every theme without errors");

  /* ======== words ======== */
  suite("words — flavor, masked tale, folded chronicle");
  await ev(`localStorage.clear()`); await open(); await ev(`__vos.save().unlockAll=true; __vos.save().seenPrologue=true`);
  ok(await ev(`REALMS.every(r=>r.epigraph&&Array.isArray(r.intro)&&r.intro.length&&r.levels.every(l=>l.flavor&&l.flavor.text&&l.flavor.by&&l.myth&&l.chronicle&&l.flavor.text.split(/\s+/).length<=32))`), "every realm and seal has epigraph, intro pages, short flavor, myth, chronicle");
  await ev(`__vos.renderRealm(0)`); await sleep(200);
  ok((await ev(`document.querySelectorAll('#realm-lore .tale-line.masked').length`)) === 4, "fresh realm: all four tale lines are masked");
  await ev(`__vos.brief(0,0)`); await sleep(200);
  ok(await ev(`(()=>{const c=document.querySelector('#modal-card');return !!c.querySelector('.flavor cite') && !c.textContent.includes(REALMS[0].levels[0].myth)})()`), "briefing shows the flavor quote and hides the myth");
  await ev(`document.querySelector('#modal').className='modal'; __vos.play(0,0)`); await sleep(200);
  await G(`(()=>{g.arr=g.arr.map((_,i)=>i);g.render&&g.render();g.checkWin()})()`); await sleep(800);
  ok(await ev(`(()=>{const c=document.querySelector('#modal-card');const d=c.querySelector('details.about');return c.textContent.includes(REALMS[0].levels[0].myth)&&d&&!d.open&&d.textContent.includes(REALMS[0].levels[0].chronicle)})()`), "victory reveals the myth; chronicle is folded under About this image");
  await ev(`document.querySelector('#modal').className='modal'; __vos.renderRealm(0)`); await sleep(200);
  ok((await ev(`[document.querySelectorAll('#realm-lore .tale-line:not(.masked)').length, document.querySelectorAll('#realm-lore .tale-line.masked').length].join()`)) === "1,3", "realm chart unmasks one tale line per broken seal");

  /* ======== duality ======== */
  suite("duality — eclipse toggle, quantum pairs, crossing worlds");
  {
    const PROJ = path.resolve(path.dirname(decodeURIComponent(new URL(import.meta.url).pathname)), "..");
    const same = (f) => fs.readFileSync(path.join(PROJ, f), "utf8") === fs.readFileSync(path.join(PROJ, "pharmakon", f), "utf8");
    ok(["js/duality.js", "css/duality.css", "js/puzzles.js"].every(same), "duality.js, duality.css and puzzles.js are identical in both worlds");
    const vm = await import("node:vm");
    const load = (dir) => { const w = {}; w.window = w; vm.runInNewContext(fs.readFileSync(path.join(PROJ, dir, "js/data.js"), "utf8"), w); return w.REALMS; };
    const L = load("."), D = load("pharmakon");
    ok(L.every((r, i) => r.levels.every((l, k) => l.type === D[i].levels[k].type && JSON.stringify(l.params) === JSON.stringify(D[i].levels[k].params))), "every seal has a twin with the same puzzle type and params");
    await ev(`localStorage.clear()`); await open();
    ok(await ev(`document.documentElement.dataset.world==='light' && !!document.querySelector('#world-toggle') && !!document.querySelector('#btn-cross')`), "light world shows the eclipse toggle and the title crossing");
    const pairs = await ev(`Duality.PAIRS`);
    const find = (R, id) => { for (const [i, r] of R.entries()) { const k = r.levels.findIndex((l) => l.id === id); if (k >= 0) return [i, k, r.levels[k]]; } return null; };
    ok(pairs.length === 7 && pairs.every((p) => { const a = find(L, p.light.id), b = find(D, p.dark.id); return a && b && a[0] === b[0] && a[1] === b[1] && a[2].img === p.light.img && b[2].img === p.dark.img && a[2].title === p.light.title && b[2].title === p.dark.title; }), "7 quantum pairs, each joining the same seal index in both worlds");
    // measuring in the light fixes the scramble that the dark twin inherits
    await ev(`__vos.save().unlockAll=true; __vos.play(0,2)`); await sleep(300);
    const offL = await G("g.off.join()");
    ok(await ev(`!document.querySelector('#btn-observe').hidden`), "an entangled seal offers Observe the twin");
    await ev(`document.querySelector('#btn-observe').click()`); await sleep(700);
    ok(await ev(`__vos.game.img.src.endsWith('pharmakon/assets/img/vine-poe.jpg') && document.querySelector('#ref-img').src.endsWith('vine-poe.jpg')`), "observing shows the dark twin's picture on the same board");
    ok((await G("g.off.join()")) === offL, "observing does not change the puzzle state");
    await ev(`__vos.play(0,0)`); await sleep(200);
    ok(await ev(`document.querySelector('#btn-observe').hidden`), "ordinary seals have no Observe button");
    await send("Page.navigate", { url: `${BASE}/pharmakon/index.html?debug#mirror=realm.0` }); await sleep(1500);
    ok(await ev(`document.documentElement.dataset.world==='dark' && document.body.dataset.screen==='realm' && !location.hash`), "arriving in the dark lands on the twin realm chart and clears the hash");
    await ev(`__vos.save().unlockAll=true; __vos.play(0,2)`); await sleep(300);
    ok((await G("g.off.join()")) === offL, "the dark twin inherits the light twin's scramble", offL);
    await ev(`__vos.play(0,2)`); await sleep(300);
    ok(await ev(`!!JSON.parse(localStorage.getItem('duality-v1')).seeds[0].dark && !JSON.parse(localStorage.getItem('duality-v1')).seeds[0].light`), "measuring again draws a fresh scramble for the next twin to inherit");
    // breaking a twin unseals the other across worlds, even past locked realms
    await ev(`localStorage.clear(); localStorage.setItem('vessel-of-skies-v1', JSON.stringify({levels:{'kemet-3':{stars:3,moves:5,time:9},'tian-1':{stars:2,moves:9,time:30}}}))`);
    await send("Page.navigate", { url: "about:blank" }); await sleep(200); // a hash-only change would not reload the page
    await send("Page.navigate", { url: `${BASE}/pharmakon/index.html?debug#mirror=brief.0.2` }); await sleep(1500);
    ok(await ev(`document.querySelector('#modal').classList.contains('open') && document.querySelector('#modal-card .qnote')?.textContent.includes('Weighing of the Heart')`), "crossing to a seal opens its twin's briefing, with the pair note");
    ok(await ev(`document.querySelector('.way[data-k="2"]').classList.contains('crossopen') && document.querySelector('.way[data-k="1"]').classList.contains('locked')`), "a broken light twin unseals its dark twin (and only it)");
    await ev(`document.querySelector('#modal').className='modal'; __vos.renderAtlas()`); await sleep(200);
    ok(await ev(`document.querySelector('#atlas-svg .node[data-realm="4"]').classList.contains('bridged')`), "a realm holding an unsealed twin is bridged on the atlas");
    await ev(`__vos.play(4,0)`); await sleep(200);
    await G(`(()=>{g.arr=g.arr.map((_,i)=>i);g.render&&g.render();g.checkWin()})()`); await sleep(900);
    ok(await ev(`document.querySelector('#modal-card .diptych img[src$="tian-change.jpg"]') && document.querySelector('#modal-card [data-act=cross]')`), "victory on a resolved pair shows both twins and a way across");
    await ev(`document.querySelector('#modal').className='modal'; __vos.renderRealm(4)`); await sleep(200);
    await ev(`document.querySelector('#world-toggle').click()`); await sleep(2200);
    ok(await ev(`location.pathname.endsWith('/index.html') && !location.pathname.includes('pharmakon') && document.documentElement.dataset.world==='light' && document.body.dataset.screen==='realm' && document.querySelector('#realm-head h2').textContent==='Tianhe'`), "the toggle crosses back into the light, onto the same realm");
    await ev(`document.querySelector('[data-home]').click()`); await sleep(300);
    ok(await ev(`document.querySelector('#title-progress + .duality-line')?.textContent.includes('1 of 7')`), "the title counts the resolved quantum pairs across both worlds");
    await ev(`localStorage.clear()`);
  }

  /* ======== assets ======== */
  suite("assets — fonts, images, offline readiness");
  await open();
  await ev(`document.fonts.ready`);
  ok(await ev(`document.fonts.check('700 20px Cinzel') && document.fonts.check('italic 400 20px "Cormorant Garamond"')`), "self-hosted fonts load");
  ok(await ev(`![...document.querySelectorAll('link,script')].some(e=>/^https?:/.test(e.href||e.src||'') && !(e.href||e.src).startsWith(location.origin))`), "no external stylesheets or scripts (works offline)");
  const imgs = await ev(`Promise.all(REALMS.flatMap(r=>r.levels).map(l=>new Promise(res=>{const i=new Image();i.onload=()=>res(i.naturalWidth===1000&&i.naturalHeight===1000&&!!CREDITS[l.img]);i.onerror=()=>res(false);i.src='assets/img/'+l.img+'.jpg'})))`);
  ok(imgs.every(Boolean), "all 27 images load at 1000×1000 and have credits", `${imgs.filter(Boolean).length}/27`);
  ok(await ev(`Object.values(CREDITS).every(c=>/^(Public domain|CC0)$/.test(c.license))`), "every image licence is Public domain / CC0");
  await open("");
  ok(await ev(`typeof window.__vos==='undefined' && typeof Music._master==='undefined'`), "debug hooks hidden without ?debug");

  /* ======== screenshots ======== */
  suite("screenshots → " + SHOTS);
  await open(); await ev(`__vos.save().unlockAll=true`);
  await ev(`__vos.play(0,3)`); await sleep(400); await key("ArrowRight"); await key("ArrowDown"); await shot("kbd-turn");
  await ev(`__vos.play(1,1)`); await sleep(400); await key("ArrowRight"); await shot("kbd-whirl");
  await ev(`__vos.play(2,2)`); await sleep(400); await shot("flip-face");
  await ev(`__vos.play(6,1)`); await sleep(400); await shot("swapturn-face");
  await ev(`__vos.play(1,0)`); await sleep(400); await shot("mobile-play", 390, 844);
  await shot("desktop-tides");
  ok(true, "screenshots written");
} catch (e) {
  fail++; failures.push("suite crashed: " + e.message); console.log("  ✗ suite crashed: " + e.message);
}

const errs = [...new Set(errors)];
ok(errs.length === 0, "no page exceptions or failed requests", errs.slice(0, 5).join(" | "));
console.log(`\n${pass} passed, ${fail} failed`);
if (failures.length) console.log("Failures:\n - " + failures.join("\n - "));
// Wait for Chrome to exit before deleting its profile, or it may still be writing files (ENOTEMPTY).
await new Promise((r) => { if (chrome.exitCode !== null || chrome.signalCode !== null) return r(); const t = setTimeout(() => { chrome.kill("SIGKILL"); r(); }, 5000); chrome.once("exit", () => { clearTimeout(t); r(); }); chrome.kill(); });
server?.close();
try { fs.rmSync(prof, { recursive: true, force: true, maxRetries: 5, retryDelay: 200 }); } catch (e) { console.log("  (could not remove temp profile: " + e.message + ")"); }
process.exit(fail ? 1 : 0);
